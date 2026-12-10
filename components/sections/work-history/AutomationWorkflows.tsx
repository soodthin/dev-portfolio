import React from 'react';
import { TechIcon } from '@/components/ui/TechIcons';
import type { AutomationWorkflow } from '@/types/portfolio';

interface AutomationWorkflowsProps {
  workflows: AutomationWorkflow[];
  eyebrow: string;
  subtitle: string;
}

export function AutomationWorkflows({ workflows, eyebrow, subtitle }: AutomationWorkflowsProps) {
  if (!workflows || workflows.length === 0) return null;

  return (
    <div className="border-t border-[var(--hairline)] pt-7 sm:pt-8 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
          {eyebrow}
        </span>
        <span className="text-xs sm:text-sm text-[var(--text-muted)]">{subtitle}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {workflows.map((wf) => (
          <article
            key={wf.id}
            className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[var(--surface-shadow)]"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  {wf.index}
                </span>
                <span className="border border-[var(--hairline-strong)] bg-[var(--bg)] px-2.5 py-0.5 rounded-full font-mono text-[11px] text-[var(--accent)]">
                  {wf.metric}
                </span>
              </div>

              <h3 className="font-serif text-lg sm:text-xl font-bold text-[var(--text)] leading-snug mt-3">
                {wf.title}
              </h3>

              <p className="text-sm text-[var(--text-muted)] leading-relaxed mt-2">
                {wf.description}
              </p>
            </div>

            {wf.stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--hairline)]">
                {wf.stack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--hairline)] bg-[var(--bg)] text-[var(--text-muted)]"
                  >
                    <TechIcon name={tech} size={12} className="text-[var(--accent)]" />
                    <span>{tech}</span>
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
