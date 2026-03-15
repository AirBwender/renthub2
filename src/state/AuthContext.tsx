import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, UserRole } from '../types/models';
import { getApi } from '../api/instance';
import { BACKEND } from '../config/backend';
import { isFirebaseConfigured } from '../services/firebaseConfig';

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
      const existing = await getApi().getCurrentUser();
      setUser(existing);
      setInitializing(false);
    };
    void loadUser();
  }, []);

  const signInWithMock = useCallback(async (role: UserRole) => {
    const mockPhone = '+0000000000';
    const signedIn = await getApi().signInWithPhone(mockPhone, role);
    setUser(signedIn);
    setInitializing(false);
  }, []);

  const completeOnboarding = useCallback(
    async (data: { phone: string; fullName: string; email: string; role: UserRole }) => {
      const api = getApi();
      const user = await api.finalizeOnboarding(data.phone, data.fullName, data.email, data.role);
      // If Firebase isn't configured yet, allow local-only onboarding
      if (BACKEND === 'firebase' && !isFirebaseConfigured()) {
        setUser(user);
        setInitializing(false);
        return;
      }
      await api.upsertUser(user);
      setUser(user);
      setInitializing(false);
    },
    []
  );

  const signOut = useCallback(async () => {
    await getApi().signOut();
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

