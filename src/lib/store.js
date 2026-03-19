import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MOVIES } from '../data/mockData';

export const useStore = create(
  persist(
    (set, get) => ({
      userName: '',
      languages: [],
      genres: [],
      foundations: [], // Anchor movies (TMDB IDs or objects)
      currentDeck: [],
      watchedList: [],
      
      // Onboarding actions
      setIdentity: (name) => set({ userName: name }),
      toggleLanguage: (lang) => set(state => ({
        languages: state.languages.includes(lang) 
          ? state.languages.filter(l => l !== lang)
          : [...state.languages, lang]
      })),
      toggleGenre: (genre) => set(state => ({
        genres: state.genres.includes(genre)
          ? state.genres.filter(g => g !== genre)
          : [...state.genres, genre]
      })),
      addFoundation: (movie) => set(state => {
        if (state.foundations.length >= 5 || state.foundations.find(f => f.id === movie.id)) return state;
        return { foundations: [...state.foundations, movie] };
      }),
      removeFoundation: (id) => set(state => ({
        foundations: state.foundations.filter(f => f.id !== id)
      })),
      
      // Core Actions
      initDeck: () => set(state => {
        // Mocking tmdb extraction for offline robustness:
        // Filter out foundations from total pool
        const fIds = state.foundations.map(f => f.id);
        let pool = MOVIES.filter(m => !fIds.includes(m.id));
        
        // Randomly shuffle an initial deck of 10
        const deck = pool.sort(() => 0.5 - Math.random()).slice(0, 10).map(m => ({
          ...m,
          poster: m.poster.replace('w500', 'original').replace('m.media-amazon.com', 'image.tmdb.org/t/p/original'),
          yOffset: (Math.random() - 0.5) * 45, // Scattered vertical 
        }));
        
        return { currentDeck: deck };
      }),
      
      discardMovie: (movie, type) => set(state => {
        // type: 'seen' | 'next'
        const pool = MOVIES.filter(m => 
          !state.foundations.find(f => f.id === m.id) &&
          !state.currentDeck.find(d => d.id === m.id) &&
          !state.watchedList.find(w => w.movie.id === m.id)
        );
        
        const nextMovie = pool.length > 0 ? {
          ...pool[Math.floor(Math.random() * pool.length)],
          poster: pool[0].poster.replace('w500', 'original').replace('m.media-amazon.com', 'image.tmdb.org/t/p/original'),
          yOffset: (Math.random() - 0.5) * 45
        } : null;
        
        const newDeck = state.currentDeck.filter(d => d.id !== movie.id);
        if (nextMovie) newDeck.push(nextMovie);
        
        return {
          watchedList: type === 'seen' ? [...state.watchedList, { movie, date: Date.now() }] : state.watchedList,
          currentDeck: newDeck
        };
      }),
      
      resetProfile: () => set({ userName: '', languages: [], genres: [], foundations: [], currentDeck: [], watchedList: [] })
    }),
    {
      name: 'cinePulseProfile',
    }
  )
);
