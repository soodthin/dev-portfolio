'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { ResponsiveImg } from '@/components/ui/ResponsiveImg';
import type { ProjectImage } from '@/types/portfolio';

/**
 * Variant 05 — Full Width Orbital Horizon Arc Coverflow (60fps GPU glide)
 * Keeps all cards in DOM and updates transforms continuously along the horizon arc.
 */
function computeArcStyle(effectiveOff: number) {
  const s = effectiveOff < 0 ? -1 : 1;
  const a = Math.abs(effectiveOff);

  if (a <= 1) {
    return {
      transform: `translate3d(${(effectiveOff * 29).toFixed(2)}%, ${(-10 + a * 24).toFixed(1)}px, ${(38 - a * 110).toFixed(1)}px) rotateY(${(-effectiveOff * 16).toFixed(2)}deg) rotateZ(${(effectiveOff * 2.5).toFixed(2)}deg) scale(${(1 - a * 0.14).toFixed(3)})`,
      opacity: Number((1 - a * 0.35).toFixed(3)),
      zIndex: a < 0.5 ? 30 : 22,
      interactive: true,
    };
  }
  if (a <= 2) {
    const k = a - 1;
    return {
      transform: `translate3d(${(s * (29 + k * 18)).toFixed(2)}%, ${(14 + k * 24).toFixed(1)}px, ${(-72 - k * 88).toFixed(1)}px) rotateY(${(-s * (16 + k * 8)).toFixed(2)}deg) rotateZ(${(s * (2.5 + k * 2.5)).toFixed(2)}deg) scale(${(0.86 - k * 0.14).toFixed(3)})`,
      opacity: Number((0.65 - k * 0.38).toFixed(3)),
      zIndex: k < 0.5 ? 18 : 10,
      interactive: true,
    };
  }
  const k = Math.min(1, a - 2);
  return {
    transform: `translate3d(${(s * (47 + k * 12)).toFixed(2)}%, ${(38 + k * 20).toFixed(1)}px, ${(-160 - k * 62).toFixed(1)}px) rotateY(${(-s * (24 + k * 6)).toFixed(2)}deg) rotateZ(${(s * (5 + k * 2)).toFixed(2)}deg) scale(${(0.72 - k * 0.12).toFixed(3)})`,
    opacity: Number(Math.max(0, 0.27 * (1 - k)).toFixed(3)),
    zIndex: 2,
    interactive: false,
  };
}

function computeArcDot(index: number, ratio: number, total: number) {
  const arcT = Math.max(
    0.06,
    Math.min(0.94, 0.08 + ((index - ratio * 0.5) / Math.max(1, total - 1)) * 0.84)
  );
  const mt = 1 - arcT;
  return {
    dotX: mt * mt * 15 + 2 * mt * arcT * 600 + arcT * arcT * 1185,
    dotY: mt * mt * 132 + 2 * mt * arcT * 12 + arcT * arcT * 132,
  };
}

interface ArcStageDesktopProps {
  images: ProjectImage[];
  activeIndex: number;
  projectTitle: string;
  onSelect: (index: number) => void;
  onStep: (delta: number) => void;
  onOpenLightbox?: (images: ProjectImage[], index: number, title: string) => void;
}

