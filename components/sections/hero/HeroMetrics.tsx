'use client';

import React from 'react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { RollingCounter } from '@/components/motion/RollingCounter';

export function HeroMetrics() {
  const { data, t } = usePortfolio();
  const { scrollTo } = useSmoothScroll();

  return (
    <div
      aria-label={t.hero.metricsAriaLabel}
      className="border-t border-[var(--hairline)] py-5 sm:py-6.5"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8">
        {data.metrics.map((item, index) => {
          const targetSection = index < 2 ? '#experience' : '#works';
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollTo(targetSection, { offset: -64 })}
              className={`text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                index > 0 ? 'md:border-l md:pl-8 border-[var(--hairline)]' : ''
              } ${
                index % 2 === 1 ? 'border-l pl-6 md:pl-8 border-[var(--hairline)]' : 'pr-4'
              }`}
            >
              <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                <RollingCounter value={item.value} suffix={item.suffix} />
              </div>
              <div className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] group-hover:text-[var(--text)] transition-colors">
                {item.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
