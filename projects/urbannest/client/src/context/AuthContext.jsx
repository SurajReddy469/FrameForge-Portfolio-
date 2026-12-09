import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

const getInitialSession = () => {
  try {
    const saved = localStorage.getItem('urbannest_user');
    const savedFavs = localStorage.getItem('urbannest_favs');
    const parsedFavs = savedFavs ? JSON.parse(savedFavs) : [];
    const localFavs = Array.isArray(parsedFavs) ? parsedFavs : [];

    if (saved) {
      const restoredUser = JSON.parse(saved);
      return {
        user: restoredUser,
        favorites: localFavs
      };
    }
    return { user: null, favorites: localFavs };
  } catch {
    localStorage.removeItem('urbannest_user');
    return { user: null, favorites: [] };
  }
};

export const AuthProvider = ({ children }) => {
  const initial = getInitialSession();
  const [user, setUser] = useState(initial.user);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState(initial.favorites);

  useEffect(() => {
    if (!user || user.isDemoMode || !user.token) return;
    let active = true;
    authService
      .me()
      .then((res) => {
        if (active && res?.data?.favorites) {
          setFavorites(
            res.data.favorites.map((item) => (typeof item === 'string' ? item : item._id))
          );
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          localStorage.removeItem('urbannest_user');
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.data) {
        setUser(res.data);
        if (Array.isArray(res.data.favorites)) {
          setFavorites(
            res.data.favorites.map((item) => (typeof item === 'string' ? item : item._id))
          );
        }
        localStorage.setItem('urbannest_user', JSON.stringify(res.data));
        return res.data;
      }
      throw new Error('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const res = await authService.register({ name, email, password });
      if (res.success && res.data) {
        setUser(res.data);
        localStorage.setItem('urbannest_user', JSON.stringify(res.data));
        return res.data;
      }
      throw new Error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('urbannest_user');
  };

  const toggleFavorite = async (propertyId) => {
    const previous = favorites;
    const next = previous.includes(propertyId)
      ? previous.filter((id) => id !== propertyId)
      : [...previous, propertyId];
    setFavorites(next);
    localStorage.setItem('urbannest_favs', JSON.stringify(next));
    if (user && !user.isDemoMode) {
      try {
        const result = await authService.toggleFavorite(propertyId);
        if (Array.isArray(result.favorites)) {
          setFavorites(
            result.favorites.map((item) => (typeof item === 'string' ? item : item._id))
          );
        }
      } catch (error) {
        setFavorites(previous);
        localStorage.setItem('urbannest_favs', JSON.stringify(previous));
        throw error;
      }
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'admin',
    favorites,
    toggleFavorite
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
};
