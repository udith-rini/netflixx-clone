const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

// Seed in-memory users with pre-hashed demo user
const salt = bcrypt.genSaltSync(10);
let users = [
  {
    id: 'user-demo-1',
    name: 'Netflix Demo User',
    email: 'demo@netflix.com',
    passwordHash: bcrypt.hashSync('netflix123', salt),
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
    watchlist: ['stranger-things', 'cyberpunk-edgerunners', 'arcane', 'interstellar'],
    profiles: [
      { id: 'p1', name: 'User 1', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', isKids: false },
      { id: 'p2', name: 'Kids', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', isKids: true },
      { id: 'p3', name: 'Gamer', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80', isKids: false },
    ],
    currentProfileId: 'p1',
  }
];

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const newUser = {
    id: 'user-' + Date.now(),
    name,
    email: email.toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
    watchlist: [],
    profiles: [
      { id: 'p-' + Date.now(), name: name.split(' ')[0], avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', isKids: false },
      { id: 'pkids-' + Date.now(), name: 'Kids', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', isKids: true }
    ],
    currentProfileId: null
  };
  newUser.currentProfileId = newUser.profiles[0].id;
  users.push(newUser);

  const token = generateToken(newUser);
  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      avatar: newUser.avatar,
      watchlist: newUser.watchlist,
      profiles: newUser.profiles,
      currentProfile: newUser.profiles[0]
    }
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = generateToken(user);
  const currentProfile = user.profiles.find(p => p.id === user.currentProfileId) || user.profiles[0];

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      watchlist: user.watchlist,
      profiles: user.profiles,
      currentProfile
    }
  });
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const currentProfile = user.profiles.find(p => p.id === user.currentProfileId) || user.profiles[0];
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      watchlist: user.watchlist,
      profiles: user.profiles,
      currentProfile
    }
  });
});

module.exports = {
  router,
  users
};
