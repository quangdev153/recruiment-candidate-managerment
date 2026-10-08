import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    
    // Check inactive status via localStorage mockUsers
    const usersStr = localStorage.getItem('mockUsers');
    if (usersStr) {
      const users = JSON.parse(usersStr);
      const matched = users.find(u => u.email === data.user.email);
      if (matched && matched.status === 'INACTIVE') {
        authService.logout();
        throw new Error('Your account has been deactivated. Please contact support.');
      }
    }

    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const updateProfile = async (updatedData) => {
    const updatedUser = await authService.updateProfile(updatedData);
    if (updatedUser) {
      setUser(updatedUser);
    }
    return updatedUser;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
