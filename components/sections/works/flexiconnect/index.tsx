'use client';

import React, { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { GithubIcon } from '@/components/ui/Icons';
import { TechIcon } from '@/components/ui/TechIcons';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import type { ProjectImage } from '@/types/portfolio';
import { ArcStageDesktop } from './ArcStage.desktop';
import { PeekCarouselMobile } from './PeekCarousel.mobile';
import { HighlightExplorer } from '../shared';

const EASE_GLIDE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FlexiConnectShowcase({
  onOpenLightbox,
}: {
  onOpenLightbox?: (images: ProjectImage[], index: number, title: string) => void;
}) {
  const { data, t, lang } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();
  const project = data.projects.find((p) => p.id === 'project-01') || data.projects[0];
  const images = project?.imagesList || [];

  const [activeIndex, setActiveIndex] = useState(0);

  if (!project || images.length === 0) return null;
  const total = images.length;
  const cur = images[activeIndex];
  const step = (d: number) => setActiveIndex((prev) => (prev + d + total) % total);

  return (
    <ScrollDepthWrapper sectionId={project.id}>
      <article id={project.id} className="scroll-mt-24 w-full space-y-8 lg:space-y-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="space-y-3.5">
            <span className="font-mono text-xs text-[var(--accent)] font-semibold tracking-wider">
              {project.number} · {project.subtitle}
            </span>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href={project.demoUrl || 'https://flexiconnectweb.onrender.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                title={`${project.title} — ${t.works.liveDemoBtn}`}
              >
                <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] transition-colors">
                  {project.title}
                </h3>
                <ArrowUpRight
                  size={24}
                  className="text-[var(--accent)] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                />
              </a>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--hairline-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] bg-[var(--surface-1)] text-xs font-mono text-[var(--text)] transition-all cursor-pointer shadow-sm shrink-0"
                  title={`${project.title} — ${t.works.sourceCodeBtn}`}
                >
                  <GithubIcon size={14} />
                  <span>{t.works.sourceCodeBtn}</span>
                </a>
              )}
            </div>
          </div>

          {/* Description on Left & Core Tech Stack on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-1">
            <div className="lg:col-span-7">
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {project.description}
              </p>
            </div>

            {project.tags && project.tags.length > 0 && (
              <div className="lg:col-span-5 lg:border-l lg:border-[var(--hairline)] lg:pl-6">
                <div className="flex flex-wrap items-center gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--text)] transition-colors"
                    >
                      <TechIcon name={tag} size={12} className="text-[var(--accent)]" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
            {project.metricsList && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-5 lg:gap-6 lg:w-44 xl:w-48 shrink-0 order-2 lg:order-1">
                {project.metricsList.map((m, i) => (
                  <div
                    key={i}
                    className="border-t border-[var(--hairline)] pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4"
                  >
                    <div className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums leading-tight">
                      {m.value}
                    </div>
                    <div className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex-1 min-w-0 order-1 lg:order-2">
              <PeekCarouselMobile
                images={images}
                activeIndex={activeIndex}
                projectTitle={project.title}
                onSelect={setActiveIndex}
                onOpenLightbox={onOpenLightbox}
              />

              <ArcStageDesktop
                images={images}
                activeIndex={activeIndex}
                projectTitle={project.title}
                onSelect={setActiveIndex}
                onStep={step}
                onOpenLightbox={onOpenLightbox}
              />
            </div>

            <div className="w-full lg:w-72 xl:w-80 shrink-0 order-3 lg:self-start lg:mt-28 lg:border-l lg:border-[var(--hairline)] lg:pl-6 min-h-[200px] sm:min-h-[210px] lg:min-h-[270px]">
              <div className="flex items-center gap-3 mb-2.5">
                <span className="font-mono text-xs sm:text-[13px] text-[var(--accent)] tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>

                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={t.works.prevScreenshot}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={t.works.nextScreenshot}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_GLIDE }}
                  className="space-y-2.5"
                >
                  <h4 className="font-serif text-2xl sm:text-[26px] font-bold text-[var(--text)] leading-snug">
                    {cur.title}
                  </h4>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    {lang === 'vi' ? cur.captionVi : cur.captionEn}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {project.keyHighlights && project.keyHighlights.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
            <HighlightExplorer
              highlights={project.keyHighlights}
              layoutIdPrefix="proj1"
              sectionLabel={t.works.architectureTitle}
            />
          </div>
        )}
      </article>
    </ScrollDepthWrapper>
  );
}
