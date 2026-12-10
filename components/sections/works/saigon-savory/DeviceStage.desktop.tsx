'use client';

import React, { useState } from 'react';
import { ExternalLink, Laptop, Tablet, Smartphone } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useIsMdUp, usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';
import { ResponsiveImg } from '@/components/ui/ResponsiveImg';
import type { Translations } from '@/lib/i18n';
import type { ProjectImage } from '@/types/portfolio';
import { EASE_OUT_EXPO } from '../shared';

function KitchenDispatchLaptopMockup({ works }: { works: Translations['works'] }) {
  const { laptopMockup } = works;

  return (
    <>
      {/* Laptop Screen Bezel */}
      <div className="relative rounded-t-xl sm:rounded-t-2xl p-2 sm:p-2.5 pb-0 bg-[#0F141C] border border-[var(--hairline-strong)] shadow-2xl">
        {/* Top Camera Dot */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#1C2533] border border-white/10" />

        {/* Display Inner Canvas */}
        <div className="relative aspect-[16/10] w-full rounded-t-md sm:rounded-t-lg overflow-hidden bg-[#0A0E14] flex flex-col border border-white/5">
          {/* macOS Title Bar */}
          <div className="h-6 sm:h-7 px-2.5 bg-[#121822] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#FF5F56]/80" />
              <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/80" />
              <span className="w-2 h-2 rounded-full bg-[#27C93F]/80" />
            </div>
            <div className="px-2 py-0.5 rounded bg-[#0A0E14] border border-white/10 font-mono text-[9px] sm:text-[10px] text-slate-300 truncate max-w-[175px] sm:max-w-[230px]">
              {laptopMockup.windowTitle}
            </div>
            <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[8px] sm:text-[9px] text-slate-300 shrink-0">
              {works.uiConceptBadge}
            </span>
          </div>

          {/* System Architecture Overview Content */}
          <div className="p-2 sm:p-3 flex-1 min-h-0 flex flex-col justify-between gap-1.5 sm:gap-2 text-left font-sans overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1 sm:pb-1.5 shrink-0">
              <div className="min-w-0">
                <div className="text-[9.5px] sm:text-[11px] font-bold text-white tracking-wide leading-tight truncate">
                  {laptopMockup.consoleTitle}
                </div>
                <div className="text-[7.5px] sm:text-[9px] font-mono text-slate-400 leading-tight truncate">
                  {laptopMockup.apiSummary}
                </div>
              </div>
              <div className="flex items-center gap-1 font-mono text-[7.5px] sm:text-[9px] shrink-0">
                <span className="px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                  {laptopMockup.stackLabel}
                </span>
              </div>
            </div>

            {/* 4 Honest System Module Cards (2x2 Grid) */}
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 flex-1 min-h-0">
              <div className="rounded border border-teal-500/30 bg-teal-500/10 p-1.5 sm:p-2 flex flex-col justify-between min-w-0">
                <div className="text-[7px] sm:text-[8px] font-mono text-teal-300 leading-none">01</div>
                <div className="text-[8.5px] sm:text-[10px] font-semibold text-white leading-tight mt-0.5">
                  {laptopMockup.modulePortalsTitle}
                </div>
                <div className="text-[7px] sm:text-[8px] text-teal-200/80 font-mono leading-tight mt-0.5">
                  {laptopMockup.modulePortalsDetail}
                </div>
              </div>

              <div className="rounded border border-sky-500/30 bg-sky-500/10 p-1.5 sm:p-2 flex flex-col justify-between min-w-0">
                <div className="text-[7px] sm:text-[8px] font-mono text-sky-300 leading-none">02</div>
                <div className="text-[8.5px] sm:text-[10px] font-semibold text-white leading-tight mt-0.5">
                  {laptopMockup.modulePaymentsTitle}
                </div>
                <div className="text-[7px] sm:text-[8px] text-sky-200/80 font-mono leading-tight mt-0.5">
                  {laptopMockup.modulePaymentsDetail}
                </div>
              </div>

              <div className="rounded border border-slate-700 bg-slate-800/60 p-1.5 sm:p-2 flex flex-col justify-between min-w-0">
                <div className="text-[7px] sm:text-[8px] font-mono text-slate-300 leading-none">03</div>
                <div className="text-[8.5px] sm:text-[10px] font-semibold text-slate-100 leading-tight mt-0.5">
                  {laptopMockup.moduleChatTitle}
                </div>
                <div className="text-[7px] sm:text-[8px] text-emerald-400 font-mono leading-tight mt-0.5">
                  {laptopMockup.moduleChatDetail}
                </div>
              </div>

              <div className="rounded border border-amber-500/30 bg-amber-500/10 p-1.5 sm:p-2 flex flex-col justify-between min-w-0">
                <div className="text-[7px] sm:text-[8px] font-mono text-amber-300 leading-none">04</div>
                <div className="text-[8.5px] sm:text-[10px] font-semibold text-white leading-tight mt-0.5">
                  {laptopMockup.moduleAnalyticsTitle}
                </div>
                <div className="text-[7px] sm:text-[8px] text-amber-200/80 font-mono leading-tight mt-0.5">
                  {laptopMockup.moduleAnalyticsDetail}
                </div>
              </div>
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

interface DeviceStageDesktopProps {
  images: ProjectImage[];
  projectTitle: string;
  stageRef: React.RefObject<HTMLElement | null>;
  onOpenLightbox: (images: ProjectImage[], index: number, title: string) => void;
}

export function DeviceStageDesktop({
  images,
  projectTitle,
  stageRef,
  onOpenLightbox,
}: DeviceStageDesktopProps) {
  const { t } = usePortfolio();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktop = useIsMdUp();

  const { scrollYProgress: p2Progress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  });
  const p2LaptopY = useTransform(p2Progress, [0, 1], [24, 0]);
  const p2LaptopScale = useTransform(p2Progress, [0, 1], [0.95, 1]);
  const p2TabletX = useTransform(p2Progress, [0, 1], [-24, 0]);
  const p2TabletRotate = useTransform(p2Progress, [0, 1], [-5, -2]);
  const p2PhoneX = useTransform(p2Progress, [0, 1], [24, 0]);
  const p2PhoneRotate = useTransform(p2Progress, [0, 1], [5, 2]);

  const [focusedDevice, setFocusedDevice] = useState<'none' | 'laptop' | 'tablet' | 'phone'>('none');

  const handleSelectDevice = (device: 'laptop' | 'tablet' | 'phone') => {
    setFocusedDevice((prev) => (prev === device ? 'none' : device));
  };

  return (
    <div className="hidden sm:block space-y-4">
      {/* Device Selector Pill Bar */}
      <div className="flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pb-1">
        <button
          type="button"
          onClick={() => handleSelectDevice('laptop')}
          aria-label={t.works.laptopSelectorLabel}
          title={t.works.laptopSelectorLabel}
          aria-pressed={focusedDevice === 'laptop'}
          className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
            focusedDevice === 'laptop'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
          }`}
        >
          <Laptop
            size={15}
            className={focusedDevice === 'laptop' ? 'text-white' : 'text-[var(--accent)]'}
          />
        </button>

        <button
          type="button"
          onClick={() => handleSelectDevice('tablet')}
          aria-label={t.works.tabletSelectorLabel}
          title={t.works.tabletSelectorLabel}
          aria-pressed={focusedDevice === 'tablet'}
          className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
            focusedDevice === 'tablet'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
          }`}
        >
          <Tablet
            size={15}
            className={focusedDevice === 'tablet' ? 'text-white' : 'text-[var(--accent)]'}
          />
        </button>

        <button
          type="button"
          onClick={() => handleSelectDevice('phone')}
          aria-label={t.works.phoneSelectorLabel}
          title={t.works.phoneSelectorLabel}
          aria-pressed={focusedDevice === 'phone'}
          className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2.5 lg:p-2 rounded-full transition-all cursor-pointer shrink-0 ${
            focusedDevice === 'phone'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'border border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--hairline-strong)]'
          }`}
        >
          <Smartphone
            size={15}
            className={focusedDevice === 'phone' ? 'text-white' : 'text-[var(--accent)]'}
          />
        </button>
      </div>

      {/* Tablet & Desktop (>=640px): 3-Device Layered Multi-Device Stage */}
      <div className="relative w-full max-w-[560px] mx-auto h-[430px] lg:h-[470px] flex items-center justify-center select-none">
        {/* DEVICE 1: LAPTOP (MacBook Pro Mockup - Saigon Savory System) */}
        <motion.div
          style={
            prefersReducedMotion || !isDesktop
              ? undefined
              : { y: p2LaptopY, scale: p2LaptopScale }
          }
          animate={{
            zIndex: focusedDevice === 'laptop' ? 40 : 10,
          }}
          whileHover={{ zIndex: 40 }}
          transition={{ zIndex: { duration: 0 } }}
          className="absolute top-3 left-1/2 -translate-x-1/2 w-[86%] will-change-transform"
        >
          <motion.div
            animate={{
              scale: focusedDevice === 'laptop' ? 1.03 : 1,
              y: focusedDevice === 'laptop' ? -10 : 0,
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            onClick={() => onOpenLightbox(images, 2, projectTitle)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenLightbox(images, 2, projectTitle);
              }
            }}
            className="w-full cursor-pointer will-change-transform group/laptop rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            role="button"
            tabIndex={0}
            aria-label={t.works.laptopAriaLabel}
          >
            <KitchenDispatchLaptopMockup works={t.works} />
          </motion.div>
        </motion.div>

        {/* DEVICE 2: TABLET (iPad Mockup - In-Restaurant Menu Catalog) */}
        {images[0] && (
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(images, 0, projectTitle);
            }}
            style={
              prefersReducedMotion || !isDesktop
                ? undefined
                : { x: p2TabletX, rotate: p2TabletRotate }
            }
            animate={{
              scale: focusedDevice === 'tablet' ? 1.05 : 1,
              y: focusedDevice === 'tablet' ? -12 : 0,
              zIndex: focusedDevice === 'tablet' ? 40 : 20,
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -10, scale: 1.03, zIndex: 40 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="absolute bottom-2 sm:bottom-4 left-0 sm:left-2 w-[41%] sm:w-[42%] aspect-[3/4] rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/60 cursor-pointer will-change-transform group/tablet"
            aria-label={t.works.tabletAriaLabel}
          >
            <div className="relative w-full h-full rounded-[0.9rem] sm:rounded-[1.2rem] overflow-hidden bg-black">
              {/* Tablet Front Camera */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black/60 border border-white/20 z-10" />
              <ResponsiveImg
                src={images[0].src}
                alt={images[0].title}
                sizes="240px"
                has640={false}
                className="w-full h-full object-cover object-top"
              />
              {/* Subtle Device Badge */}
              <div className="absolute bottom-1.5 inset-x-1.5 px-2 py-0.5 rounded bg-black/85 md:bg-black/75 md:backdrop-blur-sm border border-white/10 flex items-center justify-between text-[8px] sm:text-[9px] font-mono text-white opacity-0 group-hover/tablet:opacity-100 transition-opacity">
                <span className="truncate">{t.works.tabletBadgeLabel}</span>
                <ExternalLink size={10} className="shrink-0 text-[var(--accent)]" />
              </div>
            </div>
          </motion.button>
        )}

        {/* DEVICE 3: SMARTPHONE (iPhone Mockup - Customer App) */}
        {images[1] && (
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(images, 1, projectTitle);
            }}
            style={
              prefersReducedMotion || !isDesktop
                ? undefined
                : { x: p2PhoneX, rotate: p2PhoneRotate }
            }
            animate={{
              scale: focusedDevice === 'phone' ? 1.06 : 1,
              y: focusedDevice === 'phone' ? -14 : 0,
              zIndex: focusedDevice === 'phone' ? 40 : 30,
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -12, scale: 1.04, zIndex: 40 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="absolute bottom-0 sm:bottom-2 right-0 sm:right-2 w-[31%] sm:w-[32%] aspect-[9/19] rounded-[1.5rem] sm:rounded-[1.75rem] p-1.5 bg-[#1A222D] border border-[var(--hairline-strong)] shadow-2xl shadow-black/70 cursor-pointer will-change-transform group/phone"
            aria-label={t.works.phoneAriaLabel}
          >
            <div className="relative w-full h-full rounded-[1.2rem] sm:rounded-[1.4rem] overflow-hidden bg-black">
              {/* Dynamic Island */}
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 sm:w-10 h-2.5 rounded-full bg-black border border-white/10 z-20" />
              <ResponsiveImg
                src={images[1].src}
                alt={images[1].title}
                sizes="192px"
                has640={false}
                className="w-full h-full object-cover object-top"
              />
              {/* Home Indicator Bar */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-white/40 z-20" />
              {/* Subtle Device Badge */}
              <div className="absolute bottom-3 inset-x-1 px-1.5 py-0.5 rounded bg-black/85 md:bg-black/80 md:backdrop-blur-sm border border-white/10 flex items-center justify-between text-[7px] sm:text-[8px] font-mono text-white opacity-0 group-hover/phone:opacity-100 transition-opacity z-20">
                <span className="truncate">{t.works.phoneBadgeLabel}</span>
                <ExternalLink size={9} className="shrink-0 text-[var(--accent)]" />
              </div>
            </div>
          </motion.button>
        )}
      </div>
    </div>
  );
}
