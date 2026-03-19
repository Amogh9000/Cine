import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Observer } from 'gsap/all';
import { useGSAP } from '@gsap/react';
import TactileCard from './TactileCard';
import { cn } from '../lib/utils';

gsap.registerPlugin(Observer);

function GallerySection({ label, movies, invertAsymmetry }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(() => {
    const track = trackRef.current;
    if (!track) return;

    // We implement a custom inertia drag system using GSAP Observer
    // The user 'flicks' the track, and velocity determines how far it slides before stopping
    
    // Bounds calculation
    const containerWidth = containerRef.current.offsetWidth;
    const trackWidth = track.scrollWidth;
    const maxScroll = Math.max(0, trackWidth - containerWidth + 200); // Allow scrolling past slightly for bounce
    
    let x = 0;
    let velocity = 0;
    
    // Animation specific
    let scrollTween = gsap.to(track, {
      x: 0,
      ease: 'power3.out',
      paused: true,
      overwrite: 'auto'
    });

    const updateScroll = (moveX) => {
      velocity += moveX;
    };

    const renderLoop = () => {
      // Apply friction
      velocity *= 0.92;
      
      // Update position
      x += velocity;
      
      // Boundaries & Elastic Bounce
      if (x > 0) {
        x += -x * 0.1; // Spring back to 0
        velocity *= 0.8;
      } else if (x < -maxScroll) {
        x += (-maxScroll - x) * 0.1; // Spring back to maxScroll
        velocity *= 0.8;
      }
      
      // Only commit to GSAP if velocity is significant to save renders
      if (Math.abs(velocity) > 0.05 || x > 0 || x < -maxScroll) {
        gsap.set(track, { x });
      }
      
      requestAnimationFrame(renderLoop);
    };
    
    requestAnimationFrame(renderLoop);

    // Observer handles pointer and mousewheel inputs unifying them
    Observer.create({
      target: containerRef.current,
      type: "pointer,touch,wheel",
      onChange: (self) => {
        // DeltaX is Horizontal scroll (touchpad/Shift+Wheel), DeltaY is vertical (standard wheel converted to horizontal)
        const dx = self.deltaX || self.deltaY * 1.5;
        // On pointer drag
        if (self.isDragging) {
           updateScroll(self.velocityX * 0.05); // Use velocity from Observer for flick
        } else if (Math.abs(dx) > 0) {
           updateScroll(-dx * 0.5); // Use delta for standard wheel
        }
      },
      onDragStart: () => {
        containerRef.current.style.cursor = "grabbing";
      },
      onDragEnd: (self) => {
        containerRef.current.style.cursor = "grab";
        // Boost final velocity slightly based on flick speed
        updateScroll(self.velocityX * 0.1);
      },
      tolerance: 10,
      preventDefault: true
    });
    
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="py-12 select-none overflow-hidden touch-none" style={{ cursor: 'grab' }}>
      <div className="flex items-center gap-4 mb-4 px-12 md:px-24">
        <span className="font-display font-bold text-lg text-text-primary tracking-tight">{label}</span>
        <div className="flex-1 h-px bg-border max-w-[100px]" />
        <span className="text-[9px] text-text-muted font-display tracking-widest uppercase">Drag to explore</span>
      </div>

      <div ref={trackRef} className="flex gap-12 w-max items-center px-12 md:px-24">
        {movies.map((movie, i) => {
          // Asymmetry logic: Stagger heights slightly up/down
          const yOffset = (i % 2 === 0 ^ invertAsymmetry) ? -30 : 30;
          
          return (
            <div 
              key={`${movie.id}-${i}`} 
              className="transition-transform duration-500 will-change-transform"
              style={{ transform: `translateY(${yOffset}px)` }}
            >
              <TactileCard movie={movie} className="shadow-none border-border" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HorizontalGallery({ sections }) {
  return (
    <div className="py-16 bg-background space-y-8">
      {sections.map((section, i) => (
        <GallerySection
          key={i}
          label={section.label}
          movies={section.movies}
          invertAsymmetry={i % 2 !== 0}
        />
      ))}
    </div>
  );
}
