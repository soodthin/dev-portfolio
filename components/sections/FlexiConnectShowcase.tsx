'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { getAssetPath } from '@/lib/asset';
import { GithubIcon } from '@/components/ui/Icons';
import { TechIcon } from '@/components/ui/TechIcons';
import { ScrollDepthWrapper } from '@/components/motion/ScrollDepthWrapper';
import type { ProjectImage } from '@/types/portfolio';

const EASE_GLIDE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Variant 05 — Full Width Orbital Horizon Arc Coverflow (60fps GPU glide)
 * Giữ cố định toàn bộ thẻ ảnh trong DOM và cập nhật transform liên tục để lướt mượt dọc cung chân trời.
 */
function computeArcStyle(effectiveOff: number) {
  const s = effectiveOff < 0 ? -1 : 1;
  const a = Math.abs(effectiveOff);

  if (a <= 1) {
    return {
      transform: `translate3d(${(effectiveOff * 29).toFixed(2)}%, ${(-10 + a * 24).toFixed(1)}px, ${(38 - a * 110).toFixed(1)}px) rotateY(${(-effectiveOff * 16).toFixed(2)}deg) rotateZ(${(effectiveOff * 2.5).toFixed(2)}deg) scale(${(1 - a * 0.14).toFixed(3)})`,
      opacity: Number((1 - a * 0.35).toFixed(3)),
      zIndex: a < 0.5 ? 30 : 22,
      interactive: true,
    };
  }
  if (a <= 2) {
    const k = a - 1;
    return {
      transform: `translate3d(${(s * (29 + k * 18)).toFixed(2)}%, ${(14 + k * 24).toFixed(1)}px, ${(-72 - k * 88).toFixed(1)}px) rotateY(${(-s * (16 + k * 8)).toFixed(2)}deg) rotateZ(${(s * (2.5 + k * 2.5)).toFixed(2)}deg) scale(${(0.86 - k * 0.14).toFixed(3)})`,
      opacity: Number((0.65 - k * 0.38).toFixed(3)),
      zIndex: k < 0.5 ? 18 : 10,
      interactive: true,
    };
  }
  const k = Math.min(1, a - 2);
  return {
    transform: `translate3d(${(s * (47 + k * 12)).toFixed(2)}%, ${(38 + k * 20).toFixed(1)}px, ${(-160 - k * 62).toFixed(1)}px) rotateY(${(-s * (24 + k * 6)).toFixed(2)}deg) rotateZ(${(s * (5 + k * 2)).toFixed(2)}deg) scale(${(0.72 - k * 0.12).toFixed(3)})`,
    opacity: Number(Math.max(0, 0.27 * (1 - k)).toFixed(3)),
    zIndex: 2,
    interactive: false,
  };
}