export function ArcStageDesktop({
  images,
  activeIndex,
  projectTitle,
  onSelect,
  onStep,
  onOpenLightbox,
}: ArcStageDesktopProps) {
  const prefersReducedMotion = useReducedMotion();

  const startXRef = useRef<number | null>(null);
  const dragRatioRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const skipClickRef = useRef(false);
  const skipClickTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dotRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (skipClickTimerRef.current !== null) window.clearTimeout(skipClickTimerRef.current);
    };
  }, []);

  const total = images.length;
  const { dotX, dotY } = computeArcDot(activeIndex, 0, total);

  const applyDragStyles = (ratio: number, dragging: boolean) => {
    if (dotRef.current) {
      const nextDot = computeArcDot(activeIndex, ratio, total);
      dotRef.current.style.transform = `translate(${nextDot.dotX.toFixed(1)}px, ${nextDot.dotY.toFixed(1)}px)`;
      dotRef.current.style.transition =
        dragging || prefersReducedMotion
          ? 'none'
          : 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)';
    }

    images.forEach((_, idx) => {
      const el = cardRefs.current[idx];
      if (!el) return;
      let off = idx - activeIndex;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const st = computeArcStyle(off + ratio);
      el.style.transform = st.transform;
      el.style.opacity = String(st.opacity);
      el.style.zIndex = String(st.zIndex);
      el.style.pointerEvents = st.interactive ? 'auto' : 'none';
      el.style.willChange = dragging ? 'transform' : 'auto';
      el.style.transition =
        dragging || prefersReducedMotion
          ? 'border-color 180ms ease-out'
          : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out, border-color 220ms ease-out';
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startXRef.current = e.clientX;
    dragRatioRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null || prefersReducedMotion) return;
    const dx = e.clientX - startXRef.current;
    dragRatioRef.current = Math.max(-0.85, Math.min(0.85, dx / 280));
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        applyDragStyles(dragRatioRef.current, true);
      });
    }
  };

  const finishDrag = (clientX: number) => {
    if (startXRef.current === null) return;
    const dx = clientX - startXRef.current;
    startXRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragRatioRef.current = 0;
    applyDragStyles(0, false);

    if (Math.abs(dx) >= 8) {
      skipClickRef.current = true;
      if (skipClickTimerRef.current !== null) {
        window.clearTimeout(skipClickTimerRef.current);
      }
      skipClickTimerRef.current = window.setTimeout(() => {
        skipClickRef.current = false;
      }, 240);
    }

    if (Math.abs(dx) >= 42) {
      onStep(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerCancel = () => {
    startXRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragRatioRef.current = 0;
    applyDragStyles(0, false);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={projectTitle}
      tabIndex={0}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        const isButton = Boolean(target.closest('button'));
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onStep(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          onStep(1);
        } else if ((e.key === 'Enter' || e.key === ' ') && !isButton) {
          e.preventDefault();
          onOpenLightbox?.(images, activeIndex, projectTitle);
        }
      }}
      className="hidden sm:block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
    >
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 150"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-4 w-full h-32 opacity-70 overflow-visible"
        >
          <path
            d="M 15 132 Q 600 12 1185 132"
            fill="none"
            stroke="var(--hairline-strong)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <g
            ref={dotRef}
            style={{
              transform: `translate(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px)`,
              transition: prefersReducedMotion
                ? 'none'
                : 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <circle r="7.5" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.55" />
            <circle r="3" fill="var(--accent)" />
          </g>
        </svg>

        <div
          style={{ perspective: '1600px', touchAction: 'pan-y' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e.clientX)}
          onPointerLeave={(e) => {
            if (startXRef.current !== null) finishDrag(e.clientX);
          }}
          onPointerCancel={handlePointerCancel}
          className="relative h-[430px] md:h-[490px] lg:h-[530px] overflow-hidden select-none cursor-grab active:cursor-grabbing"
        >
          {images.map((img, idx) => {
            let off = idx - activeIndex;
            if (off > total / 2) off -= total;
            if (off < -total / 2) off += total;

            const st = computeArcStyle(off);
            const isFront = off === 0;

            return (
              <div
                key={img.src}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (skipClickRef.current) return;
                  if (isFront) onOpenLightbox?.(images, idx, projectTitle);
                  else onSelect(idx);
                }}
                style={{
                  transform: st.transform,
                  opacity: st.opacity,
                  zIndex: st.zIndex,
                  pointerEvents: st.interactive ? 'auto' : 'none',
                  transition: prefersReducedMotion
                    ? 'border-color 180ms ease-out'
                    : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out, border-color 220ms ease-out',
                }}
                className={`absolute inset-0 m-auto w-[80%] md:w-[74%] max-w-[880px] h-[86%] rounded-[14px] overflow-hidden border bg-[var(--surface-1)] cursor-pointer shadow-[var(--surface-shadow)] ${
                  isFront
                    ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                    : 'border-[var(--hairline-strong)]'
                }`}
              >
                <ResponsiveImg
                  src={img.src}
                  alt={img.title}
                  sizes="(max-width:1024px) 90vw, 1200px"
                  className="w-full h-full object-cover object-top select-none pointer-events-none"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
