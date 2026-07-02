import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load, validate token and restore session
  useEffect(() => {
    const token = localStorage.getItem('vlab_token');
    const saved = localStorage.getItem('vlab_user');
    if (!token || !saved) { setLoading(false); return; }
    // Validate token with backend
    authAPI.getMe()
      .then(({ data }) => {
        const u = { ...JSON.parse(saved), ...data.user };
        localStorage.setItem('vlab_user', JSON.stringify(u));
        setUser(u);
      })
      .catch(() => {
        // Token invalid/expired — clear and force re-login
        localStorage.removeItem('vlab_token');
        localStorage.removeItem('vlab_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('vlab_token', data.token);
    localStorage.setItem('vlab_user', JSON.stringify(data.user));
    setUser(data.user);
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
