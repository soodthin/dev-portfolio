'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SpotlightSurface } from '@/components/ui/SpotlightSurface';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function parseHighlight(raw: string): { title: string; body: string } {
  const colonIdx = raw.indexOf(':');
  if (colonIdx === -1) {
    return { title: raw.slice(0, 32), body: raw };
  }
  return {
    title: raw.slice(0, colonIdx).trim(),
    body: raw.slice(colonIdx + 1).trim(),
  };
}

/**
 * Emphasizes numeric metrics & @annotations inside technical descriptions for rapid scanning.
 */
export function renderScannableCopy(text: string): React.ReactNode {
  const parts = text.split(/(@\w+|\b\d+(?:[.,–-]\d+)*(?:\+|%|fps)?\b)/g);
  return parts.map((part, idx) => {
    if (/^(@\w+|\d+(?:[.,–-]\d+)*(?:\+|%|fps)?)$/.test(part)) {
      return (
        <span key={idx} className="font-mono text-[13px] font-semibold text-[var(--text)]">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Architectural separator between featured projects.
 * Features a dual gradient hairline beam with a glowing junction node and index badge.
 */
export function ProjectDivider({
  number,
  label,
  ariaPrefix,
}: {
  number: string;
  label: string;
  ariaPrefix: string;
}) {
  return (
    <div
      className="relative w-full py-4 flex items-center justify-center select-none"
      role="separator"
      aria-label={`${ariaPrefix} ${number}`}
    >
      {/* Left beam with gradient fade */}
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[var(--hairline-strong)] to-[var(--accent)]/50" />

      {/* Center architectural badge */}
      <div className="relative mx-3 sm:mx-6 shrink-0 flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] shadow-[0_2px_12px_-2px_rgba(0,0,0,0.12)]">
        {/* Soft background ambient glow */}
        <div className="absolute -inset-1 rounded-full bg-[var(--accent)]/10 blur-sm pointer-events-none" />

        {/* Left rotated diamond */}
        <span className="relative w-1.5 h-1.5 rotate-45 bg-[var(--accent)] shadow-[0_0_6px_var(--accent)]" />

        {/* Project number + label */}
        <span className="relative font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)]">
          <span className="text-[var(--accent)] mr-1.5">{number}</span>· {label}
        </span>

        {/* Right rotated diamond */}
        <span className="relative w-1.5 h-1.5 rotate-45 bg-[var(--accent)] shadow-[0_0_6px_var(--accent)]" />
      </div>

      {/* Right beam with gradient fade */}
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[var(--hairline-strong)] to-[var(--accent)]/50" />
    </div>
  );
}

interface HighlightExplorerProps {
  highlights: string[];
  layoutIdPrefix: string;
  sectionLabel: string;
}

/**
 * Displays ALL project highlights cleanly via interactive pill tabs + animated detail surface.
 * Uses GPU-only transform & opacity transitions — zero content omitted, zero vertical text wall.
 */
export function HighlightExplorer({
  highlights,
  layoutIdPrefix,
  sectionLabel,
}: HighlightExplorerProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const parsed = highlights.map(parseHighlight);
  const safeIdx = Math.min(activeIdx, Math.max(0, parsed.length - 1));
  const current = parsed[safeIdx];

  if (!current) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          {sectionLabel}
        </span>
        <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
          {String(safeIdx + 1).padStart(2, '0')} / {String(parsed.length).padStart(2, '0')}
        </span>
      </div>

      {/* Interactive Pill Tabs */}
      <div role="tablist" aria-label={sectionLabel} className="flex flex-wrap gap-1.5">
        {parsed.map((item, idx) => {
          const isActive = idx === safeIdx;
          return (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`relative min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--hairline)] bg-[var(--surface-1)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutIdPrefix}-active-tab`}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="absolute inset-0 rounded-full bg-[var(--accent-wash)] border border-[var(--hairline-strong)] -z-10"
                />
              )}
              <span className="font-mono text-[10px] tabular-nums text-[var(--accent)] mr-1.5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Highlight Detail Panel with flexible min-height so Vietnamese copy never clips */}
      <SpotlightSurface className="rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 min-h-[180px] sm:min-h-[168px] flex flex-col justify-start shadow-[var(--surface-shadow)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={safeIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-1.5"
          >
            <h4 className="font-serif font-semibold text-lg text-[var(--text)]">
              {current.title}
            </h4>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {renderScannableCopy(current.body)}
            </p>
          </motion.div>
        </AnimatePresence>
      </SpotlightSurface>
    </div>
  );
}
