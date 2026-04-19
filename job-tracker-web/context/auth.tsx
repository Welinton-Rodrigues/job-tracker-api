'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';

interface AuthContextType {
  user: { email: string } | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('token');
    const email = Cookies.get('email');
    if (token && email) setUser({ email });
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password });
    Cookies.set('token', data.access_token, { expires: 7 });
    Cookies.set('email', email, { expires: 7 });
    setUser({ email });
    router.push('/dashboard');
  }

  async function register(email: string, password: string) {
    const { data } = await api.post('/auth/register', { email, password });
    Cookies.set('token', data.access_token, { expires: 7 });
    Cookies.set('email', email, { expires: 7 });
    setUser({ email });
    router.push('/dashboard');
  }

  function logout() {
    Cookies.remove('token');
    Cookies.remove('email');
    setUser(null);
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
