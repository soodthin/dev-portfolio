'use client';

import React from 'react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { ProjectImage } from '@/types/portfolio';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import { FlexiConnectShowcase } from './flexiconnect';
import { SaigonSavoryShowcase } from './saigon-savory';
import { DevPortfolioShowcase } from './dev-portfolio';
import { ProjectDivider } from './shared';

interface SelectedWorksSectionProps {
  onOpenLightbox: (images: ProjectImage[], index: number, title: string) => void;
}

export function SelectedWorksSection({ onOpenLightbox }: SelectedWorksSectionProps) {
  const { data, t } = usePortfolio();
  const [, proj2, proj3] = data.projects;

  return (
    <section
      id="works"
      className="relative bg-[var(--bg)] chapter-divider-sheen py-12 md:py-16 lg:py-14 border-b border-[var(--hairline)] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollDepthWrapper sectionId="works">
          <SectionHeading
            index="03"
            eyebrow={t.works.eyebrow}
            title={t.works.title}
            subtitle={t.works.subtitle}
            className="mb-8 md:mb-10 lg:mb-12"
          />
        </ScrollDepthWrapper>
      </div>

      <div className="space-y-16 md:space-y-20 lg:space-y-24">
        {/* PROJECT 01: FlexiConnect Web */}
        <FlexiConnectShowcase onOpenLightbox={onOpenLightbox} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-20 lg:space-y-24">
          {/* PROJECT 02: Saigon Savory App */}
          {proj2 && (
            <>
              <ProjectDivider
                number={proj2.number}
                label={proj2.title}
                ariaPrefix={t.works.dividerAriaPrefix}
              />
              <SaigonSavoryShowcase project={proj2} onOpenLightbox={onOpenLightbox} />
            </>
          )}

          {/* PROJECT 03: Dev Portfolio Engine */}
          {proj3 && (
            <>
              <ProjectDivider
                number={proj3.number}
                label={proj3.title}
                ariaPrefix={t.works.dividerAriaPrefix}
              />
              <DevPortfolioShowcase project={proj3} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
