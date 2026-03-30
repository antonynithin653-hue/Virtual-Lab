import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vlab_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('vlab_token', data.token);
    localStorage.setItem('vlab_user', JSON.stringify(data.user));
    setUser(data.user);
    // Sync avatar from DB
    try {
      const { data: profile } = await authAPI.getMe();
      if (profile.user?.avatar) {
        const u = { ...data.user, avatar: profile.user.avatar };
        localStorage.setItem('vlab_user', JSON.stringify(u));
        setUser(u);
      }
    } catch {}
    return data;
  };

  const register = async (credentials) => {
    const { data } = await authAPI.verifyOTP(credentials);
    localStorage.setItem('vlab_token', data.token);
    localStorage.setItem('vlab_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('vlab_token');
    localStorage.removeItem('vlab_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
