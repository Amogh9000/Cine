import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format a float score to one decimal
 */
export function fmt(score) {
  return typeof score === 'number' ? score.toFixed(1) : '—';
}

/**
 * Map entity type to a color class
 */
export function entityColor(type) {
  return {
    actor: 'text-gold-400 border-gold-400/30 bg-gold-400/10',
    director: 'text-teal-400 border-teal-400/30 bg-teal-400/10',
    genre: 'text-crimson-400 border-crimson-400/30 bg-crimson-400/10',
    feel: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
  }[type] || 'text-slate-text';
}

/**
 * Map entity type to a glow shadow
 */
export function entityGlow(type) {
  return {
    actor: '0 0 12px rgba(232,166,52,0.4)',
    director: '0 0 12px rgba(46,207,168,0.4)',
    genre: '0 0 12px rgba(232,84,84,0.4)',
  }[type] || 'none';
}

/**
 * Generate placeholder gradient for missing poster
 */
export function posterGradient(id) {
  const hues = [220, 30, 340, 160, 270, 190, 50];
  const h = hues[id % hues.length];
  return `linear-gradient(135deg, hsl(${h},50%,12%) 0%, hsl(${h},40%,8%) 100%)`;
}
