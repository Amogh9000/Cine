import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { X, Star, Zap, User, Film, Heart } from 'lucide-react';
import { cn, entityColor, posterGradient } from '../lib/utils';
import { FEEL_COLORS } from '../data/mockData';

gsap.registerPlugin();

const ICON_MAP = { actor: User, director: Film, genre: Zap, feel: Heart };

function MatchReasonTag({ reason }) {
  const Icon = ICON_MAP[reason.type] || Zap;
  return (
    <div className={cn(
      'flex items-start gap-2 p-2.5 rounded-xl border text-xs',
      entityColor(reason.type)
    )}>
      <Icon size={12} className="shrink-0 mt-0.5 opacity-80" />
      <div>
        <span className="font-semibold font-display">{reason.label}</span>
        <p className="opacity-70 mt-0.5 leading-relaxed">{reason.reason}</p>
      </div>
    </div>
  );
}

// ─── Expanded Modal (Framer Motion layoutId) ───────────────────────────────
function MovieModal({ movie, onClose }) {
  const feelColor = FEEL_COLORS[movie.feel] || '#E8A634';

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-onyx-950/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Expanded Card */}
      <motion.div
        layoutId={`card-${movie.id}`}
        className="relative z-10 w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #161C25, #0F1318)' }}
      >
        {/* Poster Hero */}
        <div className="relative h-72 overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover object-top"
            style={{ filter: 'brightness(0.7)' }}
            onError={e => {
              e.target.style.display = 'none';
              e.target.parentElement.style.background = posterGradient(movie.id);
            }}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-onyx-800 via-transparent to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-onyx-900/80 border border-onyx-600/50 text-slate-muted hover:text-slate-text transition-colors"
          >
            <X size={16} />
          </button>

          {/* Match badge */}
          <div className="absolute bottom-4 left-4">
            <span className="match-badge text-sm">{movie.matchScore}% Match</span>
          </div>

          {/* Feel tag */}
          <div
            className="absolute bottom-4 right-4 text-xs font-display font-semibold px-2.5 py-1 rounded-full"
            style={{ background: `${feelColor}20`, color: feelColor, border: `1px solid ${feelColor}40` }}
          >
            {movie.feel}
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h2 className="font-display font-bold text-xl text-slate-text mb-1">{movie.title}</h2>
          <p className="text-muted text-xs mb-1">{movie.year} · {movie.language} · {movie.director}</p>
          <p className="text-muted text-xs mb-4">{movie.actors?.join(', ')}</p>

          <div className="gold-divider mb-4" />

          <p className="section-label mb-3">Why it matches you</p>
          <div className="space-y-2">
            {movie.matchReasons?.map((r, i) => (
              <MatchReasonTag key={i} reason={r} />
            ))}
          </div>

          {/* Score */}
          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star size={14} className="text-gold-400 fill-gold-400" />
              <span className="font-display font-semibold text-gold-400">
                {movie.userScore?.toFixed(1)} Personal Score
              </span>
            </div>
            <div className="flex gap-2">
              {movie.genres?.slice(0, 2).map(g => (
                <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-onyx-700 text-slate-muted border border-onyx-600/50">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Movie Card ────────────────────────────────────────────────────────
export default function MovieCard({ movie, className }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const feelColor = FEEL_COLORS[movie.feel] || '#E8A634';

  // GSAP hover: lift + breathing glow
  useGSAP(() => {
    const card = cardRef.current;
    if (!card) return;

    const onEnter = () => {
      gsap.killTweensOf(card);
      gsap.to(card, {
        y: -15,
        scale: 1.03,
        duration: 0.4,
        ease: 'power2.out',
      });
      gsap.to(glowRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: 'power1.out',
      });
      // Breathing glow loop
      gsap.to(glowRef.current, {
        scale: 1.15,
        duration: 1.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 0.3,
      });
    };

    const onLeave = () => {
      gsap.killTweensOf(card);
      gsap.killTweensOf(glowRef.current);
      gsap.to(card, { y: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
      gsap.to(glowRef.current, { opacity: 0, scale: 1, duration: 0.3 });
    };

    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
    return () => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mouseleave', onLeave);
    };
  }, { scope: cardRef });

  return (
    <>
      <motion.div
        layoutId={`card-${movie.id}`}
        ref={cardRef}
        className={cn('card-scene relative flex-shrink-0 cursor-pointer', className)}
        style={{ width: 220, height: 330 }}
        onClick={() => setIsExpanded(true)}
      >
        {/* Breathing glow halo */}
        <div
          ref={glowRef}
          className="absolute inset-0 rounded-2xl opacity-0 pointer-events-none"
          style={{
            boxShadow: `0 0 40px 8px ${feelColor}40`,
            zIndex: -1,
          }}
        />

        {/* Flip Card */}
        <div className="card-scene w-full h-full">
          <div className={cn('card-inner w-full h-full', isFlipped && 'is-flipped')}>

            {/* ── FRONT FACE ─────────────────────────── */}
            <div className="card-face-front" style={{ background: 'linear-gradient(135deg,#161C25,#0F1318)' }}>
              {/* Poster */}
              <div className="relative h-[75%] overflow-hidden rounded-t-2xl">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover object-top"
                  onError={e => {
                    e.target.style.display = 'none';
                    e.target.parentElement.style.background = posterGradient(movie.id);
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-onyx-800/90 via-transparent to-transparent" />

                {/* Match badge top */}
                <div className="absolute top-2.5 right-2.5">
                  <span className="match-badge">{movie.matchScore}%</span>
                </div>

                {/* Language chip */}
                <div className="absolute top-2.5 left-2.5">
                  <span className="text-[9px] font-display font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(8,11,16,0.8)', color: '#6B7A8D', border: '1px solid #3A4556' }}>
                    {movie.language}
                  </span>
                </div>

                {/* Feel at bottom of poster */}
                <div className="absolute bottom-2 left-3">
                  <span className="text-[10px] font-display font-semibold"
                    style={{ color: feelColor }}>
                    {movie.feel}
                  </span>
                </div>
              </div>

              {/* Card bottom info */}
              <div className="px-3 pt-2.5 pb-3 h-[25%] flex flex-col justify-between">
                <div>
                  <p className="font-display font-semibold text-sm text-slate-text leading-tight line-clamp-1">
                    {movie.title}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{movie.year} · {movie.director}</p>
                </div>
                {/* Flip hint */}
                <button
                  className="text-[9px] text-muted hover:text-gold-400 transition-colors text-left"
                  onClick={e => { e.stopPropagation(); setIsFlipped(true); }}
                >
                  ↻ Why it matches →
                </button>
              </div>
            </div>

            {/* ── BACK FACE ──────────────────────────── */}
            <div className="card-face-back p-4 flex flex-col"
              style={{ background: 'linear-gradient(135deg,#161C25,#09111A)' }}>

              <div className="flex items-center justify-between mb-3">
                <p className="section-label text-[9px]">Why it matches you</p>
                <button
                  className="text-muted hover:text-gold-400 transition-colors"
                  onClick={e => { e.stopPropagation(); setIsFlipped(false); }}
                >
                  <X size={12} />
                </button>
              </div>

              <div className="space-y-2 flex-1">
                {movie.matchReasons?.map((r, i) => (
                  <MatchReasonTag key={i} reason={r} />
                ))}
              </div>

              {/* Score bar */}
              <div className="mt-3 pt-3 border-t border-onyx-600/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] text-muted font-display">Personal Score</span>
                  <span className="text-xs font-display font-bold text-gold-400">
                    {movie.userScore?.toFixed(1)}
                  </span>
                </div>
                <div className="h-1 rounded-full bg-onyx-700 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg,#C98A1A,#E8A634)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(movie.userScore / 10) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </motion.div>

      {/* Expanded Modal */}
      <AnimatePresence>
        {isExpanded && (
          <MovieModal movie={movie} onClose={() => setIsExpanded(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
