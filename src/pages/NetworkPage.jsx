import { useState } from 'react';
import { Network, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NetworkGraph from '../components/NetworkGraph';
import { MOVIES } from '../data/mockData';
import { Magnetic } from '../App';

export default function NetworkPage() {
  const [centerMovieId, setCenterMovieId] = useState(1);
  const [open, setOpen] = useState(false);

  const centerMovie = MOVIES.find(m => m.id === centerMovieId) || MOVIES[0];

  return (
    <div className="w-full h-[calc(100vh-80px)] relative overflow-hidden">
      
      {/* Floating UI Layer */}
      <div className="absolute top-12 left-12 z-20 pointer-events-auto">
        <h1 className="font-display font-medium text-4xl text-text-primary tracking-tight mb-2">
          Taste Lineage
        </h1>
        <p className="text-text-muted text-sm font-sans max-w-sm mb-6 leading-relaxed">
          A zero-gravity map of your aesthetic connections based on TMDB metadata and personal resonance.
        </p>

        <div className="relative">
          <Magnetic strength={10}>
            <button
              onClick={() => setOpen(o => !o)}
              className="bg-surface/80 backdrop-blur-md px-6 py-3 rounded-xl border border-border shadow-sm flex items-center gap-4 hover:shadow-premium min-w-[280px] justify-between transition-all"
            >
              <div className="flex flex-col items-start gap-1">
                <span className="font-display text-[9px] uppercase tracking-widest text-[#D4AF37]">Origin Node</span>
                <span className="font-display font-medium text-sm text-text-primary">
                  {centerMovie.title}
                </span>
              </div>
              <ChevronDown size={14} className="text-text-muted" />
            </button>
          </Magnetic>

          <AnimatePresence>
            {open && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="absolute top-full left-0 mt-3 w-72 bg-surface/95 backdrop-blur-xl border border-border rounded-xl shadow-elevated overflow-hidden py-2 z-50 origin-top"
              >
                <div className="max-h-64 overflow-y-auto no-scrollbar">
                  {MOVIES.map(m => (
                    <button
                      key={m.id}
                      onClick={() => { setCenterMovieId(m.id); setOpen(false); }}
                      className="w-full px-6 py-3 text-left hover:bg-gray-50 flex justify-between items-center transition-colors"
                    >
                      <span className="font-display text-xs font-semibold text-text-primary">{m.title}</span>
                      <span className="text-[10px] text-[#D4AF37] font-medium tracking-wider">{m.matchScore}%</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Zero Gravity Canvas */}
      <NetworkGraph centerMovieId={centerMovieId} />

    </div>
  );
}
