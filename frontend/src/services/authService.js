import { mockUsers } from '../mocks/mockUsers';

// Simulate API delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const authService = {
  login: async (email, password) => {
    await delay(500);
    const user = mockUsers.find((u) => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Create a mock token
    const token = `mock-jwt-token-${user.id}`;
    
    // Save to localStorage
    const authData = { user, token };
    localStorage.setItem('auth', JSON.stringify(authData));
    
    return authData;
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
      
      const usersStr = localStorage.getItem('mockUsers');
      if (usersStr) {
        const users = JSON.parse(usersStr);
        const index = users.findIndex(u => u.id === auth.user.id);
        if (index !== -1) {
          if (updatedData.profile && users[index].profile) {
            users[index].profile = { ...users[index].profile, ...updatedData.profile };
          }
          users[index] = { ...users[index], ...updatedData };
          localStorage.setItem('mockUsers', JSON.stringify(users));
        }
      }

      return auth.user;
    }
    return null;
  }
};
