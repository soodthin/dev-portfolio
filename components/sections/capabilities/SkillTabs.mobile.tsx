'use client';

import React, { useRef, useState } from 'react';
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

interface SkillTabsMobileProps {
  activeFilterKey: ProjectFilterKey;
  activeFilter: ProjectFilterOption;
}

export function SkillTabsMobile({
  activeFilterKey,
  activeFilter,
}: SkillTabsMobileProps) {
  const { data, t } = usePortfolio();
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categoryCount = data.skills.length;
  const safeCatIdx = Math.min(activeCatIdx, Math.max(0, categoryCount - 1));
  const activeGroup = data.skills[safeCatIdx];

  if (!activeGroup) return null;

  const selectCategory = (nextIdx: number, focusTab = false) => {
    setActiveCatIdx(nextIdx);
    const el = tabRefs.current[nextIdx];
    if (focusTab && el) {
      el.focus();
      el.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (categoryCount === 0) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % categoryCount;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + categoryCount) % categoryCount;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = categoryCount - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      selectCategory(nextIdx, true);
    }
  };

  return (
    <div className="md:hidden space-y-4">
      {/* Horizontally Scrollable 5-Category Tab Bar */}
      <div
        role="tablist"
        aria-label={t.capabilities.categoriesTablistAria}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
      >
        {data.skills.map((group, idx) => {
          const isSelected = idx === safeCatIdx;
          const categoryLabel = getCategoryLabel(group.category, t.capabilities);
          const matchCount =
            activeFilterKey === 'all'
              ? group.skills.length
              : group.skills.filter((skill) => skillMatchesFilter(skill, activeFilter)).length;

          const tabAriaLabel =
            activeFilterKey !== 'all'
              ? `${categoryLabel}, ${matchCount} ${t.capabilities.matchedSkillsAria}`
              : categoryLabel;

          return (
            <button
              key={group.category}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`cap-mobile-tab-${idx}`}
              aria-selected={isSelected}
              aria-controls={`cap-mobile-panel-${idx}`}
              aria-label={tabAriaLabel}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectCategory(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                isSelected
                  ? 'bg-[var(--accent-deep)] text-[var(--accent-cta-text)]'
                  : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span>{categoryLabel}</span>
              {activeFilterKey !== 'all' && (
                <span
                  aria-hidden="true"
                  className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full font-mono text-[10px] tabular-nums ${
                    isSelected
                      ? 'bg-white/15 text-[var(--accent-cta-text)]'
                      : matchCount > 0
                        ? 'bg-[var(--accent-wash)] text-[var(--accent)] border border-[var(--hairline-strong)]'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                  }`}
                >
                  {matchCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Category Panel — renders ALL skills in the category (highlighted/dimmed, never hidden) */}
      <div
        role="tabpanel"
        id={`cap-mobile-panel-${safeCatIdx}`}
        aria-labelledby={`cap-mobile-tab-${safeCatIdx}`}
        className="pt-3 border-t border-[var(--hairline)]"
      >
        <div className="flex flex-wrap gap-2">
          {activeGroup.skills.map((skill) => {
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
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors will-change-transform ${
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
    </div>
  );
}
