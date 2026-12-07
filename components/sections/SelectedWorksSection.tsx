'use client';

import React, { useState, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { ExternalLink, Laptop, Tablet, Smartphone } from 'lucide-react';
import { FlexiConnectShowcase } from '@/components/sections/FlexiConnectShowcase';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { ProjectImage } from '@/types/portfolio';
import { getAssetPath } from '@/lib/asset';
import { GithubIcon } from '@/components/ui/Icons';
import { SpotlightSurface } from '@/components/ui/SpotlightSurface';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TechIcon } from '@/components/ui/TechIcons';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia('(min-width: 768px)');
      mql.addEventListener('change', callback);
      return () => mql.removeEventListener('change', callback);
    },
    () => window.matchMedia('(min-width: 768px)').matches,
    () => false
  );
}

function useIsSmUp(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia('(min-width: 640px)');
      mql.addEventListener('change', callback);
      return () => mql.removeEventListener('change', callback);
    },
    () => window.matchMedia('(min-width: 640px)').matches,
    () => false
  );
}

function parseHighlight(raw: string): { title: string; body: string } {
  const colonIdx = raw.indexOf(':');
  if (colonIdx === -1) {
    return { title: raw.slice(0, 32), body: raw };
  }
  return {
    title: raw.slice(0, colonIdx).trim(),
    body: raw.slice(colonIdx + 1).trim(),
  };
}

/**
 * Emphasizes numeric metrics & @annotations inside technical descriptions for rapid scanning.
 */
