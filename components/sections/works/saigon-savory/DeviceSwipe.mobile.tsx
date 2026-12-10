'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Smartphone, Tablet, ZoomIn } from 'lucide-react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { ResponsiveImg } from '@/components/ui/ResponsiveImg';
import { usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import type { ProjectImage } from '@/types/portfolio';

interface DeviceSwipeMobileProps {
  images: ProjectImage[];
  projectTitle: string;
  onOpenLightbox: (images: ProjectImage[], index: number, title: string) => void;
}

export function DeviceSwipeMobile({
  images,
  projectTitle,
  onOpenLightbox,
}: DeviceSwipeMobileProps) {
  const { t } = usePortfolio();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetIndexRef = useRef<number | null>(null);
  const targetResetTimerRef = useRef<number | null>(null);

  const tabletImage = images[0];
  const phoneImage = images[1];
  const slideCount = (tabletImage ? 1 : 0) + (phoneImage ? 1 : 0);

  useEffect(() => {
    const root = trackRef.current;
    if (!root || slideCount === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx: number | null = null;
        let bestRatio = 0;

        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.6) continue;
          const idxAttr = (entry.target as HTMLElement).dataset.slideIndex;
          const idx = idxAttr !== undefined ? Number(idxAttr) : NaN;
          if (Number.isNaN(idx)) continue;
          if (entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIdx = idx;
          }
        }

        if (bestIdx === null) return;

        if (targetIndexRef.current !== null) {
          if (bestIdx === targetIndexRef.current) {
            targetIndexRef.current = null;
            if (targetResetTimerRef.current !== null) {
              window.clearTimeout(targetResetTimerRef.current);
              targetResetTimerRef.current = null;
            }
          } else {
            return;
          }
        }

        setActiveSlide(bestIdx);
      },
      { root, threshold: 0.6 }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      if (targetResetTimerRef.current !== null) {
        window.clearTimeout(targetResetTimerRef.current);
        targetResetTimerRef.current = null;
      }
    };
  }, [slideCount]);

  if (slideCount === 0) return null;

  const scrollToSlide = (nextIdx: number) => {
    targetIndexRef.current = nextIdx;
    if (targetResetTimerRef.current !== null) {
      window.clearTimeout(targetResetTimerRef.current);
    }
    targetResetTimerRef.current = window.setTimeout(() => {
      targetIndexRef.current = null;
      targetResetTimerRef.current = null;
    }, 600);

    setActiveSlide(nextIdx);
    slideRefs.current[nextIdx]?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      className="sm:hidden space-y-3 select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label={projectTitle}
    >
      {/* Centered Circular Icon-Only 2-Device Selector Bar (Tablet + Phone) */}
      <div className="flex items-center justify-center gap-2 py-0.5">
        {tabletImage && (
          <button
            type="button"
            onClick={() => scrollToSlide(0)}
            aria-label={t.works.tabletSelectorLabel}
            title={t.works.tabletSelectorLabel}
            aria-pressed={activeSlide === 0}
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 rounded-full transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              activeSlide === 0
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
            }`}
          >
            <Tablet
              size={16}
              aria-hidden="true"
              className={activeSlide === 0 ? 'text-white' : 'text-[var(--accent)]'}
            />
          </button>
        )}

        {phoneImage && (
          <button
            type="button"
            onClick={() => scrollToSlide(1)}
            aria-label={t.works.phoneSelectorLabel}
            title={t.works.phoneSelectorLabel}
            aria-pressed={activeSlide === 1}
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 rounded-full transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              activeSlide === 1
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
            }`}
          >
            <Smartphone
              size={16}
              aria-hidden="true"
              className={activeSlide === 1 ? 'text-white' : 'text-[var(--accent)]'}
            />
          </button>
        )}
      </div>

      {/* Native CSS Snap-Scroll 2-Slide Track */}
      <div
        ref={trackRef}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
      >
        {tabletImage && (
          <div
            ref={(el) => {
              slideRefs.current[0] = el;
            }}
            data-slide-index={0}
            className="w-full shrink-0 snap-center flex flex-col items-center py-1"
          >
            <button
              type="button"
              onClick={() => onOpenLightbox(images, 0, projectTitle)}
              aria-label={`${t.works.tabletAriaLabel} — ${t.works.tapToZoom}`}
              className="w-full max-w-[300px] mx-auto aspect-[3/4] rounded-2xl p-2 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/60 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              <div className="relative w-full h-full rounded-[0.95rem] overflow-hidden bg-black">
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black/60 border border-white/20 z-10" />
                <ResponsiveImg
                  src={tabletImage.src}
                  alt={tabletImage.title}
                  sizes="300px"
                  has640={false}
                  className="w-full h-full object-cover object-top select-none pointer-events-none"
                />
                <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full bg-[#0A1120] border border-white/15 text-[10px] font-mono text-[var(--text)]">
                  {t.works.tabletBadgeLabel}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A1120] border border-white/15 text-[11px] font-mono text-[var(--text)]"
                >
                  <ZoomIn size={12} aria-hidden="true" className="text-[var(--accent)]" />
                  <span>{t.works.tapToZoom}</span>
                </span>
              </div>
            </button>
          </div>
        )}

        {phoneImage && (
          <div
            ref={(el) => {
              slideRefs.current[1] = el;
            }}
            data-slide-index={1}
            className="w-full shrink-0 snap-center flex flex-col items-center py-1"
          >
            <button
              type="button"
              onClick={() => onOpenLightbox(images, 1, projectTitle)}
              aria-label={`${t.works.phoneAriaLabel} — ${t.works.tapToZoom}`}
              className="w-full max-w-[230px] mx-auto aspect-[9/19] max-h-[440px] rounded-[1.5rem] p-1.5 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/70 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              <div className="relative w-full h-full rounded-[1.2rem] overflow-hidden bg-black">
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 h-2.5 rounded-full bg-black border border-white/10 z-20" />
                <ResponsiveImg
                  src={phoneImage.src}
                  alt={phoneImage.title}
                  sizes="230px"
                  has640={false}
                  className="w-full h-full object-cover object-top select-none pointer-events-none"
                />
                <span className="absolute top-5 left-2 z-20 px-2 py-0.5 rounded-full bg-[#0A1120] border border-white/15 text-[10px] font-mono text-[var(--text)]">
                  {t.works.phoneBadgeLabel}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-2 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A1120] border border-white/15 text-[11px] font-mono text-[var(--text)]"
                >
                  <ZoomIn size={12} aria-hidden="true" className="text-[var(--accent)]" />
                  <span>{t.works.tapToZoom}</span>
                </span>
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-white/40 z-20" />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
