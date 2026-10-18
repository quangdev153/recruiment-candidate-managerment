const { AppError } = require('./error-handler');

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validateRegister = (data) => {
  const { email, password, firstName, lastName } = data;

  if (!email || !validateEmail(email)) {
    throw new AppError('Invalid email format', 400);
  }

  if (!password || !validatePassword(password)) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  if (!firstName || firstName.trim() === '') {
    throw new AppError('First name is required', 400);
  }

  if (!lastName || lastName.trim() === '') {
    throw new AppError('Last name is required', 400);
  }

  return true;
};

const validateLogin = (data) => {
  const { email, password } = data;

  if (!email || !validateEmail(email)) {
    throw new AppError('Invalid email format', 400);
  }

  if (!password) {
    throw new AppError('Password is required', 400);
  }

  return true;
};

const validatePasswordReset = (data) => {
  const { newPassword } = data;

  if (!newPassword || !validatePassword(newPassword)) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  return true;
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRegister,
  validateLogin,
  validatePasswordReset,
};
