const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'netflix_user',
  password: process.env.DB_PASSWORD || 'netflix_pass',
  database: process.env.DB_NAME || 'netflix_db',
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.get('/api/movies', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM movies ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load movies' });
  }
});

app.post('/api/movies', async (req, res) => {
  const {
    title,
    description,
    genre,
    release_year,
    rating,
    backdrop_url,
    poster_url,
    trailer_embed_url,
  } = req.body;

  if (!title || !description || !genre) {
    return res.status(400).json({ error: 'title, description, and genre are required' });
  }

  const fallbackImg =
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80';
  const fallbackTrailer = 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1';

  try {
    const result = await pool.query(
      `INSERT INTO movies
        (title, description, genre, release_year, rating, backdrop_url, poster_url, trailer_embed_url, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE)
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        genre.trim(),
        Number(release_year) || 2026,
        (rating || 'PG-13').trim(),
        (backdrop_url || fallbackImg).trim(),
        (poster_url || fallbackImg).trim(),
        (trailer_embed_url || fallbackTrailer).trim(),
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add movie' });
  }
});

app.delete('/api/movies/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM movies WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ message: 'Movie deleted', id: Number(id) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete movie' });
  }
});

app.get('/api/movies/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  try {
    if (!q) {
      const all = await pool.query('SELECT * FROM movies ORDER BY id ASC');
      return res.json(all.rows);
    }
    const result = await pool.query(
      `SELECT * FROM movies
       WHERE title ILIKE $1 OR genre ILIKE $1 OR description ILIKE $1
       ORDER BY id ASC`,
      [`%${q}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});

app.get('/api/watchlist', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, w.added_at
       FROM watchlist w
       JOIN movies m ON w.movie_id = m.id
       ORDER BY w.added_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load watchlist' });
  }
});

app.post('/api/watchlist', async (req, res) => {
  const { movieId } = req.body;
  if (!movieId) {
    return res.status(400).json({ error: 'movieId is required' });
  }
  try {
    await pool.query(
      'INSERT INTO watchlist (movie_id) VALUES ($1) ON CONFLICT (movie_id) DO NOTHING',
      [movieId]
    );
    res.status(201).json({ message: 'Added to watchlist', movieId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
});

app.delete('/api/watchlist/:movieId', async (req, res) => {
  const { movieId } = req.params;
  try {
    await pool.query('DELETE FROM watchlist WHERE movie_id = $1', [movieId]);
    res.json({ message: 'Removed from watchlist', movieId: Number(movieId) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
