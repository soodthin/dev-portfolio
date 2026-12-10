'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Copy, Check, FileDown, ArrowUpRight, Mail, Phone } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { siGithub } from 'simple-icons';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SaigonLiveClock } from '@/components/ui/SaigonLiveClock';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import { getAssetPath } from '@/lib/asset';
import { useDeviceCapabilities } from '@/lib/hooks/useCapabilities';
import { useIsMdUp } from '@/lib/hooks/useMediaQuery';
import { Starfield } from './Starfield';

function LinkedInIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.978 0 1.778-.773 1.778-1.729V1.73C24 .774 23.205 0 22.225 0z" />
    </svg>
  );
}

function GitHubIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={siGithub.path} />
    </svg>
  );
}

function getSocialIcon(url: string) {
  const lower = url.toLowerCase();
  if (lower.startsWith('mailto:')) {
    return <Mail size={16} strokeWidth={1.75} className="shrink-0" />;
  }
  if (lower.startsWith('tel:')) {
    return <Phone size={16} strokeWidth={1.75} className="shrink-0" />;
  }
  if (lower.includes('github.com')) {
    return <GitHubIcon size={16} className="shrink-0" />;
  }
  if (lower.includes('linkedin.com')) {
    return <LinkedInIcon size={16} className="shrink-0" />;
  }
  return null;
}

/**
 * ContactSection — Full-Width Deep Starfield Edition
 */
