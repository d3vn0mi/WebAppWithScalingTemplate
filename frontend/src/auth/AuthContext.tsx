import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (provider: 'github' | 'google') => void;
  logout: () => void;
  setToken: (token: string) => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
  setToken: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const userData = await api.getMe();
      setUser(userData);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const setToken = useCallback((token: string) => {
    sessionStorage.setItem('token', token);
    api.setToken(token);
    fetchUser();
  }, [fetchUser]);

  const login = useCallback((provider: 'github' | 'google') => {
    window.location.href = `/api/auth/login/${provider}`;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    api.setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (token) {
      api.setToken(token);
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setToken }}>
      {children}
    </AuthContext.Provider>
  );
}
