import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

interface AuthContextType {
  user: any | null;
  loading: boolean;
  isAdmin: boolean;
  isEmployee: boolean;
  login: (credentials: any) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  isEmployee: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await api.auth.me();
          setUser(userData);
        } catch (e) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (credentials: any) => {
    const userData = await api.auth.login(credentials);
    setUser(userData);
  };

  const register = async (userData: any) => {
    const newUser = await api.auth.register(userData);
    setUser(newUser);
  };

  const logout = () => {
    api.auth.logout();
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';
  const isEmployee = user?.role === 'employee' || isAdmin;

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, isEmployee, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
