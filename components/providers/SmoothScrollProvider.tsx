'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';

interface SmoothScrollContextValue {
  lenis: Lenis | null;
  stopScroll: () => void;
  startScroll: () => void;
  scrollTo: (target: string | HTMLElement, options?: { offset?: number; immediate?: boolean; duration?: number }) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  stopScroll: () => {},
  startScroll: () => {},
  scrollTo: () => {},
});

const SNAP_ANCHORS: { selector: string; offset: number }[] = [
  { selector: '#summary', offset: 0 },
  { selector: '#experience', offset: -24 },
  { selector: '#project-01', offset: -92 },
  { selector: '#project-02', offset: -92 },
  { selector: '#project-03', offset: -215 },
  { selector: '#skills', offset: -44 },
  { selector: '#education', offset: -64 },
  { selector: '#contact', offset: -20 },
];

const JUMP_ALIAS_MAP: Record<string, { selector: string; offset: number }> = {
  '#summary': { selector: '#summary', offset: 0 },
  '#experience': { selector: '#experience', offset: -24 },
  '#works': { selector: '#project-01', offset: -92 },
  '#project-01': { selector: '#project-01', offset: -92 },
  '#project-02': { selector: '#project-02', offset: -92 },
  '#project-03': { selector: '#project-03', offset: -215 },
  '#skills': { selector: '#skills', offset: -44 },
  '#education': { selector: '#education', offset: -64 },
  '#contact': { selector: '#contact', offset: -20 },
};

function getLayoutTop(el: HTMLElement): number {
  let top = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    top += curr.offsetTop;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return top;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const isSnappingRef = useRef<boolean>(false);
  const isProgrammaticRef = useRef<boolean>(false);
  const snapTimerRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Respect OS level prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    // Instant user interrupt: On user interaction, abort any pending snap immediately
    const interruptSnap = () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
      isSnappingRef.current = false;
    };

    const handleUserKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(e.key)) {
        interruptSnap();
      }
    };

    window.addEventListener('wheel', interruptSnap, { passive: true });
    window.addEventListener('touchstart', interruptSnap, { passive: true });
    window.addEventListener('keydown', handleUserKey, { passive: true });

    // Idle Detection & Soft Magnetic Snap listener
    const onScroll = () => {
      if (isProgrammaticRef.current || isSnappingRef.current) return;

      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }

      const isDesktopPointer =
        window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024;
      if (!isDesktopPointer) return;

      snapTimerRef.current = window.setTimeout(() => {
        snapTimerRef.current = null;

        // Verify idle velocity
        if (Math.abs(lenis.velocity) >= 0.08) return;

        // Abort if modal is open (body overflow hidden)
        if (typeof document !== 'undefined' && document.body.style.overflow === 'hidden') return;

        // Abort if already settled at the very bottom of the page
        const scrollY = window.scrollY;
        const windowH = window.innerHeight;
        const docH = document.documentElement.scrollHeight;
        const maxScroll = Math.max(0, docH - windowH);
        if (scrollY >= maxScroll - 4) return;

        // Find closest anchor within directional capture zone:
        // - Approaching anchor from above: 4 < diff <= 80px (gently pulls into frame)
        // - Micro-overshoot: -24 <= diff < -4px (tiny soft settling)
        // - Never snap backwards when user scrolled into the section (diff < -24), which prevents clipping lower content
        let closestTargetY: number | null = null;
        let minDiff = Infinity;

        for (const anchor of SNAP_ANCHORS) {
          const el = document.querySelector<HTMLElement>(anchor.selector);
          if (!el) continue;
          const rawTargetY = getLayoutTop(el) + anchor.offset;
          const targetY = Math.max(0, Math.min(rawTargetY, maxScroll));
          const diff = targetY - scrollY;
          const absDiff = Math.abs(diff);

          // Asymmetric capture zone: allows forward settling, but prevents pulling backwards into tall cards
          const isApproaching = diff > 4 && diff <= 80;
          const isMicroOvershoot = diff >= -24 && diff < -4;

          if ((isApproaching || isMicroOvershoot) && absDiff < minDiff) {
            minDiff = absDiff;
            closestTargetY = targetY;
          }
        }

        if (closestTargetY !== null) {
          isSnappingRef.current = true;
          lenis.scrollTo(closestTargetY, {
            duration: 0.55,
            easing: (t: number) => 1 - Math.pow(1 - t, 3),
            onComplete: () => {
              isSnappingRef.current = false;
            },
          });

          // Fallback guard to ensure snapping flag releases
          window.setTimeout(() => {
            isSnappingRef.current = false;
          }, 700);
        }
      }, 180);
    };

    lenis.on('scroll', onScroll);

    return () => {
      lenis.off('scroll', onScroll);
      window.removeEventListener('wheel', interruptSnap);
      window.removeEventListener('touchstart', interruptSnap);
      window.removeEventListener('keydown', handleUserKey);
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
      if (programmaticTimerRef.current !== null) window.clearTimeout(programmaticTimerRef.current);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, []);

  const stopScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const startScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (target: string | HTMLElement, options?: { offset?: number; immediate?: boolean; duration?: number }) => {
      isProgrammaticRef.current = true;
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
      isSnappingRef.current = false;

      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      const cooldownMs = (options?.duration ? options.duration * 1000 : 1200) + 150;
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticRef.current = false;
      }, cooldownMs);

      if (lenisRef.current) {
        const resolved = typeof target === 'string' ? JUMP_ALIAS_MAP[target] : undefined;
        const finalTarget = resolved ? resolved.selector : target;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

        if (typeof finalTarget === 'string' && resolved) {
          const el = document.querySelector<HTMLElement>(finalTarget);
          if (el) {
            const targetY = Math.max(0, Math.min(getLayoutTop(el) + resolved.offset, maxScroll));
            lenisRef.current.scrollTo(targetY, {
              duration: options?.duration,
              immediate: options?.immediate,
            });
            return;
          }
        }

        lenisRef.current.scrollTo(finalTarget, options);
      } else {
        if (typeof target === 'string') {
          const el = document.querySelector(target);
          el?.scrollIntoView({ behavior: 'smooth' });
        } else if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    },
    []
  );

  return (
    <SmoothScrollContext.Provider
      value={{
        lenis: lenisInstance,
        stopScroll,
        startScroll,
        scrollTo,
      }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}
