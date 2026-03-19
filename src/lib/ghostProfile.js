// ═══════════════════════════════════════════════════════════
//  GHOST PROFILE GENERATOR
//  Creates funky usernames + DiceBear avatars, no auth needed
// ═══════════════════════════════════════════════════════════

const ADJECTIVES = [
  'Indigo', 'Crimson', 'Ancient', 'Neon', 'Obsidian', 'Golden', 'Silent',
  'Stormy', 'Electric', 'Mystic', 'Rogue', 'Shadow', 'Blazing', 'Phantom',
  'Cosmic', 'Spectral', 'Iron', 'Velvet', 'Lunar', 'Savage', 'Thunder',
  'Wild', 'Onyx', 'Ruby', 'Azure', 'Jade', 'Amber', 'Crystal', 'Stellar',
];

const SOUTH_ANIMALS = [
  'Elephant', 'Tiger', 'Peacock', 'Cobra', 'Gaur', 'Nilgai', 'Macaque',
  'Leopard', 'Hornbill', 'Flamingo', 'Pangolin', 'Gharial', 'Ibis', 'Civet',
  'Langur', 'Kingfisher', 'Mongoose', 'Koel', 'Bulbul', 'Jackal',
];

const DICEBEAR_STYLES = [
  'bottts', 'adventurer', 'avataaars', 'big-ears', 'croodles',
  'fun-emoji', 'icons', 'lorelei', 'micah', 'miniavs', 'notionists',
  'open-peeps', 'personas', 'pixel-art', 'shapes',
];

/**
 * Generates a random funky username like "CrimsonElephant42"
 */
export function generateUsername() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const animal = SOUTH_ANIMALS[Math.floor(Math.random() * SOUTH_ANIMALS.length)];
  const num = Math.floor(Math.random() * 90) + 10;
  return `${adj}${animal}${num}`;
}

/**
 * Generates a random DiceBear avatar seed + style
 */
export function generateAvatarConfig() {
  const seed = Math.random().toString(36).substring(2, 10);
  const style = DICEBEAR_STYLES[Math.floor(Math.random() * DICEBEAR_STYLES.length)];
  return { seed, style };
}

/**
 * Returns the DiceBear SVG URL
 */
export function getAvatarUrl(seed, style = 'bottts') {
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&size=120&backgroundColor=0F1318`;
}

/**
 * Creates a full Ghost Profile object
 */
export function createGhostProfile() {
  const username = generateUsername();
  const { seed, style } = generateAvatarConfig();
  const id = crypto.randomUUID();

  const profile = {
    id,
    username,
    avatarSeed: seed,
    avatarStyle: style,
    avatarUrl: getAvatarUrl(seed, style),
    createdAt: new Date().toISOString(),
    // Weighted Preference Matrix (initialized empty, seeded post-onboarding)
    preferences: {
      actors: {},
      directors: {},
      genres: {},
      feels: {},
    },
  };

  // Persist to localStorage
  localStorage.setItem('cinepulse_profile', JSON.stringify(profile));
  return profile;
}

/**
 * Retrieves the stored Ghost Profile from localStorage
 */
export function getStoredProfile() {
  try {
    const raw = localStorage.getItem('cinepulse_profile');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Clears the Ghost Profile (opt-out / reset)
 */
export function clearProfile() {
  localStorage.removeItem('cinepulse_profile');
}

/**
 * Seeds initial preferences from onboarding movie picks
 * @param {object} profile - Ghost profile
 * @param {Array} selectedMovies - Array of movie objects chosen in Step 2
 */
export function seedPreferences(profile, selectedMovies) {
  const prefs = { actors: {}, directors: {}, genres: {}, feels: {} };

  selectedMovies.forEach(movie => {
    // Actor boost: +3.0 per onboarding pick
    movie.actors?.forEach(actor => {
      prefs.actors[actor] = (prefs.actors[actor] || 0) + 3.0;
    });

    // Director boost: +3.5 (stronger signal)
    if (movie.director) {
      prefs.directors[movie.director] =
        (prefs.directors[movie.director] || 0) + 3.5;
    }

    // Genre boost: +2.5 per genre
    movie.genres?.forEach(genre => {
      prefs.genres[genre] = (prefs.genres[genre] || 0) + 2.5;
    });

    // Feel boost: +2.0
    if (movie.feel) {
      prefs.feels[movie.feel] = (prefs.feels[movie.feel] || 0) + 2.0;
    }
  });

  const updated = { ...profile, preferences: prefs };
  localStorage.setItem('cinepulse_profile', JSON.stringify(updated));
  return updated;
}
