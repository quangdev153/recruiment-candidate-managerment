import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const cachedUser = authService.getCurrentUser();
      const token = localStorage.getItem('token');

      if (cachedUser && token) {
        setUser(cachedUser);
        try {
          const freshUser = await authService.getMe();
          if (freshUser) {
            setUser(freshUser);
          }
        } catch (error) {
          console.warn('[AuthContext] Session invalid or expired:', error.message);
          setUser(null);
        }
      } else {
        setUser(null);
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
    return data.user;
  };

  const register = async (formData) => {
    const data = await authService.registerCandidate(formData);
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
    <AuthContext.Provider value={{ user, login, register, logout, loading, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
