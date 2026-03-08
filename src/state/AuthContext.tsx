import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, UserRole } from '../types/models';
import { FirestoreService } from '../services/FirestoreService';
import { AuthService } from '../services/AuthService';

interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  signInWithMock: (role: UserRole) => Promise<void>;
  completeOnboarding: (data: {
    phone: string;
    fullName: string;
    email: string;
    role: UserRole;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const existing = await AuthService.getCurrentUser();
      setUser(existing);
      setInitializing(false);
    };
    void loadUser();
  }, []);

  const signInWithMock = useCallback(async (role: UserRole) => {
    const mockPhone = '+0000000000';
    const signedIn = await AuthService.signInWithPhone(mockPhone, role);
    setUser(signedIn);
  }, []);

  const completeOnboarding = useCallback(
    async (data: { phone: string; fullName: string; email: string; role: UserRole }) => {
      const user = await AuthService.finalizeOnboarding(data.phone, data.fullName, data.email, data.role);
      await FirestoreService.upsertUser(user);
      setUser(user);
    },
    []
  );

  const signOut = useCallback(async () => {
    await AuthService.signOut();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        signInWithMock,
        completeOnboarding,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useCurrentUser = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useCurrentUser must be used within an AuthProvider');
  }
  return ctx;
};

