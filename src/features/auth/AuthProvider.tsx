'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Profile, UserRole } from '@/types';
import { dataService } from '@/services/dataService';

interface AuthContextType {
  user: Profile | null;
  role: UserRole;
  isLoading: boolean;
  login: (email?: string, password?: string, defaultRole?: UserRole) => Promise<Profile>;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  updateProfile: (data: Partial<Profile>) => Profile;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize user profile
    const current = dataService.getCurrentProfile();
    setUser(current);
    setIsLoading(false);
  }, []);

  const login = async (email?: string, password?: string, defaultRole: UserRole = 'client'): Promise<Profile> => {
    // If specific email matches operational or role requested
    let targetRole = defaultRole;
    if (email && email.toLowerCase().includes('admin') || email?.toLowerCase().includes('operational')) {
      targetRole = 'operational';
    }

    const updatedUser = dataService.setCurrentUserRole(targetRole);
    setUser(updatedUser);
    return updatedUser;
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const switchRole = (newRole: UserRole) => {
    const updatedUser = dataService.setCurrentUserRole(newRole);
    setUser(updatedUser);
  };

  const updateProfile = (data: Partial<Profile>): Profile => {
    if (!user) throw new Error('Not logged in');
    const updated = dataService.updateProfile(user.id, data);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'client',
        isLoading,
        login,
        logout,
        switchRole,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
