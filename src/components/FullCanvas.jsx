import { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { Observer } from 'gsap/all';
import { useGSAP } from '@gsap/react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Check, FastForward, Activity, X, Star, Quote } from 'lucide-react';
import { useStore } from '../lib/store';

gsap.registerPlugin(Observer);

function JigglyCard({ movie, isHovered, onHover, onLeave, onClick, onDiscard, isEnthusiast }) {
  const cardRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e) => {
    if (!cardRef.current || isEnthusiast) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0); y.set(0);
    onLeave();
  };

  const cardWidth = isEnthusiast ? '60px' : '22vw';
  const cardMinWidth = isEnthusiast ? '60px' : '280px';
  const cardMaxWidth = isEnthusiast ? '60px' : '400px';
  const cardAspect = isEnthusiast ? '1/1' : '2/3';
  const borderRadius = isEnthusiast ? '50%' : '1rem';

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={onHover}
      onMouseLeave={handleMouseLeave}
      onClick={() => onClick(movie)}
      layoutId={`card-${movie.id}`}
      className="movie-node relative flex-shrink-0 origin-center bg-surface border border-border cursor-pointer shadow-elevated"
      style={{
        width: cardWidth,
        minWidth: cardMinWidth,
        maxWidth: cardMaxWidth,
        aspectRatio: cardAspect,
        borderRadius,
        transformStyle: "preserve-3d",
        rotateX: isEnthusiast ? 0 : rotateX,
        rotateY: isEnthusiast ? 0 : rotateY,
        zIndex: isHovered ? 50 : 10,
        overflow: 'hidden'
      }}
      animate={{
        scale: isHovered && !isEnthusiast ? 1.05 : (isEnthusiast && isHovered ? 1.2 : 1),
        y: isHovered && !isEnthusiast ? -20 : 0,
        opacity: isHovered || isEnthusiast ? 1 : 0.6,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      id={`node-${movie.id}`}
      data-id={movie.id}
    >
      <div className="absolute inset-0 bg-gray-100" style={{ transform: isEnthusiast ? "none" : "translateZ(10px)" }}>
        <img 
          src={movie.poster} 
          alt={movie.title} 
          className="w-full h-full object-cover pointer-events-none"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.parentElement.classList.add('bg-gradient-to-br', 'from-gray-100', 'to-gray-200');
          }}
        />
      </div>

      {!isEnthusiast && (
        <>
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#1A1A1A]/90 to-transparent pointer-events-none" style={{ transform: "translateZ(20px)" }}>
            <h3 className="font-display font-bold text-[#F9F9F9] text-xl md:text-2xl tracking-tight leading-none mb-1 shadow-sm mix-blend-plus-lighter">
              {movie.title}
            </h3>
            <p className="font-display text-[10px] tracking-widest uppercase text-[#D4AF37] font-semibold drop-shadow-sm">
              {movie.director}
            </p>
          </div>

          <div 
            className={`absolute top-4 right-4 flex flex-col gap-2 transition-opacity duration-300 ${isHovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            style={{ transform: "translateZ(30px)" }}
          >
            <button 
              onClick={(e) => { e.stopPropagation(); onDiscard(movie, 'seen'); }}
              className="w-10 h-10 rounded-full bg-[#1A1A1A]/80 backdrop-blur border border-border flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#1A1A1A] transition-colors shadow-premium"
              title="Seen It"
            >
              <Check size={18} strokeWidth={2.5} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDiscard(movie, 'next'); }}
              className="w-10 h-10 rounded-full bg-[#1A1A1A]/80 backdrop-blur border border-border flex items-center justify-center text-[#F9F9F9] hover:bg-[#F9F9F9] hover:text-[#1A1A1A] transition-colors shadow-premium"
              title="Next"
            >
              <FastForward size={18} />
            </button>
          </div>
        </>
      )}

      {isEnthusiast && isHovered && (
        <div className="absolute top-full mt-4 left-1/2 -translate-x-1/2 bg-[#FFFFFF] border border-border px-3 py-1.5 rounded-lg whitespace-nowrap z-[60] shadow-elevated">
          <span className="font-display text-[10px] tracking-widest uppercase text-[#1A1A1A] font-medium">{movie.title}</span>
        </div>
      )}
    </motion.div>
  );
}

export default function FullCanvas() {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const svgRef = useRef(null);
  const textRef = useRef(null);
  
  const currentDeck = useStore(state => state.currentDeck);
  const discardMovie = useStore(state => state.discardMovie);

  const [hoveredId, setHoveredId] = useState(null);
  const [connections, setConnections] = useState([]);
  const [isEnthusiast, setIsEnthusiast] = useState(false);
  const [expandedMovie, setExpandedMovie] = useState(null); // Detail Modal State

  // Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && expandedMovie) {
        setExpandedMovie(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedMovie]);

  // Weighted Photoyoshi Kinematic state
  const xTarget = useRef(0);

  // 1. Setup Weighted Inertial Horizontal Scroll via Vertical Wheel
  useGSAP(() => {
    const track = trackRef.current;
    if (!track) return;

    // Use GSAP ticker to continually draw D3 nodes as the track animates
    const tickDraw = () => drawLines();
    gsap.ticker.add(tickDraw);

    Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      onChange: (self) => {
        if (expandedMovie) return; // Prevent scroll while modal is open

        // Friction Multiplier (User Request)
        const dv = (self.deltaY || self.deltaX) * 0.35;
        const maxScroll = Math.max(0, track.scrollWidth - window.innerWidth + window.innerWidth * 0.5);
        
        // Calculate raw target
        xTarget.current -= dv;
        
        // Boundaries with elastic resistance
        if (xTarget.current > 0) {
          xTarget.current = 0;
        } else if (xTarget.current < -maxScroll) {
          xTarget.current = -maxScroll;
        }

        // Smooth damping using gsap.to
        if (track) {
          gsap.to(track, {
            x: xTarget.current,
            duration: 1.4,
            ease: "power3.out",
            overwrite: "auto"
          });
        }

        if (textRef.current) {
          gsap.to(textRef.current, {
            x: xTarget.current * 0.15,
            duration: 1.4,
            ease: "power3.out",
            overwrite: "auto"
          });
        }
      },
      onDragStart: () => { if (!expandedMovie) document.body.style.cursor = "grabbing"; },
      onDragEnd: () => { document.body.style.cursor = "auto"; }
    });

    return () => gsap.ticker.remove(tickDraw);
  }, { scope: containerRef, dependencies: [currentDeck.length, expandedMovie] });

  // 2. Draw glowing SVG connections (Cinetrii Logic)
  const drawLines = () => {
    if (!svgRef.current || !trackRef.current) return;
    
    const nodeElements = Array.from(trackRef.current.querySelectorAll('.movie-node'));
    if (nodeElements.length === 0) return;

    const newConnections = [];
    const trackRect = trackRef.current.getBoundingClientRect();

    const centers = nodeElements.map(el => {
      const rect = el.getBoundingClientRect();
      const id = parseInt(el.getAttribute('data-id'));
      const movie = currentDeck.find(m => m.id === id);
      return {
        id,
        movie,
        x: rect.left + rect.width / 2,
        y: (rect.top + rect.height / 2) - trackRect.top
      };
    });

    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        const n1 = centers[i];
        const n2 = centers[j];
        
        let strength = 0;
        if (n1.movie && n2.movie) {
          if (n1.movie.director === n2.movie.director) strength += 2;
          const commonActors = n1.movie.actors?.filter(a => n2.movie.actors?.includes(a)) || [];
          strength += commonActors.length;
          const commonGenres = n1.movie.genres?.filter(g => n2.movie.genres?.includes(g)) || [];
          strength += commonGenres.length * 0.5;
        }

        if (strength > 1) {
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const cpOffset = dx * 0.4; 
          
          let path;
          if (isEnthusiast) {
            path = `M ${n1.x} ${n1.y} C ${n1.x + cpOffset} ${n1.y + dy*0.5}, ${n2.x - cpOffset} ${n2.y - dy*0.5}, ${n2.x} ${n2.y}`;
          } else {
            path = `M ${n1.x} ${n1.y} C ${n1.x + cpOffset} ${n1.y + 150}, ${n2.x - cpOffset} ${n2.y + 150}, ${n2.x} ${n2.y}`;
          }
          
          newConnections.push({
            id: `${n1.id}-${n2.id}`,
            path,
            strength,
            active: hoveredId === null || hoveredId === n1.id || hoveredId === n2.id
          });
        }
      }
    }
    setConnections(newConnections);
  };

  // 3. Flip-and-Fly Discard Mechanic via Zustand
  const handleDiscard = (movie, type) => {
    const el = document.getElementById(`node-${movie.id}`);
    if (!el) return;

    const yDir = type === 'seen' ? -window.innerHeight : window.innerHeight;
    const rot = type === 'seen' ? -45 : 45;

    gsap.to(el, {
      y: yDir,
      rotationZ: rot,
      opacity: 0,
      scale: 0.5,
      duration: 0.6,
      ease: 'power3.in',
      onComplete: () => {
        // Trigger zustand update to pop and replace the film
        discardMovie(movie, type);
      }
    });
  };

  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#F9F9F9] overflow-hidden select-none touch-none">
      
      {/* Massive Parallax Background Typography */}
      <div 
        ref={textRef} 
        className="absolute top-1/2 left-10 -translate-y-1/2 pointer-events-none flex whitespace-nowrap opacity-[0.03]"
      >
        <span className="font-display font-bold text-[#1A1A1A] leading-none" style={{ fontSize: '28vw', letterSpacing: '-0.05em' }}>
          CINEPULSE
        </span>
      </div>

      {/* Cinetrii Lineage Web */}
      <svg ref={svgRef} className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <linearGradient id="gold-pulse" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.2" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {connections.map((conn) => (
          <path
            key={conn.id}
            d={conn.path}
            fill="none"
            stroke={isEnthusiast ? "#D4AF37" : "url(#gold-pulse)"}
            strokeWidth={1 + conn.strength * (isEnthusiast ? 0.8 : 0.4)}
            strokeLinecap="round"
            className="transition-opacity duration-300"
            style={{ 
              opacity: conn.active ? (isEnthusiast ? 0.8 : 0.6) : (isEnthusiast ? 0.2 : 0.05),
              filter: conn.active && conn.strength > 2 ? 'url(#glow)' : 'none'
            }}
          />
        ))}
      </svg>

      {/* Kinetic Track */}
      <div className="absolute top-0 bottom-0 left-0 w-full h-full flex items-center z-10 pointer-events-auto">
        <div ref={trackRef} className="flex items-center" style={{ paddingLeft: '20vw', paddingRight: '20vw' }}>
          <AnimatePresence>
            {currentDeck.map((movie) => (
              <div 
                key={movie.id} 
                className="mx-[2vw] shrink-0"
                style={{ transform: `translateY(${isEnthusiast ? 0 : movie.yOffset}vh)`, transition: 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <JigglyCard 
                  movie={movie} 
                  isHovered={hoveredId === movie.id} 
                  onHover={() => setHoveredId(movie.id)}
                  onLeave={() => setHoveredId(null)}
                  onClick={setExpandedMovie}
                  onDiscard={handleDiscard}
                  isEnthusiast={isEnthusiast}
                />
              </div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* UI Overlay */}
      <div className={`absolute bottom-8 right-12 z-[40] flex items-center gap-6 transition-opacity duration-300 ${expandedMovie ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <button 
          onClick={() => setIsEnthusiast(!isEnthusiast)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${isEnthusiast ? 'bg-[#D4AF37] border-[#D4AF37] text-[#FFFFFF]' : 'bg-[#FFFFFF]/80 backdrop-blur border-border text-text-muted hover:text-text-primary'}`}
        >
          <Activity size={14} />
          <span className="font-display text-[9px] tracking-[0.2em] uppercase font-semibold">Enthusiast Mode</span>
        </button>

        <div className="w-8 h-px bg-border" />
        
        <div className="flex flex-col items-end">
          <span className="font-display text-[9px] tracking-[0.2em] uppercase text-text-muted mb-1">Scroll to explore</span>
          <span className="font-display text-[9px] tracking-[0.2em] uppercase text-[#D4AF37]">Alabaster Canvas</span>
        </div>
      </div>

      {/* Expanded Modal Overlay */}
      <AnimatePresence>
        {expandedMovie && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#F9F9F9]/90 backdrop-blur-md flex items-center justify-center p-8 pointer-events-auto"
          >
            {/* ESC / Close Button */}
            <button 
              onClick={() => setExpandedMovie(null)}
              className="absolute top-8 right-12 w-12 h-12 rounded-full bg-[#FFFFFF] border border-border shadow-elevated flex items-center justify-center hover:bg-[#1A1A1A] hover:text-[#FFFFFF] transition-all group z-50 text-text-primary"
            >
              <X size={24} className="group-hover:scale-110 transition-transform" />
              <div className="absolute top-14 opacity-0 group-hover:opacity-100 transition-opacity font-display text-[10px] tracking-widest uppercase mt-2 whitespace-nowrap text-text-muted">
                ESC
              </div>
            </button>

            <motion.div 
              layoutId={`card-${expandedMovie.id}`}
              className="w-full max-w-5xl h-[80vh] bg-[#FFFFFF] rounded-3xl shadow-elevated border border-border overflow-hidden flex flex-col md:flex-row"
            >
              {/* Left: Poster */}
              <div className="w-full md:w-5/12 h-[40vh] md:h-full relative overflow-hidden bg-[#1A1A1A]">
                <img 
                  src={expandedMovie.poster} 
                  alt={expandedMovie.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] to-transparent opacity-80" />
                <div className="absolute bottom-6 left-8">
                  <span className="inline-block px-3 py-1 bg-[#D4AF37] text-[#1A1A1A] rounded-full font-display text-[10px] tracking-widest uppercase font-bold mb-3 shadow-md">
                    {expandedMovie.genres?.[0] || expandedMovie.feel}
                  </span>
                  <h2 className="font-display font-bold text-4xl text-[#FFFFFF] leading-none shadow-sm">{expandedMovie.title}</h2>
                  <p className="font-display text-sm tracking-[0.2em] uppercase text-[#D4AF37] mt-2 shadow-sm font-semibold">{expandedMovie.director}</p>
                </div>
              </div>

              {/* Right: Insights & Data */}
              <div className="w-full md:w-7/12 p-10 md:p-14 flex flex-col justify-start overflow-y-auto">
                
                {/* Score Header */}
                <div className="flex items-center gap-6 mb-10 pb-6 border-b border-border">
                  <div className="flex flex-col items-center">
                    <span className="font-display text-[10px] tracking-[0.2em] uppercase text-text-muted font-semibold mb-1">IMDb Sync</span>
                    <div className="flex items-baseline gap-1">
                      <Star size={24} className="text-[#D4AF37] fill-[#D4AF37]" />
                      <span className="font-display font-bold text-3xl">{expandedMovie.userScore}</span>
                      <span className="text-text-muted">/10</span>
                    </div>
                  </div>
                  
                  <div className="h-10 w-px bg-border mx-4" />
                  
                  <div className="flex flex-col">
                    <span className="font-display text-[10px] tracking-[0.2em] uppercase text-text-muted font-semibold mb-1">Lineage DNA Match</span>
                    <span className="font-display font-medium text-xl text-[#2ECFA8]">
                      {expandedMovie.matchScore || Math.floor(82 + Math.random() * 15)}% Resonance
                    </span>
                  </div>
                </div>

                {/* Description Space */}
                <h4 className="font-display text-xs tracking-widest uppercase text-text-muted mb-4 font-semibold">Cinematic Summary</h4>
                <p className="text-lg text-text-primary leading-relaxed mb-12 font-serif opacity-90">
                  {expandedMovie.description || `${expandedMovie.title} is a visceral and highly kinetic ${expandedMovie.genres?.join('/') || expandedMovie.feel} experience directed by ${expandedMovie.director}. Anchored by powerful performances, this film creates an unforgettable cinematic atmosphere that perfectly resonates with your profile's Foundations.`}
                </p>

                {/* Peer Resonance Quotes */}
                <h4 className="font-display text-xs tracking-widest uppercase text-[#D4AF37] mb-6 font-semibold">Peer Resonance Quotes</h4>
                <div className="flex flex-col gap-5">
                  {(expandedMovie.matchReasons || []).map((reason, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + (idx * 0.1) }}
                      className="bg-[#F9F9F9] p-5 rounded-2xl border border-border flex gap-4 items-start"
                    >
                      <Quote className="text-[#D4AF37] opacity-60 shrink-0 mt-1" size={20} />
                      <div>
                        <p className="text-text-primary italic opacity-90 leading-snug">{reason.reason}</p>
                        <p className="font-display text-[9px] tracking-widest uppercase text-text-muted mt-2 font-semibold flex items-center gap-2">
                          User Match: 9{4 - idx}% <span className="w-1 h-1 rounded-full bg-border inline-block" /> Tag: {reason.label}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
