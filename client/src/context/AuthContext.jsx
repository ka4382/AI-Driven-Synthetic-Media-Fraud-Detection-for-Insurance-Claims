/**
 * AuthContext — JWT-based authentication context
 * Manages user state, login/logout, and role-based access
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

// Mock users for demo (no backend required for auth demo)
const MOCK_USERS = [
  { id: '1', name: 'Alice Johnson', email: 'alice@demo.com', password: 'password', role: 'customer' },
  { id: '2', name: 'Admin Ray', email: 'admin@demo.com', password: 'admin123', role: 'admin' },
  { id: '3', name: 'Bob Smith', email: 'bob@demo.com', password: 'password', role: 'customer' },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('gl_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
      } catch {
        localStorage.removeItem('gl_user');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login — tries backend first, falls back to mock users
   */
  const login = useCallback(async (email, password) => {
    // Try backend
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      const { token, user: u } = res.data;
      localStorage.setItem('gl_token', token);
      localStorage.setItem('gl_user', JSON.stringify(u));
      setUser(u);
      return { success: true, user: u };
    } catch {
      // Fallback to mock
    }

    // Mock auth
    const found = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (!found) return { success: false, error: 'Invalid email or password' };

    const mockUser = { id: found.id, name: found.name, email: found.email, role: found.role };
    localStorage.setItem('gl_user', JSON.stringify(mockUser));
    setUser(mockUser);
    return { success: true, user: mockUser };
  }, []);

  /**
   * Register — tries backend, falls back to mock
   */
  const register = useCallback(async (name, email, password, role) => {
    try {
      const res = await axios.post('/api/auth/register', { name, email, password, role });
      const { token, user: u } = res.data;
      localStorage.setItem('gl_token', token);
      localStorage.setItem('gl_user', JSON.stringify(u));
      setUser(u);
      return { success: true, user: u };
    } catch {
      // Fallback mock register
    }

    const newUser = { id: Date.now().toString(), name, email, role };
    localStorage.setItem('gl_user', JSON.stringify(newUser));
    setUser(newUser);
    return { success: true, user: newUser };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('gl_user');
    localStorage.removeItem('gl_token');
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
