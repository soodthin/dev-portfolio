'use client';

import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { GithubIcon } from '@/components/ui/Icons';
import { SpotlightSurface } from '@/components/ui/SpotlightSurface';
import { TechIcon } from '@/components/ui/TechIcons';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import type { Project } from '@/types/portfolio';
import { EASE_OUT_EXPO, parseHighlight } from '../shared';

interface DevPortfolioShowcaseProps {
  project: Project;
}

export function DevPortfolioShowcase({ project }: DevPortfolioShowcaseProps) {
  const { t } = usePortfolio();
  const [hoveredArchIndex, setHoveredArchIndex] = useState<number>(0);

  return (
    <ScrollDepthWrapper sectionId={project.id}>
      <article id={project.id} className="scroll-mt-24">
        <SpotlightSurface className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 sm:p-7 lg:p-8 shadow-[var(--surface-shadow)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 lg:pb-5 border-b border-[var(--hairline)]">
            <div className="space-y-3.5 max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                <span className="font-mono tabular-nums font-semibold text-[var(--accent)]">
                  {project.number}
                </span>
                <span>·</span>
                <span>{project.subtitle}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 hover:text-[var(--accent)] transition-colors"
                  >
                    <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {project.title}
                    </h3>
                    <ExternalLink
                      size={20}
                      className="text-[var(--accent)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                    />
                  </a>
                ) : (
                  <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)]">
                    {project.title}
                  </h3>
                )}

                {project.githubUrl && (
                  <MagneticButton strength={0.2}>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] hover:bg-[var(--surface-2)] text-[var(--text)] text-xs font-medium transition-colors"
                    >
                      <GithubIcon size={13} />
                      <span>{t.works.sourceCodeBtn}</span>
                    </a>
                  </MagneticButton>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-xl">
                {project.description}
              </p>
            </div>

            {/* Tech Stack in header */}
            <div className="flex flex-wrap items-center gap-1.5 lg:justify-end max-w-xl shrink-0">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)]"
                >
                  <TechIcon name={tag} size={12} className="text-[var(--accent)]" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Honest Technical Specs Horizontal Strip */}
          {project.metricsList && (
            <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)] py-6 border-b border-[var(--hairline)]">
              {project.metricsList.map((m, idx, arr) => (
                <div
                  key={idx}
                  className={`py-2 sm:py-0 sm:px-5 first:sm:pl-0 last:sm:pr-0 ${
                    arr.length === 5 && idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <div className="font-mono text-base sm:text-lg font-semibold text-[var(--accent)]">
                    {m.value}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Open Architecture Rows with Bold Split Titles & layoutId Indicator */}
          <div className="divide-y divide-[var(--hairline)] mt-2">
            {project.keyHighlights.map((hl, idx) => {
              const isHovered = hoveredArchIndex === idx;
              const { title, body } = parseHighlight(hl);
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredArchIndex(idx)}
                  className="relative py-4 pl-5 pr-2 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4 transition-colors"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="proj3ArchIndicator"
                      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                      className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <div className="flex items-baseline gap-3 sm:w-64 shrink-0">
                    <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text)]">{title}</span>
                  </div>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1">
                    {body}
                  </p>
                </div>
              );
            })}
          </div>
        </SpotlightSurface>
      </article>
    </ScrollDepthWrapper>
  );
}
