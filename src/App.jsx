import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, LogOut } from 'lucide-react';
import { gsap } from 'gsap';
import OnboardingPage from './pages/OnboardingPage';
import FullCanvas from './components/FullCanvas';
import { useStore } from './lib/store';

gsap.registerPlugin();

// ─── Floating Top Nav (Minimalist Canvas Header) ─────────────────────────────
function TopHeader({ active, setPage, userName, resetProfile }) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-24 flex items-center justify-between px-8 lg:px-16 pointer-events-auto mix-blend-exclusion">
      <div className="flex items-center gap-3 cursor-pointer text-[#F9F9F9]">
        <Disc3 size={24} className="text-[#D4AF37]" strokeWidth={2} />
        <span className="font-display font-medium text-xl tracking-tighter">
          CinePulse <span className="text-[#F9F9F9]/50 font-normal text-[10px] ml-1 tracking-[0.3em] uppercase">Alabaster</span>
        </span>
      </div>

      <nav className="flex items-center gap-16 font-display text-[10px] tracking-[0.2em] uppercase font-semibold text-[#F9F9F9]/50">
        {['Gallery', 'Lineage', 'Archive'].map((lbl) => {
          const id = lbl.toLowerCase();
          const isActive = active === id;
          return (
            <button 
              key={id}
              onClick={() => setPage(id)} 
              className="relative py-2 group hover:text-[#F9F9F9] transition-colors"
              style={{ color: isActive ? '#F9F9F9' : undefined }}
            >
              {lbl}
              {isActive && (
                <motion.div layoutId="nav-line-alabaster" className="absolute -bottom-2 left-0 right-0 h-px bg-[#D4AF37]" />
              )}
            </button>
          );
        })}
      </nav>

      {userName && (
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="font-display text-[8px] tracking-widest uppercase text-[#F9F9F9]/40">Profile</span>
            <span className="font-display text-xs tracking-wider uppercase text-[#D4AF37] font-semibold">{userName}</span>
          </div>
          <button 
            onClick={resetProfile}
            className="w-8 h-8 rounded-full border border-border/20 flex items-center justify-center text-[#F9F9F9]/60 hover:text-[#E85454] hover:bg-[#1A1A1A] transition-all"
            title="Logout / Reset Profile"
          >
            <LogOut size={14} />
          </button>
        </div>
      )}
      {!userName && <div className="w-24" /* Spacer if logged out */ />}
    </header>
  );
}

// ─── Buttery Page Transitions ────────────────────────────────────────────────
const fadeVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } },
};

// ─── Root App ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('gallery');
  const [booted, setBooted] = useState(false);
  const userName = useStore(state => state.userName);
  const currentDeck = useStore(state => state.currentDeck);
  const resetProfile = useStore(state => state.resetProfile);

  useEffect(() => {
    // Slight boot delay for aesthetics
    setTimeout(() => setBooted(true), 800);
  }, []);

  if (!booted) {
    return (
      <div className="min-h-screen bg-[#F9F9F9] flex items-center justify-center">
        <Disc3 size={24} className="text-[#D4AF37] animate-spin-slow opacity-50" strokeWidth={1} />
      </div>
    );
  }

  // Profile is complete if userName exists AND deck is initialized from anchors
  const showOnboarding = !userName || currentDeck.length === 0;

  return (
    <div className="relative min-h-screen bg-[#F9F9F9] text-text-primary overflow-hidden">
      <AnimatePresence mode="wait">
        {showOnboarding ? (
          <motion.div key="onboarding" {...fadeVariants} className="min-h-screen">
            <TopHeader active={page} setPage={setPage} userName={userName} resetProfile={resetProfile} />
            <div className="pt-24 h-full"><OnboardingPage onComplete={() => setPage('gallery')} /></div>
          </motion.div>
        ) : (
          <motion.div key="app" {...fadeVariants} className="w-full h-screen">
            <TopHeader active={page} setPage={setPage} userName={userName} resetProfile={resetProfile} />

            <main className="w-full h-full relative">
              <AnimatePresence mode="wait">
                {page === 'gallery' && (
                  <motion.div key="gallery" {...fadeVariants} className="absolute inset-0">
                    <FullCanvas />
                  </motion.div>
                )}
                {page === 'lineage' && (
                  <motion.div key="lineage" {...fadeVariants} className="absolute inset-0 flex items-center justify-center bg-[#F9F9F9]">
                    <div className="text-center">
                      <p className="font-display text-[10px] tracking-widest uppercase text-text-muted mb-4">Zero Gravity Module</p>
                      <h2 className="font-display font-medium text-3xl text-[#1A1A1A]">Lineage Mode Active in Gallery</h2>
                    </div>
                  </motion.div>
                )}
                {page === 'archive' && (
                  <motion.div key="archive" {...fadeVariants} className="absolute inset-0 flex items-center justify-center bg-[#F9F9F9]">
                    <div className="text-center">
                      <p className="font-display text-[10px] tracking-widest uppercase text-text-muted mb-4">Coming Soon</p>
                      <h2 className="font-display font-medium text-4xl text-[#1A1A1A] tracking-tight">The Archive</h2>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
