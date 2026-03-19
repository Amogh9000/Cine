import { useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Disc3, Search, User } from 'lucide-react';
import HorizontalGallery from '../components/HorizontalGallery';
import { MOVIES } from '../data/mockData';
import { getStoredProfile, getAvatarUrl } from '../lib/ghostProfile';

const perfectMatches = [...MOVIES].sort((a, b) => b.matchScore - a.matchScore).slice(0, 12);
const actorPicks    = MOVIES.filter(m => m.actors.some(a => ['Fahadh Faasil', 'Vijay Sethupathi', 'Suriya'].includes(a))).slice(0, 10);
const feelGood      = MOVIES.filter(m => ['Feel-Good', 'Warm', 'Romantic', 'Inspirational'].includes(m.feel)).slice(0, 10);

const LOGO_SECTIONS = [
  { label: 'Perfect Resonance', movies: perfectMatches, speed: 0.6 },
  { label: 'Auteur & Cast',     movies: actorPicks,     speed: 0.8 },
  { label: 'Atmospheric',       movies: feelGood,       speed: 0.5 },
];

function Header({ profile }) {
  const profile_ = profile || getStoredProfile();
  const avatarUrl = profile_
    ? getAvatarUrl(profile_.avatarSeed, profile_.avatarStyle)
    : null;

  return (
    <header className="sticky top-0 z-40 px-12 py-6 flex items-center justify-between bg-background/90 backdrop-blur-xl border-b border-border">
      <div className="flex items-center gap-4">
        <Disc3 size={24} className="text-[#D4AF37]" strokeWidth={2} />
        <div>
          <span className="font-display font-bold text-lg tracking-tight text-text-primary">CinePulse</span>
          <span className="section-label ml-2 text-[10px]">Alabaster</span>
        </div>
      </div>

      <nav className="hidden md:flex items-center gap-10 text-sm font-display font-medium text-text-muted">
        <a href="#" className="text-text-primary">Gallery</a>
        <a href="#" className="hover:text-text-primary transition-colors">Lineage</a>
        <a href="#" className="hover:text-text-primary transition-colors">Archive</a>
      </nav>

      <div className="flex items-center gap-6">
        <Search size={20} className="text-text-primary cursor-pointer" />
        <div className="w-10 h-10 rounded-full border border-border overflow-hidden bg-white shadow-sm cursor-pointer p-1">
          {avatarUrl
            ? <img src={avatarUrl} alt="profile" className="w-full h-full rounded-full bg-gray-100" />
            : <User size={18} className="text-text-muted m-auto mt-2" />
          }
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const headRef = useRef(null);

  useGSAP(() => {
    if (!headRef.current) return;
    const lines = headRef.current.querySelectorAll('.hero-line');
    gsap.from(lines, {
      y: 40,
      opacity: 0,
      duration: 1,
      stagger: 0.15,
      ease: 'power3.out',
      delay: 0.2,
    });
  }, { scope: headRef });

  return (
    <div ref={headRef} className="px-12 pt-20 pb-16 max-w-5xl">
      <p className="section-label hero-line mb-6">Personal Curation Engine</p>
      <h1 className="font-display font-bold hero-line tracking-tight text-text-primary mb-6"
        style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', lineHeight: 1.05 }}>
        Cinema, <br/>
        <span className="text-gold-gradient">Crystallized.</span>
      </h1>
      <p className="text-text-muted mt-2 hero-line max-w-lg text-lg leading-relaxed font-sans">
        Free from the noise of public ratings. Your gallery is shaped dynamically by the directors you trust, the actors you resonate with, and the atmosphere you crave.
      </p>
    </div>
  );
}

export default function DiscoveryPage({ profile }) {
  return (
    <div className="min-h-screen bg-background">
      <Header profile={profile} />
      <Hero />
      <HorizontalGallery sections={LOGO_SECTIONS} />
    </div>
  );
}
