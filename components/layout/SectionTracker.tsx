'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

const SECTIONS = [
  { id: 'summary', number: '01', labelEn: 'Summary', labelVi: 'Tổng quan' },
  { id: 'experience', number: '02', labelEn: 'Experience', labelVi: 'Kinh nghiệm' },
  { id: 'works', number: '03', labelEn: 'Selected Works', labelVi: 'Dự án' },
  { id: 'skills', number: '04', labelEn: 'Capabilities', labelVi: 'Năng lực' },
  { id: 'education', number: '05', labelEn: 'Education', labelVi: 'Học vấn' },
  { id: 'contact', number: '06', labelEn: 'Contact', labelVi: 'Liên hệ' },
];

const SCROLL_IDLE_HIDE_MS = 800;

export function SectionTracker() {
  const { activeSection, lang } = usePortfolio();
  const { scrollTo } = useSmoothScroll();
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  const scheduleDim = (delayMs: number) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setIsScrolling(false);
    }, delayMs);
  };

  useEffect(() => {
    const onScroll = () => {
      setIsScrolling(true);
      scheduleDim(SCROLL_IDLE_HIDE_MS);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  const isActiveVisible = isScrolling || isHovered;

  return (
    /* Restricted to 2xl (1536px+) so it never overlaps the max-w-7xl content grid at 1280px–1440px */
    <motion.aside
      aria-label="Section Tracker"
      initial={{ opacity: 0.28 }}
      animate={{ opacity: isActiveVisible ? 1 : 0.28 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{ y: '-50%' }}
      onMouseEnter={() => {
        setIsHovered(true);
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
        }
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        scheduleDim(400);
      }}
      className="hidden 2xl:flex fixed right-6 top-1/2 z-30 flex-col gap-2 py-2.5 px-1.5 rounded-full bg-[var(--surface-1)] border border-[var(--hairline)] shadow-[var(--surface-shadow)] select-none no-print"
    >
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const label = lang === 'vi' ? sec.labelVi : sec.labelEn;

            return (
              <button
                key={sec.id}
                onClick={() => scrollTo(`#${sec.id}`, { offset: -64 })}
                className="group relative flex items-center justify-center cursor-pointer"
                aria-label={`Jump to ${label}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span
                  className={`absolute right-full mr-3 px-2.5 py-1 rounded-full bg-[var(--surface-1)] border border-[var(--hairline)] text-[11px] font-medium whitespace-nowrap pointer-events-none transition-all duration-200 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 ${
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span className="font-mono tabular-nums mr-1.5">{sec.number}</span>· {label}
                </span>

                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[10px] tabular-nums font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-deep)] text-[var(--accent-cta-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {sec.number}
                </span>
              </button>
            );
          })}
        </motion.aside>
  );
}
