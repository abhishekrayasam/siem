
import React, { createContext, useState, useEffect, useMemo } from 'react';
import type { User } from '../types';
import { login as mockLogin, MOCK_USERS } from '../services/authService';

interface AuthContextType {
  currentUser: User | null;
  login: (username: string, pass: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const item = window.localStorage.getItem('currentUser');
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error("Could not parse user from localStorage", error);
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem('currentUser', JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem('currentUser');
      }
    } catch (error) {
      console.error("Could not save user to localStorage", error);
    }
  }, [currentUser]);

  const login = async (username: string, pass: string) => {
    const user = await mockLogin(username, pass);
    setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
  };
  
  const value = useMemo(() => ({ currentUser, login, logout }), [currentUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
