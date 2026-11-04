const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('netflix_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export const api = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Login failed');
    }
    return res.json();
  },

  async register(name, email, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Registration failed');
    }
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Unauthorized');
    return res.json();
  },

  // Movies
  async getFeed() {
    const res = await fetch(`${API_BASE}/movies/feed`);
    if (!res.ok) throw new Error('Failed to fetch movies feed');
    return res.json();
  },

  async getFeatured() {
    const res = await fetch(`${API_BASE}/movies/featured`);
    if (!res.ok) throw new Error('Failed to fetch featured movie');
    return res.json();
  },

  async getMovieDetails(id) {
    const res = await fetch(`${API_BASE}/movies/${id}`);
    if (!res.ok) throw new Error('Failed to fetch movie details');
    return res.json();
  },

  async searchMovies(query) {
    if (!query) return [];
    const res = await fetch(`${API_BASE}/movies/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search');
    return res.json();
  },

  // Watchlist
  async getWatchlist() {
    const res = await fetch(`${API_BASE}/user/watchlist`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch watchlist');
    return res.json();
  },

  async addToWatchlist(movieId) {
    const res = await fetch(`${API_BASE}/user/watchlist`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ movieId })
    });
    if (!res.ok) throw new Error('Failed to add to watchlist');
    return res.json();
  },

  async removeFromWatchlist(movieId) {
    const res = await fetch(`${API_BASE}/user/watchlist/${movieId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to remove from watchlist');
    return res.json();
  },

  // Profiles
  async switchProfile(profileId) {
    const res = await fetch(`${API_BASE}/user/switch-profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ profileId })
    });
    if (!res.ok) throw new Error('Failed to switch profile');
    return res.json();
  },

  async addProfile(name, isKids) {
    const res = await fetch(`${API_BASE}/user/add-profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, isKids })
    });
    if (!res.ok) throw new Error('Failed to add profile');
    return res.json();
  }
};
