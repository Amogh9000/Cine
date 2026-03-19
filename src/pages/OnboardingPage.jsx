import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useStore } from '../lib/store';
import { MOVIES } from '../data/mockData';
import { Check, Search, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

gsap.registerPlugin();

const LANGUAGES = ['Tamil', 'Telugu', 'Malayalam', 'Kannada'];
const GENRES = ['Action', 'Rural Drama', 'Masala', 'Neo-Noir', 'Thriller', 'Romance', 'Folk-Horror', 'Epic'];

export default function OnboardingPage({ onComplete }) {
  const [step, setStep] = useState(1);
  const containerRef = useRef(null);
  const shatterTextRef = useRef(null);
  
  const { 
    userName, setIdentity, 
    languages, toggleLanguage, 
    genres, toggleGenre,
    foundations, addFoundation, removeFoundation,
    initDeck
  } = useStore();

  const handleNext = () => setStep(s => s + 1);

  // GSAP Step 5: The Weave
  useGSAP(() => {
    if (step === 5) {
      // Poll for the ref since AnimatePresence exit animations delay its mount
      const checkInterval = setInterval(() => {
        if (shatterTextRef.current) {
          clearInterval(checkInterval);
          const tl = gsap.timeline({
            onComplete: () => {
              initDeck();
              onComplete();
            }
          });
          
          tl.fromTo(shatterTextRef.current, { opacity: 0, scale: 0.9, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.5, ease: 'power3.out' })
            .to(shatterTextRef.current, { opacity: 0, scale: 1.1, filter: 'blur(20px)', duration: 1.5, delay: 1, ease: 'power2.in' });
        }
      }, 50);
      return () => clearInterval(checkInterval);
    }
  }, { scope: containerRef, dependencies: [step] });

  return (
    <div ref={containerRef} className="w-full h-[calc(100vh-100px)] flex flex-col items-center justify-center p-6 text-text-primary">
      <AnimatePresence mode="wait">
        
        {/* Step 1: Identity */}
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center w-full max-w-2xl text-center">
            <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tighter mb-12">WHAT SHOULD THE GALLERY CALL YOU?</h1>
            <input 
              autoFocus
              className="w-full text-center bg-transparent border-b-2 border-border text-3xl font-display font-medium focus:outline-none focus:border-[#D4AF37] pb-4 transition-colors placeholder:text-text-muted"
              placeholder="Enter Name"
              value={userName}
              onChange={(e) => setIdentity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && userName && handleNext()}
            />
            <button 
              disabled={!userName}
              onClick={handleNext}
              className="mt-12 w-14 h-14 rounded-full bg-[#1A1A1A] text-[#F9F9F9] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <ChevronRight size={24} />
            </button>
          </motion.div>
        )}

        {/* Step 2: Language Filter */}
        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center w-full max-w-3xl text-center">
            <p className="font-display text-[10px] tracking-widest uppercase text-text-muted mb-4">Phase 02 / Foundations</p>
            <h1 className="font-display font-bold text-4xl tracking-tighter mb-12">SELECT DIALECTS</h1>
            <div className="flex flex-wrap gap-4 justify-center">
              {LANGUAGES.map(lang => (
                <button
                  key={lang}
                  onClick={() => toggleLanguage(lang)}
                  className={cn(
                    "px-8 py-4 rounded-full font-display tracking-widest uppercase text-sm border transition-all duration-300",
                    languages.includes(lang) ? "bg-[#1A1A1A] border-[#1A1A1A] text-[#FFFFFF]" : "bg-transparent border-border text-text-primary hover:border-[#1A1A1A]"
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>
            <button 
              disabled={languages.length === 0}
              onClick={handleNext}
              className="mt-16 w-14 h-14 rounded-full bg-[#D4AF37] text-[#1A1A1A] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <ChevronRight size={24} />
            </button>
          </motion.div>
        )}

        {/* Step 3: Genre Pulse */}
        {step === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center w-full max-w-4xl text-center">
            <p className="font-display text-[10px] tracking-widest uppercase text-text-muted mb-4">Phase 03 / Resonance</p>
            <h1 className="font-display font-bold text-4xl tracking-tighter mb-12">TACTILE TAGS</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    "aspect-square p-6 flex items-center justify-center rounded-2xl border transition-all duration-300",
                    genres.includes(genre) ? "bg-[#1A1A1A] border-[#1A1A1A] text-[#F9F9F9] shadow-elevated scale-105" : "bg-surface border-border text-text-primary hover:shadow-premium hover:-translate-y-1"
                  )}
                >
                  <span className="font-display font-medium text-lg text-center leading-tight tracking-tight">{genre}</span>
                </button>
              ))}
            </div>
            <button 
              disabled={genres.length === 0}
              onClick={handleNext}
              className="mt-12 w-14 h-14 rounded-full bg-[#1A1A1A] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-all hover:scale-105"
            >
              <ChevronRight size={24} />
            </button>
          </motion.div>
        )}

        {/* Step 4: Foundations (Anchor Movies) */}
        {step === 4 && (
          <motion.div key="s4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center w-full h-full max-w-6xl text-center pb-12">
            <h1 className="font-display font-medium text-3xl tracking-tighter mb-4">SELECT 5 ANCHOR MOVIES</h1>
            <p className="text-sm text-text-muted mb-8 max-w-md">These 5 films form the core of your Taste DNA. The Cinetrii network will map outward from these anchors.</p>
            
            <div className="flex items-center gap-4 mb-8">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={cn("w-12 h-16 rounded border-2 transition-colors", foundations[i] ? "border-[#D4AF37] bg-gray-100" : "border-dashed border-border")}>
                  {foundations[i] && (
                    <img src={foundations[i].poster} alt="" className="w-full h-full object-cover rounded-[2px]" />
                  )}
                </div>
              ))}
            </div>

            <div className="w-full flex-1 overflow-y-auto pr-4 custom-scrollbar">
              <div className="grid grid-cols-3 md:grid-cols-5 gap-6 p-2">
                {MOVIES.map(movie => {
                  const isSelected = foundations.find(f => f.id === movie.id);
                  return (
                    <button
                      key={movie.id}
                      onClick={() => isSelected ? removeFoundation(movie.id) : addFoundation(movie)}
                      className={cn(
                        "relative aspect-[2/3] rounded-xl overflow-hidden group transition-all duration-300",
                        isSelected ? "ring-2 ring-[#D4AF37] ring-offset-2 scale-95 opacity-50" : "hover:-translate-y-2 hover:shadow-card-hover"
                      )}
                    >
                      <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-[#D4AF37]/20 flex items-center justify-center">
                          <Check size={32} className="text-[#D4AF37]" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button 
              disabled={foundations.length !== 5}
              onClick={handleNext}
              className="mt-8 px-12 py-4 rounded-full bg-[#1A1A1A] font-display font-medium tracking-widest uppercase text-xs text-[#FFFFFF] disabled:opacity-30 disabled:scale-95 transition-all hover:scale-105"
            >
              Synthesize DNA
            </button>
          </motion.div>
        )}

        {/* Step 5: The Weave GSAP Animation */}
        {step === 5 && (
          <motion.div key="s5" className="fixed inset-0 bg-[#F9F9F9] z-50 flex items-center justify-center">
            <h1 ref={shatterTextRef} className="font-display font-bold text-5xl md:text-7xl tracking-tighter text-[#1A1A1A] text-center max-w-4xl px-8 leading-tight">
              BUILDING YOUR<br/><span className="text-[#D4AF37]">TASTE DNA...</span>
            </h1>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
