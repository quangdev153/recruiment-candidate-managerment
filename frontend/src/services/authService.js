const API_BASE_URL = 'http://localhost:3000/api';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save token and user to localStorage
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('auth', JSON.stringify({
        user: data.data.user,
        token: data.data.token,
      }));

      return { user: data.data.user, token: data.data.token };
    } catch (error) {
      throw error;
    }
  },

  registerCandidate: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
      }

      // Auto-login after registration
      localStorage.setItem('token', result.data.token || '');
      localStorage.setItem('auth', JSON.stringify({
        user: result.data.user,
        token: result.data.token,
      }));

      return { user: result.data.user, token: result.data.token };
    } catch (error) {
      throw error;
    }
  },

  getMe: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return null;

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        localStorage.removeItem('auth');
        localStorage.removeItem('token');
        throw new Error(data.message || 'Session expired');
      }

      // Update localStorage with fresh user data
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      auth.user = data.data.user;
      auth.token = token;
      localStorage.setItem('auth', JSON.stringify(auth));

      return data.data.user;
    } catch (error) {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
      throw error;
    }
  },

  refreshToken: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Refresh failed');
      }

      localStorage.setItem('token', data.data.token);
      localStorage.setItem('auth', JSON.stringify({
        user: data.data.user,
        token: data.data.token,
      }));

      return { user: data.data.user, token: data.data.token };
    } catch (error) {
      throw error;
    }
  },

  requestPasswordReset: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return {
        message: data.data?.message || 'If the email is registered, a password reset link has been sent.',
        resetTokenForDev: data.data?.resetTokenForDev || null,
        devResetLink: data.data?.resetTokenForDev ? `/reset-password?token=${data.data.resetTokenForDev}` : null,
      };
    } catch (error) {
      throw error;
    }
  },

  resetPassword: async (token, newPassword) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Reset failed');
      }

      return data.data;
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
    }
  },

  getCurrentUser: () => {
    const data = localStorage.getItem('auth');
    return data ? JSON.parse(data).user : null;
  },

  updateProfile: async (updatedData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/candidate/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed');
      }

      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      auth.user = data.data;
      localStorage.setItem('auth', JSON.stringify(auth));

      return data.data;
    } catch (error) {
      throw error;
    }
  },
};
