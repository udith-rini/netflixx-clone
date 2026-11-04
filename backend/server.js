const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const { router: authRoutes } = require('./routes/auth');
const movieRoutes = require('./routes/movies');
const userRoutes = require('./routes/user');

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/user', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`Netflix Backend Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Server listen error:', err);
});
