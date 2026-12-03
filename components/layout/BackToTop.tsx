'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { usePortfolio } from '@/components/providers/PortfolioProvider';

const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function BackToTop() {
  const { scrollTo } = useSmoothScroll();
  const { lang } = usePortfolio();
  const [visible, setVisible] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(y > 400);
      setPct(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    scrollTo('#summary', { offset: 0 });
  };

  const label = lang === 'vi' ? 'ĐẦU TRANG' : 'TOP';
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - pct / 100);

  return (
    <AnimatePresence>
      {visible && (
        <React.Fragment key="back-to-top">
          {/* Desktop (>=1024px): Preserved vertical indicator */}
          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block fixed bottom-8 right-5 sm:right-6 z-40 no-print"
          >
            <button
              type="button"
              onClick={handleClick}
              aria-label={label}
              className="group inline-flex flex-col items-center gap-2 p-2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <ArrowUp
                size={13}
                strokeWidth={2.2}
                className="transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:text-[var(--accent)]"
              />
              {/* Sợi tóc đo tiến độ co rút nhẹ về phía mũi tên khi hover */}
              <span className="relative w-[1.5px] h-14 group-hover:h-9 bg-[var(--hairline-strong)] overflow-hidden transition-[height] duration-200 ease-out">
                <span
                  className="absolute top-0 left-0 w-full bg-[var(--accent)] transition-[height] duration-150 ease-out"
                  style={{ height: `${pct}%` }}
                />
              </span>
              <span
                className="font-mono text-[10px] tracking-[0.18em] uppercase select-none"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                {label}
              </span>
            </button>
          </motion.div>

          {/* Mobile & Tablet (<1024px): 44x44px circular button with SVG progress ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-40 no-print"
          >
            <button
              type="button"
              onClick={handleClick}
              aria-label={label}
              className="relative w-11 h-11 rounded-full inline-flex items-center justify-center bg-[var(--surface-1)]/90 backdrop-blur-md border border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)] hover:text-[var(--accent)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <svg
                viewBox="0 0 44 44"
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--hairline)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-150 ease-out"
                />
              </svg>
              <ArrowUp size={16} strokeWidth={2} className="relative z-10" aria-hidden="true" />
            </button>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
