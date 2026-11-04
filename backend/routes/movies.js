const express = require('express');
const router = express.Router();
const movies = require('../data/movies.json');

// GET /api/movies - All movies
router.get('/', (req, res) => {
  const { category, genre } = req.query;
  let result = [...movies];

  if (category) {
    result = result.filter(m => m.category.toLowerCase() === category.toLowerCase());
  }
  if (genre) {
    result = result.filter(m => m.genres.some(g => g.toLowerCase() === genre.toLowerCase()));
  }

  res.json(result);
});

// GET /api/movies/featured - Random or premier movie
router.get('/featured', (req, res) => {
  const premier = movies.find(m => m.id === 'stranger-things') || movies[0];
  res.json(premier);
});

// GET /api/movies/categories - Grouped categories for homepage
router.get('/feed', (req, res) => {
  const trending = movies.filter(m => m.category === 'trending' || m.match.includes('99%') || m.match.includes('98%'));
  const originals = movies.filter(m => m.category === 'originals');
  const action = movies.filter(m => m.genres.includes('Action') || m.category === 'action');
  const scifi = movies.filter(m => m.genres.includes('Sci-Fi') || m.category === 'scifi');
  const topRated = movies.filter(m => m.category === 'top-rated' || m.match.includes('99%') || m.match.includes('100%'));
  const dramas = movies.filter(m => m.genres.includes('Drama'));

  res.json([
    { id: 'trending', title: 'Trending Now', items: trending },
    { id: 'originals', title: 'Netflix Originals', items: originals },
    { id: 'top-rated', title: 'Top Rated on Netflix', items: topRated },
    { id: 'action', title: 'Action & Thrillers', items: action },
    { id: 'scifi', title: 'Sci-Fi & Cyberpunk', items: scifi },
    { id: 'dramas', title: 'Critically Acclaimed Dramas', items: dramas }
  ]);
});

// GET /api/movies/search?q=...
router.get('/search', (req, res) => {
  const { q } = req.query;
  if (!q || !q.trim()) {
    return res.json([]);
  }

  const query = q.toLowerCase().trim();
  const filtered = movies.filter(movie => {
    const titleMatch = movie.title.toLowerCase().includes(query);
    const overviewMatch = movie.overview.toLowerCase().includes(query);
    const genreMatch = movie.genres.some(g => g.toLowerCase().includes(query));
    const castMatch = movie.cast.some(c => c.toLowerCase().includes(query));
    const tagMatch = movie.tags.some(t => t.toLowerCase().includes(query));
    return titleMatch || overviewMatch || genreMatch || castMatch || tagMatch;
  });

  res.json(filtered);
});

// GET /api/movies/:id - Get specific movie with related items
router.get('/:id', (req, res) => {
  const movie = movies.find(m => m.id === req.params.id);
  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' });
  }

  // Find related movies sharing same genres
  const related = movies
    .filter(m => m.id !== movie.id && m.genres.some(g => movie.genres.includes(g)))
    .slice(0, 6);

  res.json({
    ...movie,
    related
  });
});

module.exports = router;
