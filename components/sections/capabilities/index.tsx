'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import {
  EASE_OUT_EXPO,
  PROJECT_FILTERS,
  type ProjectFilterKey,
} from './shared';
import { SkillRowsDesktop } from './SkillRows.desktop';
import { SkillTabsMobile } from './SkillTabs.mobile';

export function CapabilitiesSection() {
  const { t, lang } = usePortfolio();
  const [activeFilterKey, setActiveFilterKey] = useState<ProjectFilterKey>('all');

  const activeFilter = useMemo(
    () => PROJECT_FILTERS.find((f) => f.key === activeFilterKey) ?? PROJECT_FILTERS[0],
    [activeFilterKey]
  );

  return (
    <section
      id="skills"
      className="relative bg-[var(--bg-alt)] chapter-divider-sheen lg:min-h-[calc(100svh-4rem)] flex flex-col justify-center py-10 md:py-14 lg:py-12 xl:py-14 border-b border-[var(--hairline)] overflow-x-clip"
    >
      <ScrollDepthWrapper sectionId="skills" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <SectionHeading
          index="04"
          eyebrow={t.capabilities.eyebrow}
          title={t.capabilities.title}
          className="mb-4 sm:mb-6"
          rightElement={
            <div
              role="group"
              aria-label={t.capabilities.filterByProjectAria}
              className="flex flex-wrap items-center gap-2 lg:justify-end"
            >
              {PROJECT_FILTERS.map((filter) => {
                const isActive = activeFilterKey === filter.key;
                const label = lang === 'vi' ? filter.labelVi : filter.labelEn;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilterKey(filter.key)}
                    className={`relative min-h-[44px] md:min-h-0 inline-flex items-center px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[var(--accent-cta-text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--hairline)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="projectCrossHighlightPill"
                        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-full bg-[var(--accent-deep)] -z-10"
                      />
                    )}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          }
        />

        <SkillTabsMobile
          activeFilterKey={activeFilterKey}
          activeFilter={activeFilter}
        />

        <SkillRowsDesktop
          activeFilterKey={activeFilterKey}
          activeFilter={activeFilter}
        />
      </ScrollDepthWrapper>
    </section>
  );
}