function renderScannableCopy(text: string): React.ReactNode {
  const parts = text.split(/(@\w+|\b\d+(?:[.,–-]\d+)*(?:\+|%|fps)?\b)/g);
  return parts.map((part, idx) => {
    if (/^(@\w+|\d+(?:[.,–-]\d+)*(?:\+|%|fps)?)$/.test(part)) {
      return (
        <span key={idx} className="font-mono text-[13px] font-semibold text-[var(--text)]">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface HighlightExplorerProps {
  highlights: string[];
  layoutIdPrefix: string;
  sectionLabel: string;
}

/**
 * Architectural separator between featured projects.
 * Features a dual gradient hairline beam with a glowing junction node and index badge.
 */
function ProjectDivider({ number, label }: { number: string; label: string }) {
  return (
    <div
      className="relative w-full py-4 flex items-center justify-center select-none"
      role="separator"
      aria-label={`Divider to project ${number}`}
    >
      {/* Left beam with gradient fade */}
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[var(--hairline-strong)] to-[var(--accent)]/50" />

      {/* Center architectural badge */}
      <div className="relative mx-3 sm:mx-6 shrink-0 flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] shadow-[0_2px_12px_-2px_rgba(0,0,0,0.12)]">
        {/* Soft background ambient glow */}
        <div className="absolute -inset-1 rounded-full bg-[var(--accent)]/10 blur-sm pointer-events-none" />

        {/* Left rotated diamond */}
        <span className="relative w-1.5 h-1.5 rotate-45 bg-[var(--accent)] shadow-[0_0_6px_var(--accent)]" />

        {/* Project number + label */}
        <span className="relative font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)]">
          <span className="text-[var(--accent)] mr-1.5">{number}</span>· {label}
        </span>

        {/* Right rotated diamond */}
        <span className="relative w-1.5 h-1.5 rotate-45 bg-[var(--accent)] shadow-[0_0_6px_var(--accent)]" />
      </div>

      {/* Right beam with gradient fade */}
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[var(--hairline-strong)] to-[var(--accent)]/50" />
    </div>
  );
}

/**
 * Displays ALL project highlights cleanly via interactive pill tabs + animated detail surface.
 * Uses GPU-only transform & opacity transitions — zero content omitted, zero vertical text wall.
 */
function HighlightExplorer({
  highlights,
  layoutIdPrefix,
  sectionLabel,
}: HighlightExplorerProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const parsed = highlights.map(parseHighlight);
  const safeIdx = Math.min(activeIdx, Math.max(0, parsed.length - 1));
  const current = parsed[safeIdx];

  if (!current) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          {sectionLabel}
        </span>
        <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
          {String(safeIdx + 1).padStart(2, '0')} / {String(parsed.length).padStart(2, '0')}
        </span>
      </div>

      {/* Interactive Pill Tabs */}
      <div role="tablist" aria-label={sectionLabel} className="flex flex-wrap gap-1.5">
        {parsed.map((item, idx) => {
          const isActive = idx === safeIdx;
          return (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`relative min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--hairline)] bg-[var(--surface-1)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutIdPrefix}-active-tab`}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="absolute inset-0 rounded-full bg-[var(--accent-wash)] border border-[var(--hairline-strong)] -z-10"
                />
              )}
              <span className="font-mono text-[10px] tabular-nums text-[var(--accent)] mr-1.5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Highlight Detail Panel with flexible min-height so Vietnamese copy never clips */}
      <SpotlightSurface className="rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 min-h-[180px] sm:min-h-[168px] flex flex-col justify-start shadow-[var(--surface-shadow)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={safeIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-1.5"
          >
            <h4 className="font-serif font-semibold text-lg text-[var(--text)]">
              {current.title}
            </h4>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {renderScannableCopy(current.body)}
            </p>
          </motion.div>
        </AnimatePresence>
      </SpotlightSurface>
    </div>
  );
}

function KitchenDispatchLaptopMockup({ lang }: { lang: 'en' | 'vi' }) {
  return (
    <>
      {/* Laptop Screen Bezel */}
      <div className="relative rounded-t-xl sm:rounded-t-2xl p-2 sm:p-2.5 pb-0 bg-[#0F141C] border border-[var(--hairline-strong)] shadow-2xl">
        {/* Top Camera Dot */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#1C2533] border border-white/10" />

        {/* Display Inner Canvas */}
        <div className="relative aspect-[16/10] w-full rounded-t-md sm:rounded-t-lg overflow-hidden bg-[#0A0E14] flex flex-col border border-white/5">
          {/* macOS Title Bar */}
          <div className="h-6 sm:h-7 px-2.5 bg-[#121822] border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF5F56]/80" />
              <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/80" />
              <span className="w-2 h-2 rounded-full bg-[#27C93F]/80" />
            </div>
            <div className="px-2 py-0.5 rounded bg-[#0A0E14] border border-white/10 font-mono text-[9px] sm:text-[10px] text-slate-400 truncate max-w-[180px] sm:max-w-[220px]">
              saigonsavory.internal/kitchen-portal
            </div>
            <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="hidden sm:inline">14 Tables</span>
            </div>
          </div>

          {/* Kitchen Dashboard Content */}
          <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between text-left font-sans overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <div>
                <div className="text-[10px] sm:text-[11px] font-bold text-white tracking-wide uppercase">
                  {lang === 'vi' ? 'ĐIỀU PHỐI BẾP & ĐƠN HÀNG' : 'KITCHEN DISPATCH CONSOLE'}
                </div>
                <div className="text-[8px] sm:text-[9px] font-mono text-slate-400">
                  Django REST · 26 APIs · WebSocket Live
                </div>
              </div>
              <div className="flex items-center gap-1 font-mono text-[9px]">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  18 Active
                </span>
              </div>
            </div>

            {/* 3 Active Orders Row */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 my-auto">
              {/* Order 1 */}
              <div className="rounded border border-amber-500/30 bg-amber-500/10 p-1.5">
                <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-amber-300">
                  <span>#1048</span>
                  <span className="text-[7px] sm:text-[8px] px-1 rounded bg-amber-400/20">Bàn 03</span>
                </div>
                <div className="text-[9px] sm:text-[10px] font-semibold text-white truncate mt-0.5">
                  Cơm Tấm Sườn
                </div>
                <div className="text-[7px] sm:text-[8px] text-amber-200/80 font-mono mt-0.5">
                  Cooking · 8m
                </div>
              </div>

              {/* Order 2 */}
              <div className="rounded border border-teal-500/30 bg-teal-500/10 p-1.5">
                <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-teal-300">
                  <span>#1049</span>
                  <span className="text-[7px] sm:text-[8px] px-1 rounded bg-teal-400/20">MoMo ✓</span>
                </div>
                <div className="text-[9px] sm:text-[10px] font-semibold text-white truncate mt-0.5">
                  Phở Bò Tái
                </div>
                <div className="text-[7px] sm:text-[8px] text-teal-200/80 font-mono mt-0.5">
                  Ready · Pack
                </div>
              </div>

              {/* Order 3 */}
              <div className="rounded border border-slate-700 bg-slate-800/60 p-1.5">
                <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-slate-300">
                  <span>#1050</span>
                  <span className="text-[7px] sm:text-[8px] px-1 rounded bg-slate-700">Bàn 07</span>
                </div>
                <div className="text-[9px] sm:text-[10px] font-semibold text-slate-200 truncate mt-0.5">
                  Gỏi Cuốn Tôm
                </div>
                <div className="text-[7px] sm:text-[8px] text-emerald-400 font-mono mt-0.5">
                  Served
                </div>
              </div>
            </div>

            {/* Bottom Telemetry Ticker */}
            <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[7px] sm:text-[8px] font-mono text-slate-400">
              <span className="truncate">✓ MoMo & Stripe Webhooks Online (0 errors)</span>
              <span className="text-[var(--accent)] font-semibold shrink-0">90d Rev +28.4%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Laptop Base (MacBook Chassis Notch) */}
      <div className="relative -mt-px w-[104%] -left-[2%] h-3 sm:h-3.5 rounded-b-lg sm:rounded-b-xl bg-gradient-to-b from-[#252E3B] to-[#121822] border-t border-white/20 shadow-xl flex items-start justify-center">
        <div className="w-14 sm:w-16 h-1 sm:h-1.5 rounded-b-md bg-[#374454]" />
      </div>
    </>
  );
}

interface SelectedWorksSectionProps {
  onOpenLightbox: (images: ProjectImage[], index: number, title: string) => void;
}

export function SelectedWorksSection({ onOpenLightbox }: SelectedWorksSectionProps) {
  const { data, t, lang } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isSmUp = useIsSmUp();

  const [, proj2, proj3] = data.projects;

  // Project 02: Scroll-driven multi-device assembly on desktop
  const p2StageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p2Progress } = useScroll({
    target: p2StageRef,
    offset: ['start end', 'center center'],
  });
  const p2LaptopY = useTransform(p2Progress, [0, 1], [24, 0]);
  const p2LaptopScale = useTransform(p2Progress, [0, 1], [0.95, 1]);
  const p2TabletX = useTransform(p2Progress, [0, 1], [-24, 0]);
  const p2TabletRotate = useTransform(p2Progress, [0, 1], [-5, -2]);
  const p2PhoneX = useTransform(p2Progress, [0, 1], [24, 0]);
  const p2PhoneRotate = useTransform(p2Progress, [0, 1], [5, 2]);

  const [p2FocusedDevice, setP2FocusedDevice] = useState<'none' | 'laptop' | 'tablet' | 'phone'>('none');

  const p2Images = proj2?.imagesList || [];
  const mobileActiveDevice = p2FocusedDevice === 'none' ? 'laptop' : p2FocusedDevice;
  const mobileLightboxIndex =
    mobileActiveDevice === 'laptop' ? 2 : mobileActiveDevice === 'tablet' ? 0 : 1;

  const handleSelectP2Device = (device: 'laptop' | 'tablet' | 'phone') => {
    if (!isSmUp) {
      setP2FocusedDevice(device);
      return;
    }
    setP2FocusedDevice((prev) => (prev === device ? 'none' : device));
  };

  // Project 03: layoutId hover indicator
  const [hoveredArchIndex, setHoveredArchIndex] = useState<number>(0);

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
        {/* ================================================================= */}
        {/* PROJECT 01: FlexiConnect Web (Orbital Horizon Arc Coverflow)      */}
        {/* ================================================================= */}
        <FlexiConnectShowcase onOpenLightbox={onOpenLightbox} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-20 lg:space-y-24">

          {/* ================================================================= */}
          {/* PROJECT 02: Saigon Savory App (Media Left, Text Right)            */}
          {/* ================================================================= */}
          {proj2 && (
            <>
              <ProjectDivider number={proj2.number} label={proj2.title} />
              <ScrollDepthWrapper sectionId={proj2.id}>
                <article
                  id={proj2.id}
                  ref={p2StageRef}
                  className="scroll-mt-24 space-y-5 lg:space-y-6"
                >
              {/* Full-Width Project Header Bar */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 lg:pb-5 border-b border-[var(--hairline)]">
                <div className="space-y-3.5 max-w-2xl">
                  <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                    <span className="font-mono tabular-nums font-semibold text-[var(--accent)]">
                      {proj2.number}
                    </span>
                    <span>·</span>
                    <span>{proj2.subtitle}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {proj2.demoUrl ? (
                      <a
                        href={proj2.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 hover:text-[var(--accent)] transition-colors"
                      >
                        <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                          {proj2.title}
                        </h3>
                        <ExternalLink
                          size={20}
                          className="text-[var(--accent)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                        />
                      </a>
                    ) : (
                      <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)]">
                        {proj2.title}
                      </h3>
                    )}

                    {proj2.githubUrl && (
                      <MagneticButton strength={0.2}>
                        <a
                          href={proj2.githubUrl}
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
                    {proj2.description}
                  </p>
                </div>

                {/* Tech Stack in header replacing old action buttons */}
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end max-w-xl shrink-0">
                  {proj2.tags.map((tag) => (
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
                {/* Left (6 cols): Multi-Device Composition (Laptop + Tablet + Phone) */}
                <div className="lg:col-span-6 space-y-4">
                  {/* Device Selector Pill Bar */}
                  <div className="flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pb-1">
                    <button
                      type="button"
                      onClick={() => handleSelectP2Device('laptop')}
                      aria-label={lang === 'vi' ? 'Laptop · Bếp' : 'Laptop · Kitchen'}
                      title={lang === 'vi' ? 'Laptop · Bếp' : 'Laptop · Kitchen'}
                      className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
                        p2FocusedDevice === 'laptop'
                          ? 'bg-[var(--accent)] text-white shadow-sm'
                          : p2FocusedDevice === 'none'
                            ? 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)] max-sm:bg-[var(--accent)] max-sm:text-white max-sm:border-[var(--accent)] max-sm:shadow-sm'
                            : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
                      }`}
                    >
                      <Laptop
                        size={15}
                        className={
                          p2FocusedDevice === 'laptop'
                            ? 'text-white'
                            : p2FocusedDevice === 'none'
                              ? 'text-[var(--accent)] max-sm:text-white'
                              : 'text-[var(--accent)]'
                        }
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectP2Device('tablet')}
                      aria-label="Tablet · Menu"
                      title="Tablet · Menu"
                      className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
                        p2FocusedDevice === 'tablet'
                          ? 'bg-[var(--accent)] text-white shadow-sm'
                          : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
                      }`}
                    >
                      <Tablet size={15} className={p2FocusedDevice === 'tablet' ? 'text-white' : 'text-[var(--accent)]'} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectP2Device('phone')}
                      aria-label={lang === 'vi' ? 'Điện thoại · App' : 'Phone · App'}
                      title={lang === 'vi' ? 'Điện thoại · App' : 'Phone · App'}
                      className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
                        p2FocusedDevice === 'phone'
                          ? 'bg-[var(--accent)] text-white shadow-sm'
                          : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
                      }`}
                    >
                      <Smartphone size={15} className={p2FocusedDevice === 'phone' ? 'text-white' : 'text-[var(--accent)]'} />
                    </button>
                  </div>

                  {/* Mobile (<640px): Single Full-Width Readable Device Preview + Explicit Lightbox Trigger */}
                  <div className="sm:hidden space-y-3 select-none">
                    <div className="flex items-center justify-center py-1">
                      {mobileActiveDevice === 'laptop' && (
                        <div
                          onClick={() => onOpenLightbox(p2Images, 2, proj2.title)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenLightbox(p2Images, 2, proj2.title);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          aria-label="Saigon Savory Kitchen Dispatch Web Portal (Laptop)"
                          className="w-full max-w-[360px] mx-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] rounded-xl"
                        >
                          <KitchenDispatchLaptopMockup lang={lang} />
                        </div>
                      )}

                      {mobileActiveDevice === 'tablet' && p2Images[0] && (
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(p2Images, 0, proj2.title)}
                          aria-label="Digital Menu & Table Booking (Tablet)"
                          className="w-full max-w-[300px] mx-auto aspect-[3/4] rounded-2xl p-2 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                        >
                          <div className="relative w-full h-full rounded-[0.95rem] overflow-hidden bg-black">
                            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black/60 border border-white/20 z-10" />
                            <Image
                              src={getAssetPath(p2Images[0].src)}
                              alt={p2Images[0].title}
                              fill
                              sizes="300px"
                              unoptimized
                              className="object-cover object-top"
                            />
                          </div>
                        </button>
                      )}

                      {mobileActiveDevice === 'phone' && p2Images[1] && (
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(p2Images, 1, proj2.title)}
                          aria-label="Customer Mobile App (Smartphone)"
                          className="w-full max-w-[230px] mx-auto aspect-[9/19] max-h-[440px] rounded-[1.5rem] p-1.5 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/70 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                        >
                          <div className="relative w-full h-full rounded-[1.2rem] overflow-hidden bg-black">
                            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 h-2.5 rounded-full bg-black border border-white/10 z-20" />
                            <Image
                              src={getAssetPath(p2Images[1].src)}
                              alt={p2Images[1].title}
                              fill
                              sizes="230px"
                              unoptimized
                              className="object-cover object-top"
                            />
                            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-white/40 z-20" />
                          </div>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenLightbox(p2Images, mobileLightboxIndex, proj2.title)}
                      className="min-h-[44px] w-full max-w-[360px] mx-auto flex items-center justify-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] hover:border-[var(--accent)] hover:text-[var(--accent)] px-4 py-2.5 text-xs font-mono font-medium text-[var(--text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>{lang === 'vi' ? 'Phóng to ảnh màn hình' : 'Open full-screen preview'}</span>
                      <ExternalLink size={14} className="text-[var(--accent)]" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Tablet & Desktop (>=640px): 3-Device Layered Multi-Device Stage */}
                  <div className="hidden sm:flex relative w-full max-w-[560px] mx-auto h-[430px] lg:h-[470px] items-center justify-center select-none">
                    {/* DEVICE 1: LAPTOP (MacBook Pro Mockup - Kitchen Dispatch Portal) */}
                    <motion.div
                      style={
                        prefersReducedMotion || !isDesktop
                          ? undefined
                          : { y: p2LaptopY, scale: p2LaptopScale }
                      }
                      animate={{
                        scale: p2FocusedDevice === 'laptop' ? 1.03 : 1,
                        y: p2FocusedDevice === 'laptop' ? -10 : 0,
                        zIndex: p2FocusedDevice === 'laptop' ? 40 : 10,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02, zIndex: 40 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                      onClick={() => onOpenLightbox(p2Images, 2, proj2.title)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenLightbox(p2Images, 2, proj2.title);
                        }
                      }}
                      className="absolute top-3 left-1/2 -translate-x-1/2 w-[86%] cursor-pointer will-change-transform group/laptop rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                      role="button"
                      tabIndex={0}
                      aria-label="Saigon Savory Kitchen Dispatch Web Portal (Laptop)"
                    >
                      <KitchenDispatchLaptopMockup lang={lang} />
                    </motion.div>

                    {/* DEVICE 2: TABLET (iPad Mockup - In-Restaurant Menu Catalog) */}
                    {p2Images[0] && (
                      <motion.button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenLightbox(p2Images, 0, proj2.title);
                        }}
                        style={
                          prefersReducedMotion || !isDesktop
                            ? undefined
                            : { x: p2TabletX, rotate: p2TabletRotate }
                        }
                        animate={{
                          scale: p2FocusedDevice === 'tablet' ? 1.05 : 1,
                          y: p2FocusedDevice === 'tablet' ? -12 : 0,
                          zIndex: p2FocusedDevice === 'tablet' ? 40 : 20,
                        }}
                        whileHover={prefersReducedMotion ? undefined : { y: -10, scale: 1.03, zIndex: 40 }}
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        className="absolute bottom-2 sm:bottom-4 left-0 sm:left-2 w-[41%] sm:w-[42%] aspect-[3/4] rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/60 cursor-pointer will-change-transform group/tablet"
                        aria-label="Digital Menu & Table Booking (Tablet)"
                      >
                        <div className="relative w-full h-full rounded-[0.9rem] sm:rounded-[1.2rem] overflow-hidden bg-black">
                          {/* Tablet Front Camera */}
                          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black/60 border border-white/20 z-10" />
                          <Image
                            src={getAssetPath(p2Images[0].src)}
                            alt={p2Images[0].title}
                            fill
                            sizes="240px"
                            unoptimized
                            className="object-cover object-top"
                          />
                          {/* Subtle Device Badge */}
                          <div className="absolute bottom-1.5 inset-x-1.5 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-white/10 flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-white opacity-0 group-hover/tablet:opacity-100 transition-opacity">
                            <span className="truncate">Tablet · {lang === 'vi' ? 'Thực đơn số' : 'Digital Menu'}</span>
                            <ExternalLink size={10} className="shrink-0 text-[var(--accent)]" />
                          </div>
                        </div>
                      </motion.button>
                    )}

                    {/* DEVICE 3: SMARTPHONE (iPhone Mockup - Customer App) */}
                    {p2Images[1] && (
                      <motion.button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenLightbox(p2Images, 1, proj2.title);
                        }}
                        style={
                          prefersReducedMotion || !isDesktop
                            ? undefined
                            : { x: p2PhoneX, rotate: p2PhoneRotate }
                        }
                        animate={{
                          scale: p2FocusedDevice === 'phone' ? 1.06 : 1,
                          y: p2FocusedDevice === 'phone' ? -14 : 0,
                          zIndex: p2FocusedDevice === 'phone' ? 40 : 30,
                        }}
                        whileHover={prefersReducedMotion ? undefined : { y: -12, scale: 1.04, zIndex: 40 }}
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        className="absolute bottom-0 sm:bottom-2 right-0 sm:right-2 w-[31%] sm:w-[32%] aspect-[9/19] rounded-[1.5rem] sm:rounded-[1.75rem] p-1.5 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/70 cursor-pointer will-change-transform group/phone"
                        aria-label="Customer Mobile App (Smartphone)"
                      >
                        <div className="relative w-full h-full rounded-[1.2rem] sm:rounded-[1.4rem] overflow-hidden bg-black">
                          {/* Dynamic Island */}
                          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 sm:w-10 h-2.5 rounded-full bg-black border border-white/10 z-20" />
                          <Image
                            src={getAssetPath(p2Images[1].src)}
                            alt={p2Images[1].title}
                            fill
                            sizes="192px"
                            unoptimized
                            className="object-cover object-top"
                          />
                          {/* Home Indicator Bar */}
                          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-white/40 z-20" />
                          {/* Subtle Device Badge */}
                          <div className="absolute bottom-3 inset-x-1 px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm border border-white/10 flex items-center justify-between text-[7px] sm:text-[8px] font-mono text-white opacity-0 group-hover/phone:opacity-100 transition-opacity z-20">
                            <span className="truncate">Phone · {lang === 'vi' ? 'Đặt món' : 'Order App'}</span>
                            <ExternalLink size={9} className="shrink-0 text-[var(--accent)]" />
                          </div>
                        </div>
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Right (6 cols): Metrics + Interactive Highlights + Tech Stack */}
                <div className="lg:col-span-6 space-y-7">
                  {proj2.metricsList && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[var(--hairline)] bg-[var(--hairline)] shadow-[var(--surface-shadow)]">
                      {proj2.metricsList.map((m, i) => (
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
                    highlights={proj2.keyHighlights}
                    layoutIdPrefix="proj2"
                    sectionLabel={t.works.architectureTitle}
                  />
                </div>
              </div>
            </article>
          </ScrollDepthWrapper>
          </>
          )}

          {/* ================================================================= */}
          {/* PROJECT 03: Dev Portfolio Engine (Open Horizontal Strip, No Nest) */}
          {/* ================================================================= */}
          {proj3 && (
            <>
              <ProjectDivider number={proj3.number} label={proj3.title} />
              <ScrollDepthWrapper sectionId={proj3.id}>
                <article id={proj3.id} className="scroll-mt-24">
                <SpotlightSurface className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 sm:p-7 lg:p-8 shadow-[var(--surface-shadow)]">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 lg:pb-5 border-b border-[var(--hairline)]">
                  <div className="space-y-3.5 max-w-2xl">
                    <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                      <span className="font-mono tabular-nums font-semibold text-[var(--accent)]">
                        {proj3.number}
                      </span>
                      <span>·</span>
                      <span>{proj3.subtitle}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {proj3.demoUrl ? (
                        <a
                          href={proj3.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-2 hover:text-[var(--accent)] transition-colors"
                        >
                          <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                            {proj3.title}
                          </h3>
                          <ExternalLink
                            size={20}
                            className="text-[var(--accent)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                          />
                        </a>
                      ) : (
                        <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-[2.25rem] tracking-[-0.02em] text-[var(--text)]">
                          {proj3.title}
                        </h3>
                      )}

                      {proj3.githubUrl && (
                        <MagneticButton strength={0.2}>
                          <a
                            href={proj3.githubUrl}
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
                      {proj3.description}
                    </p>
                  </div>

                  {/* Tech Stack in header replacing old action buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 lg:justify-end max-w-xl shrink-0">
                    {proj3.tags.map((tag) => (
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
                {proj3.metricsList && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)] py-6 border-b border-[var(--hairline)]">
                    {proj3.metricsList.map((m, idx) => (
                      <div key={idx} className="py-2 sm:py-0 sm:px-5 first:sm:pl-0 last:sm:pr-0">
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
                  {proj3.keyHighlights.map((hl, idx) => {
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
          </>
          )}
        </div>
      </div>
    </section>
  );
}
