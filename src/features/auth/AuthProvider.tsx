'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Profile, UserRole } from '@/types';
import { dataService } from '@/services/dataService';

interface RegisterPayload {
  full_name: string;
  phone: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: Profile | null;
  role: UserRole;
  isLoading: boolean;
  login: (email?: string, password?: string, defaultRole?: UserRole) => Promise<Profile>;
  register: (payload: RegisterPayload) => Promise<Profile>;
  logout: () => Promise<void>;
  switchRole: (newRole: UserRole) => Promise<Profile>;
  updateProfile: (data: Partial<Profile>) => Promise<Profile>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    dataService
      .getCurrentProfile()
      .then(current => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (
    email?: string,
    password?: string,
    defaultRole: UserRole = 'client'
  ): Promise<Profile> => {
    const loggedInUser =
      email && password
        ? await dataService.login(email, password)
        : await dataService.setCurrentUserRole(defaultRole);

    setUser(loggedInUser);
    await queryClient.invalidateQueries();
    return loggedInUser;
  };

  const register = async (payload: RegisterPayload): Promise<Profile> => {
    const registeredUser = await dataService.register(payload);
    setUser(registeredUser);
    await queryClient.invalidateQueries();
    return registeredUser;
  };

  const logout = async () => {
    try {
      await dataService.logout();
    } finally {
      setUser(null);
      queryClient.clear();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  };

  const switchRole = async (newRole: UserRole): Promise<Profile> => {
    const updatedUser = await dataService.setCurrentUserRole(newRole);
    setUser(updatedUser);
    await queryClient.invalidateQueries();
    return updatedUser;
  };

  const updateProfile = async (data: Partial<Profile>): Promise<Profile> => {
    if (!user) throw new Error('Not logged in');
    const updated = await dataService.updateProfile(data);
    setUser(updated);
    await queryClient.invalidateQueries();
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'client',
        isLoading,
        login,
        register,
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
