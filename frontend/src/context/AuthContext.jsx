import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('netflix_token') || null);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistMovies, setWatchlistMovies] = useState([]);
  const [currentProfile, setCurrentProfile] = useState(null);

  // Load user on startup if token exists
  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        setUser(data.user);
        setCurrentProfile(data.user.currentProfile || (data.user.profiles && data.user.profiles[0]));
        setWatchlist(data.user.watchlist || []);
        
        // Fetch full watchlist movies
        const wl = await api.getWatchlist();
        setWatchlistMovies(wl.movies || []);
      } catch (err) {
        console.error('Session expired or error loading user:', err);
        logout();
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login(email, password);
    localStorage.setItem('netflix_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setCurrentProfile(data.user.currentProfile);
    setWatchlist(data.user.watchlist || []);
    try {
      const wl = await api.getWatchlist();
      setWatchlistMovies(wl.movies || []);
    } catch (e) {}
    return data;
  };

  const guestLogin = async () => {
    return login('demo@netflix.com', 'netflix123');
  };

  const register = async (name, email, password) => {
    const data = await api.register(name, email, password);
    localStorage.setItem('netflix_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setCurrentProfile(data.user.currentProfile);
    setWatchlist(data.user.watchlist || []);
    setWatchlistMovies([]);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('netflix_token');
    setToken(null);
    setUser(null);
    setCurrentProfile(null);
    setWatchlist([]);
    setWatchlistMovies([]);
  };

  const toggleWatchlist = async (movie) => {
    if (!token) return false;
    const movieId = movie.id || movie;
    const exists = watchlist.includes(movieId);

    try {
      if (exists) {
        const res = await api.removeFromWatchlist(movieId);
        setWatchlist(res.watchlistIds);
        setWatchlistMovies(res.movies);
      } else {
        const res = await api.addToWatchlist(movieId);
        setWatchlist(res.watchlistIds);
        setWatchlistMovies(res.movies);
      }
      return !exists;
    } catch (err) {
      console.error('Failed to toggle watchlist', err);
      return exists;
    }
  };

  const isInWatchlist = (movieId) => {
    return watchlist.includes(movieId);
  };

  const switchProfile = async (profileId) => {
    try {
      const res = await api.switchProfile(profileId);
      setCurrentProfile(res.currentProfile);
      if (user) {
        setUser({ ...user, currentProfile: res.currentProfile });
      }
    } catch (err) {
      console.error('Failed to switch profile', err);
    }
  };

  const addProfile = async (name, isKids) => {
    try {
      const res = await api.addProfile(name, isKids);
      if (user) {
        setUser({
          ...user,
          profiles: res.profiles,
          currentProfile: res.currentProfile
        });
        setCurrentProfile(res.currentProfile);
      }
    } catch (err) {
      console.error('Failed to add profile', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        currentProfile,
        watchlist,
        watchlistMovies,
        login,
        register,
        guestLogin,
        logout,
        toggleWatchlist,
        isInWatchlist,
        switchProfile,
        addProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
