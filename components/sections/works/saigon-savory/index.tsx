'use client';

import React, { useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { GithubIcon } from '@/components/ui/Icons';
import { TechIcon } from '@/components/ui/TechIcons';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import type { Project, ProjectImage } from '@/types/portfolio';
import { HighlightExplorer } from '../shared';
import { DeviceStageDesktop } from './DeviceStage.desktop';
import { DeviceSwipeMobile } from './DeviceSwipe.mobile';

interface SaigonSavoryShowcaseProps {
  project: Project;
  onOpenLightbox: (images: ProjectImage[], index: number, title: string) => void;
}

export function SaigonSavoryShowcase({
  project,
  onOpenLightbox,
}: SaigonSavoryShowcaseProps) {
  const { t } = usePortfolio();
  const stageRef = useRef<HTMLElement>(null);
  const p2Images = project.imagesList || [];

  return (
    <ScrollDepthWrapper sectionId={project.id}>
      <article
        id={project.id}
        ref={stageRef}
        className="scroll-mt-24 space-y-5 lg:space-y-6"
      >
        {/* Full-Width Project Header Bar */}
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left (6 cols): Multi-Device Composition */}
          <div className="lg:col-span-6 space-y-4">
            <DeviceSwipeMobile
              images={p2Images}
              projectTitle={project.title}
              onOpenLightbox={onOpenLightbox}
            />
            <DeviceStageDesktop
              images={p2Images}
              projectTitle={project.title}
              stageRef={stageRef}
              onOpenLightbox={onOpenLightbox}
            />
          </div>

          {/* Right (6 cols): Metrics + Interactive Highlights */}
          <div className="lg:col-span-6 space-y-7">
            {project.metricsList && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[var(--hairline)] bg-[var(--hairline)] shadow-[var(--surface-shadow)]">
                {project.metricsList.map((m, i) => (
                  <div key={i} className="bg-[var(--surface-1)] px-4 py-3.5">
                    <div className="font-mono text-xl font-bold tabular-nums text-[var(--text)]">
                      {m.value}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            <HighlightExplorer
              highlights={project.keyHighlights}
              layoutIdPrefix="proj2"
              sectionLabel={t.works.architectureTitle}
            />
          </div>
        </div>
      </article>
    </ScrollDepthWrapper>
  );
}
