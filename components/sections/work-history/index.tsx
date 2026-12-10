'use client';

import React, { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import { TechIcon } from '@/components/ui/TechIcons';
import { RiverTimelineDesktop } from './RiverTimeline.desktop';
import { StageDetail } from './StageDetail';
import { VerticalTimelineMobile } from './VerticalTimeline.mobile';
import { AutomationWorkflows } from './AutomationWorkflows';

export function WorkHistorySection() {
  const { data, t } = usePortfolio();
  const experience = data.experiences[0];
  const stages = experience?.pipelineStages || [];

  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  if (!experience || stages.length === 0) return null;

  const cur = stages[activeIndex] || stages[0];
  const hl = experience.highlights[activeIndex] || '';
  const cIdx = hl.indexOf(':');
  const title = cIdx > -1 ? hl.slice(0, cIdx) : cur.title;
  const body = cIdx > -1 ? hl.slice(cIdx + 1).trim() : hl;

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="scroll-mt-16 sm:scroll-mt-20 relative bg-[var(--bg-alt)] chapter-divider-sheen py-14 sm:py-16 md:py-20 border-b border-[var(--hairline)] overflow-x-clip"
    >
      <ScrollDepthWrapper
        stickySafe
        sectionId="experience"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10"
      >
        <div className="space-y-4">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-xs">
              <span className="text-[var(--accent)] font-semibold tracking-wider">
                02 · {experience.company}
              </span>
              <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
                <span>{experience.period}</span>
                <span className="text-[var(--hairline-strong)]">·</span>
                <span>{experience.location} · {experience.teamSize}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
              <a
                href={experience.projectUrl || 'https://bwid-automation.onrender.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                title={experience.projectTitle ? `${experience.projectTitle} — ${t.experience.liveAppBtn}` : undefined}
              >
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] transition-colors">
                  {experience.projectTitle}
                </h2>
                <ArrowUpRight
                  size={24}
                  className="text-[var(--accent)] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                />
              </a>

              <span className="text-[var(--hairline-strong)] select-none hidden sm:inline text-base sm:text-lg lg:text-xl">―</span>
              <span className="text-base sm:text-lg lg:text-xl text-[var(--text-muted)] font-serif italic">
                {experience.role}
              </span>
            </div>
          </div>

          {/* Description on Left & Core Stack on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-1">
            <div className="lg:col-span-7">
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {experience.description}
              </p>
            </div>

            {experience.technologies && experience.technologies.length > 0 && (
              <div className="lg:col-span-5 lg:border-l lg:border-[var(--hairline)] lg:pl-6">
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {experience.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
                    >
                      <TechIcon name={tech} size={12} className="text-[var(--accent)]" />
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <RiverTimelineDesktop
          stages={stages}
          activeIndex={activeIndex}
          onSelectStage={setActiveIndex}
          pipelineTitle={t.experience.pipelineTitle}
          sectionRef={sectionRef}
        />

        <VerticalTimelineMobile
          stages={stages}
          highlights={experience.highlights}
          pipelineTitle={t.experience.pipelineTitle}
        />

        <StageDetail
          cur={cur}
          stagesLength={stages.length}
          title={title}
          body={body}
        />

        <AutomationWorkflows
          workflows={experience.automationWorkflows ?? []}
          eyebrow={t.experience.automationEyebrow}
          subtitle={t.experience.automationSubtitle}
        />
      </ScrollDepthWrapper>
    </section>
  );
}