export function ContactSection() {
  const { data, t, showToast } = usePortfolio();
  const { isCoarsePointer, prefersReducedMotion } = useDeviceCapabilities();
  const isMdUp = useIsMdUp();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);

  // Shared refs for the Canvas 2D animation loop (zero React re-renders on mousemove)
  const spawnMeteorRef = useRef<((fromX?: number, fromY?: number) => void) | null>(null);
  const redrawStaticRef = useRef<(() => void) | null>(null);
  const meteorTimersRef = useRef<number[]>([]);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      redrawStaticRef.current?.();
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      meteorTimersRef.current.forEach((id) => window.clearTimeout(id));
      meteorTimersRef.current = [];
    };
  }, []);

  // Scroll-kinetic horizontal glide on localized poster headline
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end end'],
  });
  const kineticGlideX = useTransform(scrollYProgress, [0, 1], [-20, 16]);

  const triggerMeteorBurst = useCallback((clientX: number, clientY: number) => {
    const container = sectionRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    spawnMeteorRef.current?.(relX + 90, Math.max(20, relY - 70));
    const timerId = window.setTimeout(() => {
      spawnMeteorRef.current?.(relX + 160, Math.max(12, relY - 110));
    }, 140);
    meteorTimersRef.current.push(timerId);
  }, []);

  const handleCopyEmail = async (e?: React.MouseEvent) => {
    if (e) {
      triggerMeteorBurst(e.clientX, e.clientY);
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(data.profile.email);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = data.profile.email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedEmail(true);
      showToast(
        `${t.contact.copyEmailToastPrefix} ${data.profile.email} ${t.contact.copyEmailToastSuffix}`
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const posterHeadline = (
    <>
      {t.contact.posterHeadlineLine1} <br className="hidden sm:inline" />
      {t.contact.posterHeadlineLine2}
    </>
  );

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative bg-[var(--bg-alt)] chapter-divider-sheen min-h-[75svh] lg:min-h-[85svh] w-full flex flex-col justify-between pt-20 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pt-28 md:pb-[calc(6rem+env(safe-area-inset-bottom))] border-t border-[var(--hairline)] overflow-x-clip"
    >
      {/* Full-Width Deep Starfield (3-Layer Z-Parallax & Meteors) Canvas Background */}
      <Starfield
        containerRef={sectionRef}
        spawnMeteorRef={spawnMeteorRef}
        redrawStaticRef={redrawStaticRef}
        prefersReducedMotion={prefersReducedMotion}
        isCoarsePointer={isCoarsePointer}
        scrollYProgress={scrollYProgress}
      />

      <ScrollDepthWrapper sectionId="contact" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-between gap-12 md:gap-16">
        {/* Top Bar: Chapter Index & Live Ho Chi Minh City Clock */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--hairline)]">
          <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-widest text-[var(--accent)]">
            <span className="font-mono tabular-nums">06</span>
            <span className="opacity-40">·</span>
            <span>{t.contact.eyebrow}</span>
          </div>

          <div className="no-print">
            <SaigonLiveClock />
          </div>
        </div>

        {/* Center: Scroll-Kinetic Poster Headline & Unified Actions/Channels Row */}
        <div className="space-y-8 my-auto py-8">
          <div className="py-1">
            <motion.h2
              style={prefersReducedMotion || !isMdUp ? undefined : { x: kineticGlideX }}
              className="font-serif font-bold text-4xl sm:text-6xl md:text-7xl lg:text-[5rem] xl:text-[5.5rem] tracking-[0.01em] text-[var(--text)] uppercase select-none will-change-transform leading-[1.06] text-balance max-w-5xl"
            >
              {posterHeadline}
            </motion.h2>
          </div>

          {t.contact.subtitle && (
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl leading-relaxed">
              {t.contact.subtitle}
            </p>
          )}

          {/* Unified Horizontal Action Bar: Copy Email + Download CV | LinkedIn + GitHub + Email + Phone */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-4 sm:pt-6 no-print">
            {/* Primary Action: Copy Email */}
            <MagneticButton strength={0.2} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="w-full inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[44px] rounded-full bg-[var(--accent-deep)] text-[var(--accent-cta-text)] hover:brightness-110 text-sm font-semibold transition-all cursor-pointer shadow-lg shadow-[var(--accent)]/10 min-w-[144px]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copiedEmail ? (
                    <motion.span
                      key="copied"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check size={16} strokeWidth={2.5} />
                      <span>{t.contact.emailCopied}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Copy size={16} strokeWidth={1.75} />
                      <span>{t.contact.copyEmail}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </MagneticButton>

            {/* Secondary Action: Download CV */}
            <MagneticButton strength={0.2} className="w-full sm:w-auto">
              <a
                href={getAssetPath(data.profile.resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                title={t.contact.downloadCvHint}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[44px] rounded-full border border-[var(--hairline)] bg-[var(--surface-1)]/90 hover:border-[var(--hairline-strong)] text-[var(--text)] text-sm font-medium transition-colors cursor-pointer"
              >
                <FileDown size={16} strokeWidth={1.75} className="text-[var(--accent)]" aria-hidden="true" />
                <span>{t.contact.downloadCv}</span>
              </a>
            </MagneticButton>

            {/* Vertical Divider "|" with Generous Spacing */}
            <span
              className="hidden md:inline-block h-7 w-px bg-[var(--hairline-strong)] opacity-60 mx-2 lg:mx-3"
              aria-hidden="true"
            />

            {/* Direct Social Channels (LinkedIn, GitHub, Email, Phone) */}
            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5">
              {data.socials.map((soc) => {
                const isExternal = soc.url.startsWith('http');
                return (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="group inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 px-3.5 sm:px-5 py-3 sm:py-3.5 min-h-[44px] rounded-full border border-[var(--hairline)] bg-[var(--surface-1)]/75 hover:bg-[var(--surface-2)] hover:border-[var(--accent)] text-[var(--text)] text-sm font-medium transition-all duration-200 whitespace-nowrap"
                    title={`${soc.label}: ${soc.handle}`}
                  >
                    <span className="text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:scale-110 transition-all">
                      {getSocialIcon(soc.url)}
                    </span>
                    <span className="font-serif font-semibold text-[13px] sm:text-sm group-hover:text-[var(--accent)] transition-colors">
                      {soc.label}
                    </span>
                    {isExternal && (
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.75}
                        className="text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      />
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollDepthWrapper>
    </section>
  );
}
