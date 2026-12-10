import React from 'react';
import type { PipelineStage } from '@/types/portfolio';

interface StageDetailProps {
  cur: PipelineStage;
  stagesLength: number;
  title: string;
  body: string;
}

export function StageDetail({ cur, stagesLength, title, body }: StageDetailProps) {
  return (
    <div
      id="wh-desktop-panel"
      role="tabpanel"
      aria-labelledby={`wh-desktop-tab-${cur.step}`}
      className="hidden md:block pt-1 min-h-[270px] sm:min-h-[240px] lg:min-h-[232px]"
    >
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start lg:items-center">
        <div className="w-full sm:w-60 lg:w-56 shrink-0 flex items-center justify-center lg:justify-start">
          <div className="w-full min-h-[132px] rounded-2xl bg-[var(--surface-1)] border border-[var(--hairline-strong)] shadow-[var(--surface-shadow)] flex flex-col items-center justify-center text-center px-6 py-5 transition-all duration-300">
            <span className="font-mono text-[11px] text-[var(--accent)] font-semibold tracking-wider">
              {cur.step} / 0{stagesLength}
            </span>
            <span className="font-mono text-xl sm:text-2xl font-bold text-[var(--text)] mt-1.5 tabular-nums tracking-tight">
              {cur.metric}
            </span>
            <span className="text-xs text-[var(--text-muted)] mt-1 text-center leading-snug">
              {cur.name}
            </span>
          </div>
        </div>
        <div className="flex-1 min-w-0 space-y-2.5">
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text)] tracking-[-0.01em]">
            {title}
          </h3>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            {body}
          </p>
          <p className="font-mono text-xs text-[var(--accent)] pt-0.5">
            {cur.title} — {cur.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
