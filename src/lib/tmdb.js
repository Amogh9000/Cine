// TMDB Integration for South Indian Cinema
const TMDB_ACCESS_TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN || ''; // User must set this in .env
const BASE_URL = 'https://api.themoviedb.org/3';

const HEADERS = {
  accept: 'application/json',
  Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
};

/**
 * Searches TMDB for a movie and returns metadata
 */
export async function searchMovie(title, languageCode = 'ta') {
  if (!TMDB_ACCESS_TOKEN) return mockTmdbData(title); // Fallback if no token assigned

  try {
    const res = await fetch(
      `${BASE_URL}/search/movie?query=${encodeURIComponent(title)}&language=en-US&page=1`,
      { headers: HEADERS }
    );
    const data = await res.json();
    return data.results?.[0] || null;
  } catch (error) {
    console.error('TMDB Search Error:', error);
    return null;
  }
}

/**
 * Gets detailed info + credits + keywords for graph generation
 */
export async function getMovieGraphData(movieId) {
  if (!TMDB_ACCESS_TOKEN) return mockGraphData(movieId);

  try {
    const [details, credits, keywordsResponse] = await Promise.all([
      fetch(`${BASE_URL}/movie/${movieId}?language=en-US`, { headers: HEADERS }).then(r => r.json()),
      fetch(`${BASE_URL}/movie/${movieId}/credits?language=en-US`, { headers: HEADERS }).then(r => r.json()),
      fetch(`${BASE_URL}/movie/${movieId}/keywords`, { headers: HEADERS }).then(r => r.json()),
    ]);

    return {
      id: details.id,
      title: details.title,
      poster: `https://image.tmdb.org/t/p/w500${details.poster_path}`,
      director: credits.crew.find(c => c.job === 'Director')?.name,
      cinematographer: credits.crew.find(c => c.job === 'Director of Photography')?.name,
      cast: credits.cast.slice(0, 5).map(c => c.name),
      keywords: keywordsResponse.keywords?.map(k => k.name) || [],
      genres: details.genres?.map(g => g.name) || [],
    };
  } catch (error) {
    console.error('TMDB Details Error:', error);
    return null;
  }
}

// ─── Fallback mock data if no TMDB token is present ────────────────────────
function mockTmdbData(title) {
  return {
    id: Math.floor(Math.random() * 100000),
    title,
    poster_path: null, 
    overview: 'TMDB token missing. This is a mock overview for the Alabaster Edition.',
    release_date: '2024-01-01',
  };
}

function mockGraphData(movieId) {
  const seeds = ['Vikram', 'RRR', 'Premalu', 'Kantara'];
  return {
    id: movieId,
    title: seeds[movieId % seeds.length] || 'Graph Node',
    poster: null,
    director: 'Lokesh Kanagaraj',
    cast: ['Kamal Haasan', 'Fahadh Faasil', 'Vijay Sethupathi'],
    keywords: ['underworld', 'revenge', 'drug cartel'],
    genres: ['Action', 'Thriller'],
  };
}
