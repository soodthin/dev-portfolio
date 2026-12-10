'use client';

import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { ResponsiveImg } from '@/components/ui/ResponsiveImg';
import { usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import type { ProjectImage } from '@/types/portfolio';

interface PeekCarouselMobileProps {
  images: ProjectImage[];
  activeIndex: number;
  projectTitle: string;
  onSelect: (index: number) => void;
  onOpenLightbox?: (images: ProjectImage[], index: number, title: string) => void;
}

export function PeekCarouselMobile({
  images,
  activeIndex,
  projectTitle,
  onSelect,
  onOpenLightbox,
}: PeekCarouselMobileProps) {
  const { t } = usePortfolio();
  const prefersReducedMotion = usePrefersReducedMotion();

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetIndexRef = useRef<number | null>(null);
  const targetResetTimerRef = useRef<number | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const root = trackRef.current;
    if (!root) return;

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

        onSelectRef.current(bestIdx);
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
  }, [images.length]);

  const total = images.length;

  const scrollToSlide = (nextIdx: number) => {
    targetIndexRef.current = nextIdx;
    if (targetResetTimerRef.current !== null) {
      window.clearTimeout(targetResetTimerRef.current);
    }
    targetResetTimerRef.current = window.setTimeout(() => {
      targetIndexRef.current = null;
      targetResetTimerRef.current = null;
    }, 600);

    onSelect(nextIdx);
    slideRefs.current[nextIdx]?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      className="sm:hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label={projectTitle}
    >
      <div
        ref={trackRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-1 pb-1"
      >
        {images.map((img, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={img.src}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              data-slide-index={idx}
              className="w-[84%] shrink-0 snap-center"
            >
              <button
                type="button"
                onClick={() => onOpenLightbox?.(images, idx, projectTitle)}
                aria-label={`${img.title} — ${t.works.tapToZoom}`}
                className={`relative block w-full aspect-[16/10] rounded-[14px] overflow-hidden border bg-[#060B14] select-none cursor-pointer shadow-[var(--surface-shadow)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  isActive ? 'border-[var(--accent)]/80' : 'border-[var(--hairline-strong)]'
                }`}
              >
                {img.mobileSrc ? (
                  <ResponsiveImg
                    src={img.mobileSrc}
                    has640={false}
                    alt={img.title}
                    sizes="(max-width: 639px) 84vw, 600px"
                    className="w-full h-full object-contain object-center select-none pointer-events-none"
                  />
                ) : (
                  <ResponsiveImg
                    src={img.src}
                    has640={true}
                    alt={img.title}
                    sizes="(max-width: 639px) 84vw, 600px"
                    className="w-full h-full object-contain object-center select-none pointer-events-none"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A1120] border border-white/15 text-[11px] font-mono text-[var(--text)]"
                >
                  <ZoomIn size={12} aria-hidden="true" className="text-[var(--accent)]" />
                  <span>{t.works.tapToZoom}</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => scrollToSlide((activeIndex - 1 + total) % total)}
          aria-label={t.works.prevScreenshot}
          className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <div className="flex items-center justify-center gap-0.5 flex-wrap">
          {images.map((img, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={img.src}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} — ${img.title}`}
                aria-current={isCurrent ? 'true' : undefined}
                className="min-h-[44px] px-1.5 inline-flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-200 ${
                    isCurrent ? 'w-5 bg-[var(--accent)]' : 'w-1.5 bg-[var(--hairline-strong)]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollToSlide((activeIndex + 1) % total)}
          aria-label={t.works.nextScreenshot}
          className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
