import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/auth.service';
import { type AuthResponse, type UserType } from '../types/auth.types';

interface AuthContextType {
  user: AuthResponse | null;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: Partial<AuthResponse> | AuthResponse) => void;
  isAuthenticated: boolean;
  userRole: UserType | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = authService.getCurrentUser();
    setUser(user);
    setLoading(false);
  }, []);

  const login = async (credentials: any) => {
    const response = await authService.login(credentials);
    setUser(response);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUser = (updatedUser: Partial<AuthResponse> | AuthResponse) => {
    setUser(prevUser => {
      if (!prevUser) return null;
      // Merge the existing user with the updates
      const newUser = { ...prevUser, ...updatedUser };
      
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(newUser));
      }
      
      return newUser;
    });
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    userRole: user?.userType || null
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};