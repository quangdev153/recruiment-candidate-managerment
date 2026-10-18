const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const PasswordResetToken = require('../models/PasswordResetToken');
const env = require('../config/env');
const { AppError } = require('../utils/error-handler');
const {
  validateEmail,
  validatePassword,
  validateRegister,
  validateLogin,
  validatePasswordReset,
} = require('../utils/validators');

class AuthService {
  /**
   * Safe User DTO converter
   */
  toSafeUserDTO(user) {
    return {
      id: user._id ? user._id.toString() : user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl || null,
      isActive: user.isActive,
    };
  }

  /**
   * Candidate self-registration ONLY.
   * Disallows RECRUITER or ADMIN roles.
   */
  async register(data) {
    validateRegister(data);
    const email = data.email.toLowerCase().trim();
    const { password, firstName, lastName } = data;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Role is strictly forced to CANDIDATE
    const user = new User({
      email,
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role: 'CANDIDATE',
      isActive: true,
    });

    await user.save();

    // Auto-create CandidateProfile with final flat schema
    const candidateProfile = new CandidateProfile({
      userId: user._id,
      headline: '',
      phone: '',
      location: '',
      summary: '',
      skills: [],
      educations: [],
      workExperiences: [],
      certifications: [],
    });
    await candidateProfile.save();

    const token = this.generateToken(user._id);

    return {
      user: this.toSafeUserDTO(user),
      token,
    };
  }

  /**
   * Login with email and password
   */
  async login(email, password) {
    validateLogin({ email, password });
    const normalizedEmail = email.toLowerCase().trim();

    // Explicitly select passwordHash because it has select: false
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      throw new AppError('Invalid email or password', 401);
    }

    // Reject inactive user
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Please contact support.', 403);
    }

    const token = this.generateToken(user._id);

    return {
      user: this.toSafeUserDTO(user),
      token,
    };
  }

  /**
   * Get authenticated user profile
   */
  async getMe(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Please contact support.', 403);
    }

    return this.toSafeUserDTO(user);
  }

  /**
   * Forgot password: generates raw token, stores SHA-256 hash in PasswordResetToken model with 15-minute expiry
   */
  async forgotPassword(email) {
    if (!email || !validateEmail(email)) {
      throw new AppError('Invalid email format', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    let resetTokenForDev = null;

    if (user && user.isActive) {
      // Generate cryptographically secure raw token
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Invalidate any existing unused reset tokens for this user
      await PasswordResetToken.updateMany(
        { userId: user._id, usedAt: null },
        { usedAt: new Date() }
      );

      // Store only tokenHash
      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt,
        usedAt: null,
      });

      // Provide raw token for development testing only
      if (process.env.NODE_ENV !== 'production') {
        resetTokenForDev = rawToken;
      }
    }

    return {
      message: 'If the email is registered, a password reset link has been sent.',
      resetTokenForDev,
    };
  }

  /**
   * Reset password with raw token
   */
  async resetPassword(rawToken, newPassword) {
    if (!rawToken) {
      throw new AppError('Reset token is required', 400);
    }
    validatePasswordReset({ newPassword });

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // Find token by hash
    const resetRecord = await PasswordResetToken.findOne({ tokenHash });
    if (!resetRecord) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    // Verify usedAt === null
    if (resetRecord.usedAt !== null) {
      throw new AppError('Reset token has already been used', 400);
    }

    // Verify expiresAt > now
    if (new Date() > resetRecord.expiresAt) {
      throw new AppError('Reset token has expired', 400);
    }

    const user = await User.findById(resetRecord.userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    // Mark token as used
    resetRecord.usedAt = new Date();
    await resetRecord.save();

    return {
      message: 'Password reset successfully',
      user: this.toSafeUserDTO(user),
    };
  }

  /**
   * Refresh token: returns a new access token if current token is valid and user is active
   */
  async refreshToken(currentToken) {
    const user = await this.verifyToken(currentToken);
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Please contact support.', 403);
    }

    const newToken = this.generateToken(user._id);
    return {
      user: this.toSafeUserDTO(user),
      token: newToken,
    };
  }

  /**
   * Logout (stateless JWT client-side discard confirmation)
   */
  async logout() {
    return { message: 'Logged out successfully' };
  }

  generateToken(userId) {
    return jwt.sign({ id: userId }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRE || '7d',
    });
  }

  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Invalid or expired token', 401);
    }
  }
}

module.exports = new AuthService();
