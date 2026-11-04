const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { users } = require('./auth');
const movies = require('../data/movies.json');

// GET /api/user/watchlist - Get full movie details for items in watchlist
router.get('/watchlist', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const watchlistMovies = movies.filter(m => user.watchlist.includes(m.id));
  res.json({
    watchlistIds: user.watchlist,
    movies: watchlistMovies
  });
});

// POST /api/user/watchlist - Add movie to watchlist
router.post('/watchlist', authMiddleware, (req, res) => {
  const { movieId } = req.body;
  if (!movieId) {
    return res.status(400).json({ message: 'Movie ID required' });
  }

  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!user.watchlist.includes(movieId)) {
    user.watchlist.push(movieId);
  }

  const watchlistMovies = movies.filter(m => user.watchlist.includes(m.id));
  res.json({
    watchlistIds: user.watchlist,
    movies: watchlistMovies
  });
});

// DELETE /api/user/watchlist/:movieId - Remove movie from watchlist
router.delete('/watchlist/:movieId', authMiddleware, (req, res) => {
  const { movieId } = req.params;
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.watchlist = user.watchlist.filter(id => id !== movieId);

  const watchlistMovies = movies.filter(m => user.watchlist.includes(m.id));
  res.json({
    watchlistIds: user.watchlist,
    movies: watchlistMovies
  });
});

// POST /api/user/switch-profile
router.post('/switch-profile', authMiddleware, (req, res) => {
  const { profileId } = req.body;
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const profile = user.profiles.find(p => p.id === profileId);
  if (!profile) {
    return res.status(404).json({ message: 'Profile not found' });
  }

  user.currentProfileId = profileId;
  res.json({ currentProfile: profile });
});

// POST /api/user/add-profile
router.post('/add-profile', authMiddleware, (req, res) => {
  const { name, isKids, avatar } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Profile name required' });
  }

  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const newProfile = {
    id: 'p-' + Date.now(),
    name,
    avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    isKids: Boolean(isKids)
  };

  user.profiles.push(newProfile);
  res.status(201).json({ profiles: user.profiles, currentProfile: newProfile });
});

module.exports = router;
