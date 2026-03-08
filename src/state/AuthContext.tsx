import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, UserRole } from '../types/models';
import { AuthService } from '../services/AuthService';

interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  signInWithMock: (role: UserRole) => Promise<void>;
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

