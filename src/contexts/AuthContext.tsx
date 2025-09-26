import React, { createContext, useContext, useEffect, useState } from 'react';
import { sessionStorage, type Session } from '@/lib/storage';

interface AuthContextType {
  session: Session | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

// Demo credentials - in real app, this would be handled by backend
const DEMO_CREDENTIALS = {
  email: 'admin@example.com',
  password: 'admin123',
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing valid session on mount
    const existingSession = sessionStorage.get();
    if (existingSession && sessionStorage.isValid()) {
      setSession(existingSession);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean): Promise<{ success: boolean; error?: string }> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Demo authentication - replace with real API call
    if (email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
      const expiresAt = new Date();
      if (rememberMe) {
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
      } else {
        expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours
      }

      const newSession: Session = {
        user: {
          email,
          name: 'Admin User',
        },
        token: 'demo-token-' + Date.now(),
        expiresAt: expiresAt.toISOString(),
        rememberMe,
      };

      sessionStorage.set(newSession);
      setSession(newSession);
      
      return { success: true };
    } else {
      return { success: false, error: 'Invalid email or password' };
    }
  };

  const logout = () => {
    sessionStorage.clear();
    setSession(null);
  };

  const isAuthenticated = session !== null && sessionStorage.isValid();

  const contextValue: AuthContextType = {
    session,
    isLoading,
    login,
    logout,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}