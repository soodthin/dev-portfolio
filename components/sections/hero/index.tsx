'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { getAssetPath } from '@/lib/asset';
import { useIsMdUp, usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import { HeroBackdrop } from './HeroBackdrop';
import { HeroBioDesktop } from './HeroBio.desktop';
import { HeroBioMobile } from './HeroBio.mobile';
import { HeroMetrics } from './HeroMetrics';

// Mask hòa tan mượt phần thân dưới của chân dung tách nền vào nền hố đen
const CUTOUT_BOTTOM_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to top, transparent 4%, rgba(0, 0, 0, 0.5) 18%, #000 38%)',
  maskImage:
    'linear-gradient(to top, transparent 4%, rgba(0, 0, 0, 0.5) 18%, #000 38%)',
};

function FramelessOrbitEclipseAvatar({
  avatarSrc,
  name,
}: {
  avatarSrc?: string;
  name: string;
}) {
  return (
    <div className="relative z-10 w-[188px] h-[188px] sm:w-[285px] sm:h-[285px] md:w-[315px] md:h-[315px] lg:w-[335px] lg:h-[335px] rounded-full cursor-default select-none p-1.5 border border-white/20 bg-white/[0.025] shadow-[0_0_55px_-12px_rgba(45,212,191,0.32),0_16px_40px_-14px_rgba(0,0,0,0.65)]">
      <div className="relative w-full h-full rounded-full overflow-hidden ring-1 ring-inset ring-white/10 bg-transparent">
        <div
          style={CUTOUT_BOTTOM_MASK_STYLE}
          className="relative w-full h-full pointer-events-none brightness-[0.95] contrast-[1.06] saturate-[0.94] drop-shadow-[0_0_24px_rgba(56,189,248,0.22)]"
        >
          <Image
            src={getAssetPath(avatarSrc || '/images/avatar-cutout.webp')}
            alt={name}
            fill
            sizes="(max-width: 639px) 200px, (max-width: 1024px) 320px, 340px"
            priority
            unoptimized
            className="w-full h-full object-cover object-[50%_78%] scale-[1.28] origin-[50%_62%]"
          />
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const { data, t, showToast } = usePortfolio();
  const { scrollTo } = useSmoothScroll();
  const isMdUp = useIsMdUp();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [bioOpen, setBioOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const contentOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.5]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  const handleCopyEmail = useCallback(async () => {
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
        `${t.hero.copyEmailToastPrefix} ${data.profile.email} ${t.hero.copyEmailToastSuffix}`
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard access unavailable
    }
  }, [data.profile.email, showToast, t.hero.copyEmailToastPrefix, t.hero.copyEmailToastSuffix]);

  const handleScrollToWork = useCallback(() => {
    scrollTo('#experience', { offset: -64 });
  }, [scrollTo]);

  return (
    <section
      id="summary"
      ref={sectionRef}
      className="relative bg-[var(--bg)] min-h-[calc(100svh-4rem)] flex flex-col justify-between pt-[calc(3.5rem+env(safe-area-inset-top))] sm:pt-[calc(5rem+env(safe-area-inset-top))] pb-8 md:pb-10 border-b border-[var(--hairline)] overflow-hidden"
    >
      <HeroBackdrop />

      <motion.div
        style={
          prefersReducedMotion || !isMdUp
            ? undefined
            : { scale: contentScale, opacity: contentOpacity, y: contentY }
        }
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:will-change-transform w-full"
      >
        <div className="flex flex-col items-center pt-1 pb-2.5 sm:pb-4">
          <FramelessOrbitEclipseAvatar
            avatarSrc={getAssetPath(data.profile.avatarUrl)}
            name={data.profile.name}
          />

          <h1
            style={{
              textShadow: '0 4px 24px rgba(0, 0, 0, 0.72), 0 1px 3px rgba(0, 0, 0, 0.85)',
            }}
            className="relative z-30 -mt-[38px] sm:-mt-[64px] md:-mt-[76px] lg:-mt-[84px] text-center font-serif font-bold text-[36px] sm:text-[60px] md:text-[76px] lg:text-[82px] leading-[0.98] tracking-[-0.03em] px-2 text-[var(--text)] select-none"
          >
            {data.profile.name}
          </h1>

          <div className="w-full h-px mt-2 sm:mt-3 bg-white/20" role="separator" />

          <p
            style={{
              textShadow: '0 2px 14px rgba(0, 0, 0, 0.92), 0 1px 3px rgba(0, 0, 0, 0.95)',
            }}
            className="mt-2 sm:mt-2.5 text-center text-base sm:text-xl font-medium tracking-[-0.01em] text-[var(--text)]/90"
          >
            {t.hero.roleHeadline}
          </p>
        </div>

        <div className="py-3.5 sm:py-8 md:py-8 border-t border-white/23 w-full">
          <HeroBioDesktop
            bioOpen={bioOpen}
            setBioOpen={setBioOpen}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
            onScrollToWork={handleScrollToWork}
          />
          <HeroBioMobile
            bioOpen={bioOpen}
            setBioOpen={setBioOpen}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
            onScrollToWork={handleScrollToWork}
          />
        </div>

        <HeroMetrics />
      </motion.div>
    </section>
  );
}
