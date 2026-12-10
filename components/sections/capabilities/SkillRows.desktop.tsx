'use client';

import React from 'react';
import { motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { TechIcon } from '@/components/ui/TechIcons';
import {
  EASE_OUT_EXPO,
  getCategoryLabel,
  skillMatchesFilter,
  type ProjectFilterKey,
  type ProjectFilterOption,
} from './shared';

interface SkillRowsDesktopProps {
  activeFilterKey: ProjectFilterKey;
  activeFilter: ProjectFilterOption;
}

export function SkillRowsDesktop({
  activeFilterKey,
  activeFilter,
}: SkillRowsDesktopProps) {
  const { data, t } = usePortfolio();

  return (
    <div className="hidden md:block divide-y divide-[var(--hairline)]">
      {data.skills.map((group) => (
        <div
          key={group.category}
          className="py-5 sm:py-6 lg:py-5.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-center"
        >
          <div className="md:col-span-3">
            <h3 className="text-sm sm:text-base font-semibold text-[var(--text)]">
              {getCategoryLabel(group.category, t.capabilities)}
            </h3>
          </div>

          <div className="md:col-span-9 flex flex-wrap gap-2 sm:gap-2.5">
            {group.skills.map((skill) => {
              const isHighlighted =
                activeFilterKey !== 'all' && skillMatchesFilter(skill, activeFilter);
              const isDimmed =
                activeFilterKey !== 'all' && !skillMatchesFilter(skill, activeFilter);

              return (
                <motion.span
                  key={skill.name}
                  animate={{
                    opacity: isDimmed ? 0.25 : 1,
                    scale: isHighlighted ? 1.03 : 1,
                  }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors will-change-transform ${
                    isHighlighted
                      ? 'border-[var(--hairline-strong)] bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-[var(--accent)]/30'
                      : 'border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text)]'
                  }`}
                >
                  <TechIcon
                    name={skill.name}
                    size={15}
                    className={
                      isHighlighted
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-muted)]'
                    }
                  />
                  <span>{skill.name}</span>
                </motion.span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
