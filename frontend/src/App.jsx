import React, { useEffect, useState } from 'react';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formState, setFormState] = useState({
    title: '',
    description: '',
    genre: 'Sci-Fi',
    release_year: '2026',
    rating: 'PG-13',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refreshMovies() {
    const endpoint = query.trim()
      ? `/api/movies/search?q=${encodeURIComponent(query.trim())}`
      : '/api/movies';
    const res = await fetch(endpoint);
    if (res.ok) {
      setMovies(await res.json());
    }
  }

  async function refreshWatchlist() {
    const res = await fetch('/api/watchlist');
    if (res.ok) {
      setWatchlist(await res.json());
    }
  }

  async function loadInitialData() {
    try {
      setLoading(true);
      const [moviesRes, watchRes] = await Promise.all([
        fetch('/api/movies'),
        fetch('/api/watchlist'),
      ]);
      if (!moviesRes.ok || !watchRes.ok) {
        throw new Error('Failed to load data from backend');
      }
      setMovies(await moviesRes.json());
      setWatchlist(await watchRes.json());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshMovies().catch(console.error);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const watchlistIds = new Set(watchlist.map((item) => item.id));

  async function toggleWatchlist(movieId) {
    try {
      if (watchlistIds.has(movieId)) {
        await fetch(`/api/watchlist/${movieId}`, { method: 'DELETE' });
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ movieId }),
        });
      }
      await refreshWatchlist();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddMovie(e) {
    e.preventDefault();
    if (!formState.title.trim() || !formState.description.trim()) return;
    try {
      const res = await fetch('/api/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });
      if (!res.ok) {
        throw new Error('Could not add title');
      }
      setFormState({
        title: '',
        description: '',
        genre: 'Sci-Fi',
        release_year: '2026',
        rating: 'PG-13',
      });
      setShowAddForm(false);
      await refreshMovies();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteMovie(movieId) {
    try {
      const res = await fetch(`/api/movies/${movieId}`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error('Could not delete title');
      }
      await Promise.all([refreshMovies(), refreshWatchlist()]);
    } catch (err) {
      setError(err.message);
    }
  }

  const featured = movies.find((m) => m.is_featured) || movies[0];
  const genres = ['All', ...new Set(movies.map((m) => m.genre))];
  const visibleMovies =
    selectedGenre === 'All'
      ? movies
      : movies.filter((m) => m.genre === selectedGenre);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#141414', color: '#fff' }}>
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          padding: '16px 32px',
          background: 'rgba(0, 0, 0, 0.85)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#e50914', letterSpacing: '1px' }}>
          STREAMFLIX
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, genres..."
            style={{
              padding: '8px 14px',
              borderRadius: '4px',
              border: '1px solid #444',
              background: '#222',
              color: '#fff',
              minWidth: '210px',
            }}
          />
          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            style={{
              background: '#e50914',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            {showAddForm ? 'Cancel' : '+ Add Title'}
          </button>
        </div>
      </header>

      {showAddForm && (
        <form
          onSubmit={handleAddMovie}
          style={{
            background: '#1e1e1e',
            padding: '20px 32px',
            borderBottom: '1px solid #333',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '10px',
          }}
        >
          <input
            type="text"
            required
            placeholder="Title"
            value={formState.title}
            onChange={(e) => setFormState({ ...formState, title: e.target.value })}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #444', background: '#121212', color: '#fff' }}
          />
          <input
            type="text"
            required
            placeholder="Short description"
            value={formState.description}
            onChange={(e) => setFormState({ ...formState, description: e.target.value })}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #444', background: '#121212', color: '#fff' }}
          />
          <input
            type="text"
            required
            placeholder="Genre (e.g., Drama)"
            value={formState.genre}
            onChange={(e) => setFormState({ ...formState, genre: e.target.value })}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #444', background: '#121212', color: '#fff' }}
          />
          <input
            type="number"
            placeholder="Year"
            value={formState.release_year}
            onChange={(e) => setFormState({ ...formState, release_year: e.target.value })}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #444', background: '#121212', color: '#fff' }}
          />
          <button
            type="submit"
            style={{
              background: '#2e7d32',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              padding: '8px 14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Save to DB
          </button>
        </form>
      )}

      {featured && (
        <section
          style={{
            position: 'relative',
            padding: '64px 32px',
            backgroundImage: `linear-gradient(to top, #141414, rgba(20,20,20,0.45)), url(${featured.backdrop_url})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div style={{ maxWidth: '580px' }}>
            <h1 style={{ fontSize: '42px', margin: '0 0 12px' }}>{featured.title}</h1>
            <p style={{ color: '#ddd', lineHeight: 1.5, marginBottom: '20px' }}>{featured.description}</p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setActiveTrailer(featured)}
                style={{
                  background: '#e50914',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ▶ Play Trailer
              </button>
              <button
                onClick={() => toggleWatchlist(featured.id)}
                style={{
                  background: 'rgba(109, 109, 110, 0.7)',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                {watchlistIds.has(featured.id) ? '✓ In My List' : '+ My List'}
              </button>
            </div>
          </div>
        </section>
      )}

      <main style={{ padding: '24px 32px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 'bold',
                background: selectedGenre === genre ? '#e50914' : '#2a2a2a',
                color: '#fff',
              }}
            >
              {genre}
            </button>
          ))}
        </div>

        {loading && <p>Loading catalog...</p>}
        {error && <p style={{ color: '#ff6b6b' }}>Error: {error}</p>}

        <h2 style={{ marginBottom: '12px' }}>Catalog ({visibleMovies.length})</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '16px',
          }}
        >
          {visibleMovies.map((movie) => {
            const saved = watchlistIds.has(movie.id);
            return (
              <div
                key={movie.id}
                style={{
                  background: '#1f1f1f',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  onClick={() => setActiveTrailer(movie)}
                  style={{ width: '100%', height: '140px', objectFit: 'cover', cursor: 'pointer' }}
                />
                <div style={{ padding: '12px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{movie.title}</div>
                  <div style={{ fontSize: '12px', color: '#aaa', margin: '4px 0 10px' }}>
                    {movie.genre} • {movie.release_year} • {movie.rating}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setActiveTrailer(movie)}
                      style={{
                        flex: 1,
                        padding: '6px',
                        background: '#fff',
                        color: '#000',
                        border: 'none',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      Trailer
                    </button>
                    <button
                      onClick={() => toggleWatchlist(movie.id)}
                      style={{
                        flex: 1,
                        padding: '6px',
                        background: saved ? '#2e7d32' : '#333',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      {saved ? '✓ Saved' : '+ List'}
                    </button>
                    <button
                      onClick={() => handleDeleteMovie(movie.id)}
                      style={{
                        padding: '6px 8px',
                        background: '#5c1818',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      Del
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <h2 style={{ marginTop: '36px', marginBottom: '12px' }}>My List ({watchlist.length})</h2>
        {watchlist.length === 0 ? (
          <p style={{ color: '#aaa' }}>No titles saved yet. Click "+ List" on any title above.</p>
        ) : (
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {watchlist.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#242424',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <span>{item.title}</span>
                <button
                  onClick={() => toggleWatchlist(item.id)}
                  style={{
                    background: '#e50914',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {activeTrailer && (
        <div
          onClick={() => setActiveTrailer(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#181818', padding: '16px', borderRadius: '8px', width: '100%', maxWidth: '720px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>{activeTrailer.title} — Trailer</strong>
              <button
                onClick={() => setActiveTrailer(null)}
                style={{ background: '#e50914', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 10px', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
            <iframe
              width="100%"
              height="380"
              src={activeTrailer.trailer_embed_url}
              title={activeTrailer.title}
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