function computeArcDot(index: number, ratio: number, total: number) {
  const arcT = Math.max(
    0.06,
    Math.min(0.94, 0.08 + ((index - ratio * 0.5) / Math.max(1, total - 1)) * 0.84)
  );
  const mt = 1 - arcT;
  return {
    dotX: mt * mt * 15 + 2 * mt * arcT * 600 + arcT * arcT * 1185,
    dotY: mt * mt * 132 + 2 * mt * arcT * 12 + arcT * arcT * 132,
  };
}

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

  const startXRef = useRef<number | null>(null);
  const dragRatioRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const skipClickRef = useRef(false);
  const skipClickTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dotRef = useRef<SVGGElement | null>(null);
  const mobileCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (skipClickTimerRef.current !== null) window.clearTimeout(skipClickTimerRef.current);
    };
  }, []);

  if (!project || images.length === 0) return null;
  const total = images.length;
  const cur = images[activeIndex];
  const step = (d: number) => setActiveIndex((prev) => (prev + d + total) % total);

  const prevLabel = lang === 'vi' ? 'Ảnh trước' : 'Previous screenshot';
  const nextLabel = lang === 'vi' ? 'Ảnh tiếp theo' : 'Next screenshot';

  const { dotX, dotY } = computeArcDot(activeIndex, 0, total);

  const applyDragStyles = (ratio: number, dragging: boolean) => {
    if (dotRef.current) {
      const nextDot = computeArcDot(activeIndex, ratio, total);
      dotRef.current.style.transform = `translate(${nextDot.dotX.toFixed(1)}px, ${nextDot.dotY.toFixed(1)}px)`;
      dotRef.current.style.transition =
        dragging || prefersReducedMotion
          ? 'none'
          : 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)';
    }

    images.forEach((_, idx) => {
      const el = cardRefs.current[idx];
      if (!el) return;
      let off = idx - activeIndex;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const st = computeArcStyle(off + ratio);
      el.style.transform = st.transform;
      el.style.opacity = String(st.opacity);
      el.style.zIndex = String(st.zIndex);
      el.style.pointerEvents = st.interactive ? 'auto' : 'none';
      el.style.willChange = dragging ? 'transform' : 'auto';
      el.style.transition =
        dragging || prefersReducedMotion
          ? 'border-color 180ms ease-out'
          : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out, border-color 220ms ease-out';
    });

    if (mobileCardRef.current) {
      const px = ratio * 120;
      mobileCardRef.current.style.transform =
        ratio === 0 ? 'translate3d(0px, 0, 0)' : `translate3d(${px.toFixed(1)}px, 0, 0)`;
      mobileCardRef.current.style.opacity =
        ratio === 0 ? '1' : String(Math.max(0.65, 1 - Math.abs(ratio) * 0.35).toFixed(3));
      mobileCardRef.current.style.willChange = dragging ? 'transform' : 'auto';
      mobileCardRef.current.style.transition =
        dragging || prefersReducedMotion
          ? 'none'
          : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out';
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startXRef.current = e.clientX;
    dragRatioRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null || prefersReducedMotion) return;
    const dx = e.clientX - startXRef.current;
    dragRatioRef.current = Math.max(-0.85, Math.min(0.85, dx / 280));
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        applyDragStyles(dragRatioRef.current, true);
      });
    }
  };

  const finishDrag = (clientX: number) => {
    if (startXRef.current === null) return;
    const dx = clientX - startXRef.current;
    startXRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragRatioRef.current = 0;
    applyDragStyles(0, false);

    if (Math.abs(dx) >= 8) {
      skipClickRef.current = true;
      if (skipClickTimerRef.current !== null) {
        window.clearTimeout(skipClickTimerRef.current);
      }
      skipClickTimerRef.current = window.setTimeout(() => {
        skipClickRef.current = false;
      }, 240);
    }

    if (Math.abs(dx) >= 42) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerCancel = () => {
    startXRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragRatioRef.current = 0;
    applyDragStyles(0, false);
  };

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
                title="FlexiConnect Web - Open Live System"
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

        {/* Bố cục 3 cột full-width: Chỉ số bên trái | Sân khấu Orbital Horizon | Thanh chọn & mô tả bên phải */}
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

            <div
              role="region"
              aria-roledescription="carousel"
              aria-label={project.title}
              tabIndex={0}
              onKeyDown={(e) => {
                const target = e.target as HTMLElement;
                const isButton = Boolean(target.closest('button'));
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  step(-1);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  step(1);
                } else if ((e.key === 'Enter' || e.key === ' ') && !isButton) {
                  e.preventDefault();
                  onOpenLightbox?.(images, activeIndex, project.title);
                }
              }}
              className="relative flex-1 min-w-0 order-1 lg:order-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {/* Mobile (<640px): Crisp 16:10 Swipeable Card Carousel + Pagination Indicator + 44x44px Controls */}
              <div className="sm:hidden">
                <div
                  style={{ touchAction: 'pan-y' }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => finishDrag(e.clientX)}
                  onPointerLeave={(e) => {
                    if (startXRef.current !== null) finishDrag(e.clientX);
                  }}
                  onPointerCancel={handlePointerCancel}
                  className="overflow-hidden rounded-[14px]"
                >
                  <div
                    ref={mobileCardRef}
                    onClick={() => {
                      if (skipClickRef.current) return;
                      onOpenLightbox?.(images, activeIndex, project.title);
                    }}
                    style={{
                      transform: 'translate3d(0px, 0, 0)',
                      opacity: 1,
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out',
                    }}
                    className="w-full aspect-[16/10] rounded-[14px] overflow-hidden border border-[var(--accent)]/60 bg-[var(--surface-1)] relative select-none cursor-pointer shadow-[var(--surface-shadow)]"
                  >
                    <Image
                      src={getAssetPath(cur.src)}
                      alt={cur.title}
                      fill
                      sizes="(max-width: 639px) 92vw, 600px"
                      unoptimized
                      priority={activeIndex === 0}
                      className="object-cover object-top select-none pointer-events-none"
                      style={{ imageRendering: '-webkit-optimize-contrast' }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={prevLabel}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>

                  <div aria-hidden="true" className="flex items-center justify-center gap-1.5 flex-wrap">
                    {images.map((img, idx) => (
                      <span
                        key={img.src}
                        className={`h-1.5 rounded-full transition-all duration-200 ${
                          idx === activeIndex
                            ? 'w-5 bg-[var(--accent)]'
                            : 'w-1.5 bg-[var(--hairline-strong)]'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={nextLabel}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Tablet & Desktop (>=640px): 3D Orbital Horizon Arc Coverflow + Non-Overlapping Controls */}
              <div className="hidden sm:block">
                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 1200 150"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-4 w-full h-32 opacity-70 overflow-visible"
                  >
                    <path
                      d="M 15 132 Q 600 12 1185 132"
                      fill="none"
                      stroke="var(--hairline-strong)"
                      strokeWidth="1"
                      strokeDasharray="4 8"
                    />
                    <g
                      ref={dotRef}
                      style={{
                        transform: `translate(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px)`,
                        transition: prefersReducedMotion
                          ? 'none'
                          : 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <circle r="7.5" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.55" />
                      <circle r="3" fill="var(--accent)" />
                    </g>
                  </svg>

                  <div
                    style={{ perspective: '1600px', touchAction: 'pan-y' }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={(e) => finishDrag(e.clientX)}
                    onPointerLeave={(e) => {
                      if (startXRef.current !== null) finishDrag(e.clientX);
                    }}
                    onPointerCancel={handlePointerCancel}
                    className="relative h-[430px] md:h-[490px] lg:h-[530px] overflow-hidden select-none cursor-grab active:cursor-grabbing"
                  >
                    {images.map((img, idx) => {
                      let off = idx - activeIndex;
                      if (off > total / 2) off -= total;
                      if (off < -total / 2) off += total;

                      const st = computeArcStyle(off);
                      const isFront = off === 0;

                      return (
                        <div
                          key={img.src}
                          ref={(el) => {
                            cardRefs.current[idx] = el;
                          }}
                          onClick={() => {
                            if (skipClickRef.current) return;
                            if (isFront) onOpenLightbox?.(images, idx, project.title);
                            else setActiveIndex(idx);
                          }}
                          style={{
                            transform: st.transform,
                            opacity: st.opacity,
                            zIndex: st.zIndex,
                            pointerEvents: st.interactive ? 'auto' : 'none',
                            transition: prefersReducedMotion
                              ? 'border-color 180ms ease-out'
                              : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out, border-color 220ms ease-out',
                          }}
                          className={`absolute inset-0 m-auto w-[80%] md:w-[74%] max-w-[880px] h-[86%] rounded-[14px] overflow-hidden border bg-[var(--surface-1)] cursor-pointer shadow-[var(--surface-shadow)] ${
                            isFront
                              ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                              : 'border-[var(--hairline-strong)]'
                          }`}
                        >
                          <Image
                            src={getAssetPath(img.src)}
                            alt={img.title}
                            fill
                            sizes="(max-width:1024px) 90vw, 1200px"
                            unoptimized
                            priority={idx === 0}
                            className="object-cover object-top select-none pointer-events-none"
                            style={{ imageRendering: '-webkit-optimize-contrast' }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={prevLabel}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>

                  <span
                    aria-hidden="true"
                    className="font-mono text-xs tabular-nums text-[var(--text-muted)] min-w-[56px] text-center"
                  >
                    {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={nextLabel}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-1)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-72 xl:w-80 shrink-0 order-3 lg:border-l lg:border-[var(--hairline)] lg:pl-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_GLIDE }}
                  className="space-y-2.5"
                >
                  <span className="font-mono text-xs sm:text-[13px] text-[var(--accent)] tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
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
      </article>
    </ScrollDepthWrapper>
  );
}
