'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectImage } from '@/types/portfolio';
import { getAssetPath } from '@/lib/asset';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from '@/components/ui/Icons';

interface ProjectLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: ProjectImage[];
  initialIndex?: number;
  projectTitle?: string;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectLightbox({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
  projectTitle = 'Project Showcase',
}: ProjectLightboxProps) {
  const { lang } = usePortfolio();
  const { stopScroll, startScroll } = useSmoothScroll();
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const pointerStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const didSwipeRef = useRef(false);
  const didSwipeTimerRef = useRef<number | null>(null);

  const isDialogActive = isOpen && images.length > 0;

  useEffect(() => {
    return () => {
      if (didSwipeTimerRef.current !== null) {
        window.clearTimeout(didSwipeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isDialogActive) {
      pointerStartRef.current = null;
      didSwipeRef.current = false;
      if (didSwipeTimerRef.current !== null) {
        window.clearTimeout(didSwipeTimerRef.current);
        didSwipeTimerRef.current = null;
      }
      return;
    }
    const clamped = Math.max(0, Math.min(initialIndex, images.length - 1));
    setCurrentIndex(clamped);
  }, [isDialogActive, initialIndex, images.length]);

  useEffect(() => {
    if (!isDialogActive) return;
    const previousOverflow = document.body.style.overflow;
    stopScroll();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      startScroll();
    };
  }, [isDialogActive, stopScroll, startScroll]);

  useEffect(() => {
    if (isDialogActive && !wasOpenRef.current) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (closeButtonRef.current) {
        closeButtonRef.current.focus({ preventScroll: true });
      } else {
        dialogRef.current?.focus({ preventScroll: true });
      }
    } else if (!isDialogActive && wasOpenRef.current) {
      wasOpenRef.current = false;
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
    }
  }, [isDialogActive]);

  const handleNext = useCallback(() => {
    if (images.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    if (images.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isDialogActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }

      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.getClientRects().length > 0);

        if (focusables.length === 0) {
          e.preventDefault();
          dialog.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;

        if (!active || !dialog.contains(active) || active === dialog || !focusables.includes(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDialogActive, onClose, handleNext, handlePrev]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    pointerStartRef.current = null;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (didSwipeTimerRef.current !== null) {
        window.clearTimeout(didSwipeTimerRef.current);
      }
      didSwipeTimerRef.current = window.setTimeout(() => {
        didSwipeRef.current = false;
        didSwipeTimerRef.current = null;
      }, 350);

      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartRef.current?.pointerId === e.pointerId) {
      pointerStartRef.current = null;
    }
  };

  const handleBackdropClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      if (didSwipeTimerRef.current !== null) {
        window.clearTimeout(didSwipeTimerRef.current);
        didSwipeTimerRef.current = null;
      }
      return;
    }
    onClose();
  };

  const safeIndex = images.length > 0 ? Math.max(0, Math.min(currentIndex, images.length - 1)) : 0;
  const currentImage = images[safeIndex];
  const caption = lang === 'vi' ? currentImage?.captionVi : currentImage?.captionEn;

  return (
    <AnimatePresence>
      {isDialogActive && currentImage && (
        <motion.div
          ref={dialogRef}
          key="project-lightbox-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={projectTitle}
          tabIndex={-1}
          onClick={handleBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#03060C]/95 backdrop-blur-md text-[#F3F0E8] select-none outline-none"
        >
          {/* Top Header Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between pt-[calc(0.75rem+env(safe-area-inset-top))] sm:pt-[calc(1rem+env(safe-area-inset-top))] pb-3 sm:pb-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 border-b border-white/10 z-10 shrink-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-xs text-[var(--accent)] px-2 py-0.5 border border-white/15 bg-white/5 shrink-0">
                {String(safeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
              <span className="font-serif text-lg tracking-tight text-white hidden sm:inline truncate">
                {projectTitle}
              </span>
              <span className="font-sans text-xs text-white/50 hidden md:inline truncate">
                — {currentImage.title}
              </span>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] px-3.5 py-2 flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-wider text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              aria-label="Close modal (Esc)"
            >
              <span>ESC</span>
              <XIcon size={14} />
            </button>
          </div>

          {/* Main Stage */}
          <div
            style={{ touchAction: 'pan-y' }}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="relative flex-1 min-h-0 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-0 p-4 sm:p-8 overflow-hidden"
          >
            {/* Current Image */}
            <div className="relative max-w-6xl max-h-[72vh] min-h-0 flex-1 w-full sm:flex-none sm:h-full flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={safeIndex}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="relative min-h-0 w-full max-h-full sm:h-full flex items-center justify-center"
                >
                  <Image
                    src={getAssetPath(currentImage.src)}
                    alt={currentImage.title || 'Project screenshot'}
                    width={1440}
                    height={900}
                    unoptimized
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                    className="w-auto h-auto max-w-full max-h-[52vh] sm:max-h-[68vh] object-contain border border-white/15 shadow-2xl"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Previous / Next Controls */}
            <div className="flex sm:contents items-center justify-center gap-4 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="sm:absolute sm:left-4 sm:top-1/2 sm:-translate-y-1/2 z-20 min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/90 text-white/70 hover:text-white border border-white/15 transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                aria-label="Previous screenshot (Left arrow)"
              >
                <ChevronLeftIcon size={22} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="sm:absolute sm:right-4 sm:top-1/2 sm:-translate-y-1/2 z-20 min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/90 text-white/70 hover:text-white border border-white/15 transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                aria-label="Next screenshot (Right arrow)"
              >
                <ChevronRightIcon size={22} />
              </button>
            </div>
          </div>

          {/* Bottom Drawer: Caption & Thumbnails */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-black/80 border-t border-white/10 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:pt-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 z-10 shrink-0"
          >
            <div className="max-w-2xl text-center md:text-left">
              <h4 className="font-serif text-sm font-semibold text-white">
                {currentImage.title}
              </h4>
              <p className="font-sans text-xs text-white/70 mt-0.5 leading-relaxed">
                {caption}
              </p>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className="min-w-[44px] min-h-[44px] p-1 flex-shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  aria-label={`Jump to screenshot ${idx + 1}`}
                >
                  <span
                    className={`relative block w-12 h-8 border transition-all overflow-hidden ${
                      safeIndex === idx
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/50 scale-105'
                        : 'border-white/20 opacity-50 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={getAssetPath(img.src)}
                      alt={img.title}
                      fill
                      unoptimized
                      draggable={false}
                      className="object-cover"
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
