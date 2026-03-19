import { useRef, useEffect, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import MovieCard from './MovieCard';

gsap.registerPlugin();

// ─── Infinite Horizontal Loop (GSAP pattern) ───────────────────────────────
// Inspired by the official GSAP horizontalLoop helper
function horizontalLoop(items, config = {}) {
  const tl = gsap.timeline({
    repeat: -1,
    paused: config.paused,
    defaults: { ease: 'none' },
    onReverseComplete() { this.totalTime(this.rawTime() + this.duration() * 100); },
  });

  const length = items.length;
  const startX = items[0].offsetLeft;
  const widths = [];
  const xPercents = [];
  let pixelsPerSecond = (config.speed || 1) * 100;
  const snap = config.snap === false ? v => v : gsap.utils.snap(config.snap || 1);
  let totalWidth;
  let curX;
  let distanceToStart;
  let distanceToLoop;
  let item;
  let i;

  gsap.set(items, {
    xPercent: (i, el) => {
      const w = (widths[i] = parseFloat(gsap.getProperty(el, 'width', 'px')));
      xPercents[i] = snap(
        (parseFloat(gsap.getProperty(el, 'x', 'px')) / w) * 100 +
          parseFloat(gsap.getProperty(el, 'xPercent'))
      );
      return xPercents[i];
    },
  });

  gsap.set(items, { x: 0 });
  totalWidth =
    items[length - 1].offsetLeft +
    (xPercents[length - 1] / 100) * widths[length - 1] -
    startX +
    items[length - 1].offsetWidth *
      gsap.getProperty(items[length - 1], 'scaleX') +
    (config.paddingRight || 0);

  for (i = 0; i < length; i++) {
    item = items[i];
    curX = (xPercents[i] / 100) * widths[i];
    distanceToStart = item.offsetLeft + curX - startX;
    distanceToLoop =
      distanceToStart + widths[i] * gsap.getProperty(item, 'scaleX');
    tl.to(
      item,
      {
        xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
        duration: distanceToLoop / pixelsPerSecond,
      },
      0
    ).fromTo(
      item,
      {
        xPercent: snap(
          ((curX - distanceToLoop + totalWidth) / widths[i]) * 100
        ),
      },
      {
        xPercent: xPercents[i],
        duration:
          (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
        immediateRender: false,
      },
      distanceToLoop / pixelsPerSecond
    );
  }
  return tl;
}

// ─── Parallax Poster Effect ─────────────────────────────────────────────────
function useParallaxPosters(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMove = (e) => {
      const rect = container.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;

      const posters = container.querySelectorAll('.poster-parallax');
      posters.forEach((p, i) => {
        const depth = 0.5 + (i % 3) * 0.3;
        gsap.to(p, {
          x: relX * 20 * depth,
          duration: 0.6,
          ease: 'power1.out',
        });
      });
    };

    const handleLeave = () => {
      const posters = container.querySelectorAll('.poster-parallax');
      gsap.to(posters, { x: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    };

    container.addEventListener('mousemove', handleMove);
    container.addEventListener('mouseleave', handleLeave);
    return () => {
      container.removeEventListener('mousemove', handleMove);
      container.removeEventListener('mouseleave', handleLeave);
    };
  }, [containerRef]);
}

// ─── Single Scroll Section ──────────────────────────────────────────────────
function ScrollSection({ label, movies, speed = 0.8 }) {
  const trackRef = useRef(null);
  const containerRef = useRef(null);
  const loopRef = useRef(null);
  const isDragging = useRef(false);
  const dragStart = useRef(0);
  const dragItemsStart = useRef(0);

  useParallaxPosters(containerRef);

  useGSAP(() => {
    const items = trackRef.current?.children;
    if (!items || items.length < 2) return;

    loopRef.current = horizontalLoop([...items], {
      speed,
      paused: false,
      paddingRight: 20,
    });

    return () => loopRef.current?.kill();
  }, { scope: trackRef });

  // Mouse drag to scrub
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onDown = (e) => {
      isDragging.current = true;
      dragStart.current = e.clientX;
      dragItemsStart.current = loopRef.current?.totalTime() || 0;
      loopRef.current?.pause();
    };

    const onMove = (e) => {
      if (!isDragging.current) return;
      const delta = (dragStart.current - e.clientX) * 0.005;
      loopRef.current?.totalTime(dragItemsStart.current + delta);
    };

    const onUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      loopRef.current?.play();
    };

    track.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      track.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div className="mb-16" ref={containerRef}>
      {/* Section label */}
      <div className="flex items-center gap-4 mb-6 px-8">
        <span className="section-label">{label}</span>
        <div className="flex-1 gold-divider" />
        <span className="text-xs text-muted font-display">drag to explore</span>
      </div>

      {/* Scroll track */}
      <div className="overflow-hidden px-8 cursor-grab active:cursor-grabbing select-none">
        <div ref={trackRef} className="flex gap-5 w-max">
          {/* Duplicate movies for seamless loop */}
          {[...movies, ...movies].map((movie, i) => (
            <div key={`${movie.id}-${i}`} className="poster-parallax">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Export ─────────────────────────────────────────────────────────────
export default function HorizontalScroll({ sections }) {
  return (
    <div className="py-4">
      {sections.map((section, i) => (
        <ScrollSection
          key={i}
          label={section.label}
          movies={section.movies}
          speed={section.speed || 0.7 + i * 0.1}
        />
      ))}
    </div>
  );
}
