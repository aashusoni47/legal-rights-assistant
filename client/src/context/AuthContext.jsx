import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('nyayasetu_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('nyayasetu_token'))
      .finally(() => setLoading(false));
  }, []);

  function saveSession(token, userData) {
    localStorage.setItem('nyayasetu_token', token);
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('nyayasetu_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
