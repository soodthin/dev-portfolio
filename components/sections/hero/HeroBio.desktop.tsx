'use client';

import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import { MagneticButton } from '@/components/motion/MagneticButton';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface HeroBioDesktopProps {
  bioOpen: boolean;
  setBioOpen: React.Dispatch<React.SetStateAction<boolean>>;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onScrollToWork: () => void;
}

export function HeroBioDesktop({
  bioOpen,
  setBioOpen,
  copiedEmail,
  onCopyEmail,
  onScrollToWork,
}: HeroBioDesktopProps) {
  const { data, t, lang } = usePortfolio();
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div className="hidden md:block" style={{ perspective: 1400 }}>
      <motion.div
        animate={{ rotateX: bioOpen ? 180 : 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.65,
          ease: EASE_OUT,
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="grid w-full"
      >
        {/* Front Face: Editorial Statement & Actions */}
        <div
          aria-hidden={bioOpen}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`col-start-1 row-start-1 flex flex-col justify-between ${
            bioOpen ? 'pointer-events-none select-none' : ''
          }`}
        >
          <p className="text-base sm:text-lg lg:text-[19px] text-[var(--text-muted)] leading-[1.75] w-full">
            {t.hero.bioLeadPrefix}{' '}
            <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight1}</strong>,{' '}
            <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight2}</strong>
            {lang === 'en' ? ', ' : ' '}
            {t.hero.bioLeadAnd}{' '}
            <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight3}</strong>.{' '}
            {t.hero.bioLeadSuffix}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 pt-0.5 no-print">
            {data.profile.aboutParagraphs.length > 0 && (
              <button
                type="button"
                tabIndex={bioOpen ? -1 : 0}
                onClick={() => setBioOpen(true)}
                aria-controls="hero-bio-panel-desktop"
                aria-expanded={bioOpen}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <span>{t.hero.readStoryLabel}</span>
                <span aria-hidden="true" className="font-mono">+</span>
              </button>
            )}

            <button
              type="button"
              tabIndex={bioOpen ? -1 : 0}
              onClick={onCopyEmail}
              className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[var(--text)] underline decoration-transparent hover:decoration-current underline-offset-4 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              title={t.hero.copyEmailTitle}
            >
              <span>{data.profile.email}</span>
              {copiedEmail && (
                <span className="inline-flex items-center gap-1 text-[var(--accent)] font-mono text-xs">
                  <Check size={13} strokeWidth={2} />
                  <span>({t.contact.emailCopied})</span>
                </span>
              )}
            </button>

            <MagneticButton strength={0.18}>
              <button
                type="button"
                tabIndex={bioOpen ? -1 : 0}
                onClick={onScrollToWork}
                className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-md bg-[var(--text)] text-[var(--bg)] hover:opacity-90 text-sm font-semibold transition-opacity duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <span>{t.hero.viewWork}</span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </MagneticButton>
          </div>
        </div>

        {/* Back Face: Background Story */}
        {data.profile.aboutParagraphs.length > 0 && (
          <div
            id="hero-bio-panel-desktop"
            aria-hidden={!bioOpen}
            style={{
              transform: 'rotateX(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            className={`col-start-1 row-start-1 flex flex-col justify-between ${
              !bioOpen ? 'pointer-events-none select-none' : ''
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8 w-full">
              {data.profile.aboutParagraphs.map((para, idx) => (
                <p key={idx} className="text-sm text-[var(--text-muted)] leading-[1.7]">
                  {para}
                </p>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between pt-0.5 no-print">
              <button
                type="button"
                tabIndex={bioOpen ? 0 : -1}
                onClick={() => setBioOpen(false)}
                aria-controls="hero-bio-panel-desktop"
                aria-expanded={bioOpen}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <span>{t.hero.readStoryLabel}</span>
                <span aria-hidden="true" className="font-mono">−</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
