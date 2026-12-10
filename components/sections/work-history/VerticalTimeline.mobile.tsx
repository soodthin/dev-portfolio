'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { PipelineStage } from '@/types/portfolio';

interface VerticalTimelineMobileProps {
  stages: PipelineStage[];
  highlights: string[];
  pipelineTitle: string;
}

/**
 * Mobile (<768px): Vertical 1.5px neon timeline with WAI-ARIA disclosure panels.
 * Stage 01 is expanded by default.
 */
export function VerticalTimelineMobile({
  stages,
  highlights,
  pipelineTitle,
}: VerticalTimelineMobileProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="md:hidden space-y-3.5" aria-label={pipelineTitle}>
      <div className="font-mono text-xs text-[var(--text-muted)] tracking-wide">
        {pipelineTitle}
      </div>

      <div className="relative">
        {stages.map((stg, idx) => {
          const isOpen = openIndex === idx;
          const hl = highlights[idx] || '';
          const cIdx = hl.indexOf(':');
          const hlBody = cIdx > -1 ? hl.slice(cIdx + 1).trim() : hl;
          const isLast = idx === stages.length - 1;

          return (
            <div key={stg.step} className="relative pl-11 pb-3.5 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-[15.25px] top-8 bottom-[-32px] w-[1.5px] ${
                    isOpen
                      ? 'bg-gradient-to-b from-[var(--accent)] via-[var(--accent)]/60 to-[var(--hairline-strong)]'
                      : 'bg-gradient-to-b from-[var(--accent)]/45 to-[var(--hairline-strong)]'
                  }`}
                />
              )}

              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 top-4 w-8 h-8 rounded-full flex items-center justify-center font-mono text-[11px] font-bold border z-10 transition-colors duration-200 ${
                  isOpen
                    ? 'bg-[var(--accent)] text-[var(--bg)] border-[var(--accent)] shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                    : 'bg-[var(--bg)] text-[var(--text)] border-[var(--hairline-strong)]'
                }`}
              >
                {stg.step}
              </span>

              <div
                className={`rounded-xl border bg-[var(--surface-1)] transition-colors duration-200 ${
                  isOpen ? 'border-[var(--accent)]/70' : 'border-[var(--hairline)]'
                }`}
              >
                <button
                  type="button"
                  id={`wh-mobile-trigger-${stg.step}`}
                  aria-expanded={isOpen}
                  aria-controls={`wh-mobile-panel-${stg.step}`}
                  onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                  className="w-full min-h-[44px] px-3.5 py-3 text-left flex items-start justify-between gap-3 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums">
                      <span className={isOpen ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)]'}>
                        {stg.step}
                      </span>
                      {stg.metric && (
                        <>
                          <span className="text-[var(--hairline-strong)]">·</span>
                          <span className="text-[var(--accent)] font-semibold">{stg.metric}</span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-[var(--text)] leading-snug">
                      {stg.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] leading-snug">
                      {stg.title}
                    </div>
                  </div>

                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 mt-1 text-[var(--text-muted)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                    }`}
                  />
                </button>

                <div
                  id={`wh-mobile-panel-${stg.step}`}
                  role="region"
                  aria-labelledby={`wh-mobile-trigger-${stg.step}`}
                  hidden={!isOpen}
                  className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--hairline)] space-y-2"
                >
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {hlBody}
                  </p>
                  <p className="font-mono text-xs text-[var(--accent)] leading-relaxed">
                    {stg.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
