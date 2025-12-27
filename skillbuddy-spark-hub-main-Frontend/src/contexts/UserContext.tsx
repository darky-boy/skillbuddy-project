/**
 * USER CONTEXT
 * 
 * This context provides user management functionality for the application.
 * In a real application, this would integrate with authentication systems.
 * For now, it provides a simple user ID management system.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

interface UserContextType {
  userId: string;
  setUserId: (userId: string) => void;
  isAuthenticated: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: React.ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  // In a real app, this would come from authentication
  // For demo purposes, we'll use a simple localStorage approach
  const [userId, setUserIdState] = useState<string>(() => {
    // Try to get user ID from localStorage
    const savedUserId = localStorage.getItem('skillbuddy_user_id');
    if (savedUserId) {
      return savedUserId;
    }
    
    // Generate a new user ID if none exists
    const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('skillbuddy_user_id', newUserId);
    return newUserId;
  });

  const setUserId = (newUserId: string) => {
    setUserIdState(newUserId);
    localStorage.setItem('skillbuddy_user_id', newUserId);
  };

  const isAuthenticated = !!userId;

  const value: UserContextType = {
    userId,
    setUserId,
    isAuthenticated
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

