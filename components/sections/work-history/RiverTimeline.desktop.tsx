'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useIsMdUp, usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import type { PipelineStage } from '@/types/portfolio';

const RIVER_PATH =
  'M 76 168 C 190 42, 278 46, 336 135 C 396 226, 488 224, 558 108 C 624 8, 718 24, 782 138 C 842 228, 916 202, 968 98';
const NODE_FRACS = [0.02, 0.25, 0.50, 0.74, 0.97];

const INITIAL_POINTS: Array<{ x: number; y: number }> = [
  { x: 91.6, y: 151.4 },
  { x: 316.6, y: 109.7 },
  { x: 541.2, y: 133.2 },
  { x: 756.5, y: 99.6 },
  { x: 951.2, y: 127.7 },
];
const INITIAL_PATH_LEN = 1139.7;

interface RiverTimelineDesktopProps {
  stages: PipelineStage[];
  activeIndex: number;
  onSelectStage: (idx: number) => void;
  pipelineTitle: string;
  sectionRef: React.RefObject<HTMLElement | null>;
}

/**
 * Desktop & Tablet (>=768px): Classic Sinuous River SVG with 2 particles gliding at 60fps.
 */
export function RiverTimelineDesktop({
  stages,
  activeIndex,
  onSelectStage,
  pipelineTitle,
  sectionRef,
}: RiverTimelineDesktopProps) {
  const isMdUp = useIsMdUp();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [points, setPoints] = useState<Array<{ x: number; y: number }>>(INITIAL_POINTS);
  const [pathLen, setPathLen] = useState(INITIAL_PATH_LEN);

  const curveRef = useRef<SVGPathElement>(null);
  const dotARef = useRef<SVGCircleElement>(null);
  const dotBRef = useRef<SVGCircleElement>(null);
  const svgStageRefs = useRef<Array<SVGGElement | null>>([]);

  useEffect(() => {
    if (!isMdUp) return;

    const path = curveRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    setPathLen(len);
    setPoints(
      NODE_FRACS.map((f) => {
        const p = path.getPointAtLength(len * f);
        return { x: p.x, y: p.y };
      })
    );

    if (prefersReducedMotion) return;

    const section = sectionRef.current;
    if (!section) return;

    let rafId: number | null = null;
    let isInView = false;
    let progress = 0;
    let last = performance.now();

    const tick = (now: number) => {
      if (!isInView) {
        rafId = null;
        return;
      }
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      progress = (progress + dt * 0.14) % 1;
      const pA = path.getPointAtLength(len * progress);
      const pB = path.getPointAtLength(len * ((progress + 0.5) % 1));
      dotARef.current?.setAttribute('cx', String(pA.x));
      dotARef.current?.setAttribute('cy', String(pA.y));
      dotBRef.current?.setAttribute('cx', String(pB.x));
      dotBRef.current?.setAttribute('cy', String(pB.y));
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          isInView = true;
          last = performance.now();
          if (rafId === null) {
            rafId = requestAnimationFrame(tick);
          }
        } else {
          isInView = false;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, [isMdUp, prefersReducedMotion, sectionRef]);

  const handleStageKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % stages.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + stages.length) % stages.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = stages.length - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectStage(idx);
      return;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      onSelectStage(nextIdx);
      svgStageRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="hidden md:flex relative w-full overflow-x-auto py-2 scrollbar-none justify-center">
      <svg viewBox="0 0 1040 270" className="w-full max-w-[900px] h-auto overflow-visible select-none">
        <path
          ref={curveRef}
          d={RIVER_PATH}
          fill="none"
          stroke="var(--hairline-strong)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={RIVER_PATH}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={pathLen || 1}
          strokeDashoffset={(pathLen || 1) * (1 - (NODE_FRACS[activeIndex] ?? 0.02))}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
        <circle ref={dotARef} cx="76" cy="168" r="5" fill="var(--accent)" />
        <circle ref={dotBRef} cx="76" cy="168" r="3.5" fill="var(--text)" opacity="0.7" />
        <g role="tablist" aria-label={pipelineTitle}>
          {stages.map((stg, idx) => {
            const pt = points[idx];
            if (!pt) return null;
            const isAct = idx === activeIndex;
            return (
              <g
                key={stg.step}
                ref={(el) => {
                  svgStageRefs.current[idx] = el;
                }}
                id={`wh-desktop-tab-${stg.step}`}
                role="tab"
                tabIndex={isAct ? 0 : -1}
                aria-selected={isAct}
                aria-controls="wh-desktop-panel"
                aria-label={`${stg.step} — ${stg.name}`}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => onSelectStage(idx)}
                onMouseEnter={() => onSelectStage(idx)}
                onKeyDown={(e) => handleStageKeyDown(e, idx)}
                className="cursor-pointer group focus:outline-none"
              >
                {isAct && (
                  <circle
                    r="26"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                    className="animate-[spin_12s_linear_infinite] motion-reduce:animate-none"
                  />
                )}
                <circle
                  r={isAct ? 22 : 17}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  className="opacity-0 group-focus-visible:opacity-100 transition-opacity pointer-events-none"
                />
                <circle
                  r={isAct ? 18 : 13}
                  fill={isAct ? 'var(--accent)' : 'var(--bg)'}
                  stroke={idx <= activeIndex ? 'var(--accent)' : 'var(--hairline-strong)'}
                  strokeWidth="2"
                  className="transition-all duration-200"
                />
                <text
                  y="3.5"
                  textAnchor="middle"
                  className="font-mono text-[11px] font-bold select-none pointer-events-none"
                  fill={isAct ? 'var(--bg)' : 'var(--text)'}
                >
                  {stg.step}
                </text>
                <text
                  y={idx % 2 === 0 ? 38 : -26}
                  textAnchor="middle"
                  stroke="var(--bg)"
                  strokeWidth="3.5"
                  paintOrder="stroke fill"
                  strokeLinejoin="round"
                  className={`font-sans text-xs sm:text-[13px] select-none pointer-events-none transition-all duration-150 ${
                    isAct
                      ? 'font-bold fill-[var(--text)]'
                      : 'font-medium fill-[var(--text)] opacity-90 group-hover:opacity-100 group-hover:fill-[var(--accent)]'
                  }`}
                >
                  {stg.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
