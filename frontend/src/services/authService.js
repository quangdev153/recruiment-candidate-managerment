import { mockUsers } from '../mocks/mockUsers';

// Simulate API delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getUsers = () => {
  const usersStr = localStorage.getItem('mockUsers');
  let storedUsers = [];
  if (usersStr) {
    try {
      storedUsers = JSON.parse(usersStr);
    } catch (e) {}
  }

  if (!Array.isArray(storedUsers) || storedUsers.length === 0) {
    localStorage.setItem('mockUsers', JSON.stringify(mockUsers));
    return mockUsers;
  }

  let changed = false;
  mockUsers.forEach(defaultUser => {
    const existingIndex = storedUsers.findIndex(u => u.email === defaultUser.email);
    if (existingIndex === -1) {
      storedUsers.push(defaultUser);
      changed = true;
    } else if (!storedUsers[existingIndex].password) {
      storedUsers[existingIndex].password = defaultUser.password;
      changed = true;
    }
  });

  if (changed) {
    localStorage.setItem('mockUsers', JSON.stringify(storedUsers));
  }

  return storedUsers;
};

const saveUsers = (users) => {
  localStorage.setItem('mockUsers', JSON.stringify(users));
};

export const authService = {
  login: async (email, password) => {
    await delay(500);
    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    if (user.status === 'INACTIVE') {
      throw new Error('Account is inactive. Please contact support.');
    }
    
    // Create a mock token
    const token = `mock-jwt-token-${user.id}`;
    
    // Save to localStorage
    const authData = { user, token };
    localStorage.setItem('auth', JSON.stringify(authData));
    
    return authData;
  },

  registerCandidate: async (data) => {
    await delay(500);
    const users = getUsers();
    
    if (users.find(u => u.email === data.email)) {
      throw new Error('Email is already registered.');
    }

    const newUser = {
      id: `c${Date.now()}`,
      email: data.email,
      password: data.password,
      role: 'CANDIDATE',
      profile: {
        firstName: data.firstName,
        lastName: data.lastName,
        title: data.title || '',
        phone: data.phone || ''
      }
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Auto-login after registration
    const token = `mock-jwt-token-${newUser.id}`;
    const authData = { user: newUser, token };
    localStorage.setItem('auth', JSON.stringify(authData));
    
    return authData;
  },

  requestPasswordReset: async (email) => {
    await delay(500);
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    // Always return a neutral success message
    const response = { success: true, message: 'If an account exists, a reset link has been sent.' };
    
    if (user) {
      // Generate a mock reset token
      const token = `reset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes
      
      const resetTokenData = {
        token,
        userId: user.id,
        expiresAt,
        used: false
      };
      
      // Save token to mock DB
      const tokensStr = localStorage.getItem('passwordResetTokens');
      const tokens = tokensStr ? JSON.parse(tokensStr) : [];
      tokens.push(resetTokenData);
      localStorage.setItem('passwordResetTokens', JSON.stringify(tokens));
      
      // Development mock: log the link to console so it can be tested without real email delivery
      const resetLink = `${window.location.origin}/reset-password?token=${token}`;
      console.log(`[DEV EMAIL MOCK] Password reset link for ${email}:`, resetLink);
      
      // Expose reset link in the response for dev UI testing purposes only
      response.devResetLink = resetLink;
    }
    
    return response;
  },

  resetPassword: async (token, newPassword) => {
    await delay(500);
    const tokensStr = localStorage.getItem('passwordResetTokens');
    const tokens = tokensStr ? JSON.parse(tokensStr) : [];
    
    const tokenIndex = tokens.findIndex(t => t.token === token);
    
    if (tokenIndex === -1) {
      throw new Error('Invalid or non-existent reset token.');
    }
    
    const tokenData = tokens[tokenIndex];
    
    if (tokenData.used) {
      throw new Error('This reset link has already been used.');
    }
    
    if (Date.now() > tokenData.expiresAt) {
      throw new Error('This reset link has expired. Please request a new one.');
    }
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === tokenData.userId);
    
    if (userIndex === -1) {
      throw new Error('User associated with this token not found.');
    }
    
    // Update password
    users[userIndex].password = newPassword;
    saveUsers(users);
    
    // Invalidate token
    tokens[tokenIndex].used = true;
    localStorage.setItem('passwordResetTokens', JSON.stringify(tokens));
    
    return { success: true };
  },

  logout: async () => {
    await delay(200);
    localStorage.removeItem('auth');
  },

  getCurrentUser: () => {
    const data = localStorage.getItem('auth');
    return data ? JSON.parse(data).user : null;
  },

  updateProfile: async (updatedData) => {
    await delay(300);
    const data = localStorage.getItem('auth');
    if (data) {
      const auth = JSON.parse(data);
      
      // Handle nested profile updates
      if (updatedData.profile && auth.user.profile) {
        auth.user.profile = { ...auth.user.profile, ...updatedData.profile };
      }
      
      auth.user = { ...auth.user, ...updatedData };
      localStorage.setItem('auth', JSON.stringify(auth));
      
      const users = getUsers();
      const index = users.findIndex(u => u.id === auth.user.id);
      if (index !== -1) {
        if (updatedData.profile && users[index].profile) {
          users[index].profile = { ...users[index].profile, ...updatedData.profile };
        }
        users[index] = { ...users[index], ...updatedData };
        saveUsers(users);
      }

      return auth.user;
    }
    return null;
  }
};
