CREATE TABLE IF NOT EXISTS movies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    genre VARCHAR(100) NOT NULL,
    release_year INT NOT NULL,
    rating VARCHAR(10) NOT NULL,
    backdrop_url TEXT NOT NULL,
    poster_url TEXT NOT NULL,
    trailer_embed_url TEXT NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS watchlist (
    id SERIAL PRIMARY KEY,
    movie_id INT UNIQUE REFERENCES movies(id) ON DELETE CASCADE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO movies (title, description, genre, release_year, rating, backdrop_url, poster_url, trailer_embed_url, is_featured)
VALUES
(
    'Cyber Horizon',
    'A cloud architect uncovers a hidden network inside a neon-lit megacity.',
    'Sci-Fi',
    2026,
    'TV-MA',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=80',
    'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    TRUE
),
(
    'Midnight Express: Mumbai',
    'An overnight train thriller racing through heavy monsoon rain.',
    'Action',
    2025,
    'PG-13',
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=500&q=80',
    'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    FALSE
),
(
    'Zero Latency',
    'Coders compete in a high-stakes tournament where every bug has real consequences.',
    'Thriller',
    2026,
    'TV-14',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=500&q=80',
    'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    FALSE
),
(
    'Beyond the Orbit',
    'A crew past Saturn races to fix life support before a solar storm hits.',
    'Sci-Fi',
    2024,
    'PG-13',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=80',
    'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1',
    FALSE
);
