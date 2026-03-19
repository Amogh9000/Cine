import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CornerDownRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Magnetic } from '../App';

export default function TactileCard({ movie, className, style }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <>
      <Magnetic strength={10}>
        <motion.div
          layoutId={`card-container-${movie.id}`}
          className={cn('relative flex-shrink-0 cursor-pointer group outline-none', className)}
          style={{ width: 280, height: 420, perspective: 1000, ...style }}
          onClick={() => {
            // Mobile tap toggles flip, desktop expands to modal
            if (window.innerWidth < 768) setIsFlipped(!isFlipped);
            else setIsExpanded(true);
          }}
          onMouseEnter={() => setIsFlipped(true)}
          onMouseLeave={() => setIsFlipped(false)}
        >
          {/* Card inner wrapper for flip */}
          <motion.div 
            className="w-full h-full relative preserve-3d transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            
            {/* Front: Just art and minimalistic typography */}
            <div className="absolute inset-0 backface-hidden bg-background border border-border p-3 flex flex-col justify-between">
              <motion.div layoutId={`card-img-${movie.id}`} className="w-full h-[85%] relative bg-gray-100 overflow-hidden">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </motion.div>
              <div className="flex items-end justify-between px-1">
                <h3 className="font-display font-semibold text-text-primary text-sm tracking-tight truncate pr-4">
                  {movie.title}
                </h3>
                <span className="text-[10px] text-text-muted font-display uppercase tracking-widest">{movie.year}</span>
              </div>
            </div>

            {/* Back: The Flip Side (Metrics and Sentiments hidden from naked eye) */}
            <div 
              className="absolute inset-0 backface-hidden bg-surface border border-border flex flex-col items-center justify-center p-6 text-center shadow-elevated"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <div className="w-12 h-12 rounded-full border border-[#D4AF37]/30 flex items-center justify-center mb-6 bg-yellow-50/30 text-[#D4AF37]">
                <span className="font-display font-bold text-lg">{movie.matchScore}</span>
                <span className="text-[10px]">%</span>
              </div>
              
              <h4 className="font-display text-[10px] tracking-widest uppercase text-text-muted mb-4 border-b border-border pb-2 w-full">Personal Resonance</h4>
              
              <ul className="space-y-3 text-left w-full mt-2">
                {movie.matchReasons?.slice(0, 3).map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <CornerDownRight size={12} className="text-[#D4AF37] mt-0.5 shrink-0" />
                    <span className="text-text-primary leading-relaxed">{r.reason}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-4 text-[9px] text-text-muted uppercase tracking-widest font-display">
                Click to expand
              </div>
            </div>

          </motion.div>
        </motion.div>
      </Magnetic>

      {/* Expanded Modal (Art Gallery view) - Kept Clean Alabaster */}
      <AnimatePresence>
        {isExpanded && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-12 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 bg-background/95 backdrop-blur-3xl"
              onClick={() => setIsExpanded(false)}
            />

            <motion.div
              layoutId={`card-container-${movie.id}`}
              className="relative z-10 w-full max-w-5xl h-[85vh] bg-surface flex flex-col md:flex-row shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] outline-none"
            >
              <motion.div layoutId={`card-img-${movie.id}`} className="w-full md:w-[45%] h-64 md:h-full bg-gray-50 border-r border-border">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </motion.div>

              <div className="w-full md:w-[55%] p-10 lg:p-16 flex flex-col items-start overflow-y-auto no-scrollbar relative">
                <button
                  onClick={() => setIsExpanded(false)}
                  className="absolute top-8 right-8 p-3 rounded-full hover:bg-gray-50 text-text-muted transition-colors border border-transparent hover:border-border"
                >
                  <X size={20} />
                </button>

                <div className="mb-4">
                  <span className="font-display font-medium text-[10px] tracking-widest uppercase text-[#D4AF37]">
                    {movie.language} Cinema
                  </span>
                </div>

                <h2 className="font-display font-semibold text-5xl text-text-primary tracking-tight leading-[1.1] mb-6">
                  {movie.title}
                </h2>
                
                <div className="flex gap-4 text-xs font-display tracking-widest uppercase text-text-muted mb-12">
                  <span>{movie.year}</span>
                  <span>—</span>
                  <span>Dir. {movie.director}</span>
                </div>

                <div className="w-full h-px bg-border mb-10" />

                <div className="flex items-center gap-6 mb-8 w-full">
                  <div className="text-4xl font-display font-light text-text-primary tracking-tighter">
                    {movie.matchScore}<span className="text-lg text-text-muted">%</span>
                  </div>
                  <div className="h-10 w-px bg-border" />
                  <p className="text-text-muted text-sm leading-relaxed max-w-sm">
                    This resonance score is isolated purely to your taste inputs. No global metrics applied.
                  </p>
                </div>

                <div className="flex flex-col gap-5 w-full">
                  {movie.matchReasons?.map((reason, i) => (
                    <div key={i} className="pl-4 border-l-2 border-[#D4AF37]/40">
                      <p className="font-display font-medium text-text-primary text-sm mb-1">{reason.label}</p>
                      <p className="text-text-muted text-xs leading-relaxed max-w-md">{reason.reason}</p>
                    </div>
                  ))}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
