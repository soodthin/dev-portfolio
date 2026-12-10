'use client';

import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import { MagneticButton } from '@/components/motion/MagneticButton';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface HeroBioMobileProps {
  bioOpen: boolean;
  setBioOpen: React.Dispatch<React.SetStateAction<boolean>>;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onScrollToWork: () => void;
}

export function HeroBioMobile({
  bioOpen,
  setBioOpen,
  copiedEmail,
  onCopyEmail,
  onScrollToWork,
}: HeroBioMobileProps) {
  const { data, t, lang } = usePortfolio();
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div className="md:hidden">
      <AnimatePresence mode="wait" initial={false}>
        {!bioOpen || data.profile.aboutParagraphs.length === 0 ? (
          <motion.div
            key="hero-bio-front"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
            className="flex flex-col justify-between"
          >
            <p className="text-sm sm:text-lg text-[var(--text-muted)] leading-[1.6] sm:leading-[1.75] w-full">
              {t.hero.bioLeadPrefix}{' '}
              <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight1}</strong>,{' '}
              <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight2}</strong>
              {lang === 'en' ? ', ' : ' '}
              {t.hero.bioLeadAnd}{' '}
              <strong className="font-semibold text-[var(--text)]">{t.hero.bioLeadHighlight3}</strong>.{' '}
              {t.hero.bioLeadSuffix}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5 no-print">
              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  onClick={onScrollToWork}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 sm:px-6 py-2.5 rounded-md bg-[var(--text)] text-[var(--bg)] hover:opacity-90 text-sm font-semibold transition-opacity duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <span>{t.hero.viewWork}</span>
                  <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                </button>
              </MagneticButton>

              {data.profile.aboutParagraphs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBioOpen(true)}
                  aria-controls="hero-bio-panel-mobile"
                  aria-expanded={bioOpen}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <span>{t.hero.readStoryLabel}</span>
                  <span aria-hidden="true" className="font-mono">+</span>
                </button>
              )}

              <button
                type="button"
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
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="hero-bio-back"
            id="hero-bio-panel-mobile"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
            className="flex flex-col justify-between"
          >
            <div className="grid grid-cols-1 gap-4 w-full">
              {data.profile.aboutParagraphs.map((para, idx) => (
                <p key={idx} className="text-sm text-[var(--text-muted)] leading-[1.7]">
                  {para}
                </p>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between pt-0.5 no-print">
              <button
                type="button"
                onClick={() => setBioOpen(false)}
                aria-controls="hero-bio-panel-mobile"
                aria-expanded={bioOpen}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <span>{t.hero.readStoryLabel}</span>
                <span aria-hidden="true" className="font-mono">−</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
