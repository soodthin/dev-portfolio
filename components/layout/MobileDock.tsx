'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowUp, Check, ChevronUp, FileDown, Mail, Share2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { CHAPTERS, CHAPTER_MAP, type ChapterId } from '@/lib/chapters';
import { getAssetPath } from '@/lib/asset';

interface MobileDockProps {
  hidden?: boolean;
}

function setBodyOverflow(value: string) {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = value;
  }
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = container.querySelectorAll<HTMLElement>(
    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  return Array.from(nodes).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0
  );
}

export function MobileDock({ hidden = false }: MobileDockProps) {
  const { data, lang, toggleLang, activeSection, t, showToast } = usePortfolio();
  const { scrollTo, stopScroll, startScroll } = useSmoothScroll();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const shareTimerRef = useRef<number | null>(null);
  const wasLockedRef = useRef(false);

  const isSheetVisible = !hidden && sheetOpen;

  const activeChapter = CHAPTER_MAP[activeSection as ChapterId] ?? CHAPTERS[0];
  const activeChapterLabel =
    lang === 'vi' ? activeChapter.labelVi : activeChapter.labelEn;

  const releaseScrollLock = useCallback(() => {
    if (wasLockedRef.current) {
      wasLockedRef.current = false;
      startScroll();
      setBodyOverflow('');
    }
  }, [startScroll]);

  const dismissSheet = useCallback(() => {
    setSheetOpen(false);
    releaseScrollLock();
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, [releaseScrollLock]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (hidden && sheetOpen) {
      setSheetOpen(false);
      releaseScrollLock();
    }
  }, [hidden, sheetOpen, releaseScrollLock]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isSheetVisible) {
      releaseScrollLock();
      return;
    }

    wasLockedRef.current = true;
    stopScroll();
    setBodyOverflow('hidden');

    const frameId = window.requestAnimationFrame(() => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const focusables = getFocusableElements(sheet);
      (focusables[0] ?? sheet).focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissSheet();
        return;
      }

      if (e.key === 'Tab') {
        const sheet = sheetRef.current;
        if (!sheet) return;
        const focusables = getFocusableElements(sheet);
        if (focusables.length === 0) {
          e.preventDefault();
          sheet.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !sheet.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !sheet.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const mql = window.matchMedia('(min-width: 1024px)');
    const handleViewportCheck = () => {
      if (mql.matches || window.innerWidth >= 1024) {
        setSheetOpen(false);
        releaseScrollLock();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    mql.addEventListener('change', handleViewportCheck);
    window.addEventListener('resize', handleViewportCheck, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      mql.removeEventListener('change', handleViewportCheck);
      window.removeEventListener('resize', handleViewportCheck);
      releaseScrollLock();
    };
  }, [isSheetVisible, stopScroll, releaseScrollLock, dismissSheet]);

  const handleChapterSelect = (id: ChapterId) => {
    setSheetOpen(false);
    releaseScrollLock();
    scrollTo(`#${id}`, { offset: -64 });
  };

  const handleContactAction = () => {
    setSheetOpen(false);
    releaseScrollLock();
    scrollTo('#contact', { offset: -20 });
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    let copied = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        // Clipboard API rejected; fall back to execCommand below
      }
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        copied = true;
      } catch {
        // Clipboard fallback unavailable
      }
    }

    if (!copied) return;

    setCopiedShare(true);
    showToast(t.mobileDock.shareToast);
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
    }
    shareTimerRef.current = window.setTimeout(() => {
      setCopiedShare(false);
    }, 2000);
  };

  if (hidden) {
    return null;
  }

  return (
    <>
      <nav
        aria-label={t.mobileDock.dockAriaLabel}
        className="fixed bottom-[calc(0.875rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[44] lg:hidden no-print max-w-[calc(100vw-1.5rem)]"
      >
        <div className="flex items-center gap-0.5 p-1 bg-[var(--surface-1)] md:bg-[var(--surface-1)]/90 md:backdrop-blur-md border border-[var(--hairline-strong)] shadow-[0_12px_36px_rgba(0,0,0,0.55)] rounded-full">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => (sheetOpen ? dismissSheet() : setSheetOpen(true))}
            aria-expanded={sheetOpen}
            aria-controls="mobile-dock-sheet"
            aria-label={t.mobileDock.openSheetLabel}
            className="min-h-[44px] px-3 sm:px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className="font-mono text-[11px] font-semibold tabular-nums text-[var(--accent)] shrink-0">
              {activeChapter.number}
            </span>
            <span className="text-[var(--text-muted)]/60 shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="truncate max-w-[9.5rem] sm:max-w-[13rem]">
              {activeChapterLabel}
            </span>
            <ChevronUp
              size={15}
              strokeWidth={2}
              aria-hidden="true"
              className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                sheetOpen ? 'rotate-180 text-[var(--accent)]' : ''
              }`}
            />
          </button>

          <span className="h-5 w-px bg-[var(--hairline)] shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleLang}
            aria-label={t.mobileDock.toggleLangAria}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-full inline-flex items-center justify-center font-mono text-[11px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className={lang === 'en' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
              EN
            </span>
            <span className="opacity-30 mx-0.5">/</span>
            <span className={lang === 'vi' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
              VI
            </span>
          </button>

          {showBackToTop && (
            <>
              <span className="h-5 w-px bg-[var(--hairline)] shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => scrollTo('#summary', { offset: 0 })}
                aria-label={t.mobileDock.backToTopAria}
                className="min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center text-[var(--text)] hover:text-[var(--accent)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {isSheetVisible && (
          <React.Fragment key="mobile-dock-overlay">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={dismissSheet}
              aria-hidden="true"
              className="fixed inset-0 z-[42] lg:hidden bg-[var(--bg)]/82 md:backdrop-blur-sm no-print"
            />

            <motion.div
              id="mobile-dock-sheet"
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-dock-sheet-title"
              tabIndex={-1}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 z-[45] lg:hidden bg-[var(--surface-1)] border-t border-[var(--hairline-strong)] rounded-t-2xl pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-4.5rem-env(safe-area-inset-top))] overflow-y-auto shadow-[0_-16px_48px_rgba(0,0,0,0.6)] no-print focus:outline-none"
            >
              <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-3.5 space-y-4">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--hairline)]">
                  <h2
                    id="mobile-dock-sheet-title"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]"
                  >
                    {t.mobileDock.sheetTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={dismissSheet}
                    aria-label={t.mobileDock.closeSheetLabel}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-2)]/70 hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <X size={18} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <ul className="space-y-1">
                  {CHAPTERS.map((chapter) => {
                    const isActive = activeSection === chapter.id;
                    const label = lang === 'vi' ? chapter.labelVi : chapter.labelEn;

                    return (
                      <li key={chapter.id}>
                        <button
                          type="button"
                          onClick={() => handleChapterSelect(chapter.id)}
                          aria-current={isActive ? 'true' : undefined}
                          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                            isActive
                              ? 'bg-[var(--surface-2)] border border-[var(--hairline-strong)] text-[var(--text)]'
                              : 'border border-transparent hover:bg-[var(--surface-2)]/60 hover:border-[var(--hairline)] text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`font-mono text-xs tabular-nums font-semibold shrink-0 ${
                                isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {chapter.number}
                            </span>
                            <span className="text-sm font-medium truncate">{label}</span>
                          </span>

                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-3 border-t border-[var(--hairline)] space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {t.mobileDock.quickActionsTitle}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href={getAssetPath(data.profile.resumeUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        setSheetOpen(false);
                        releaseScrollLock();
                      }}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-2)]/60 hover:border-[var(--hairline-strong)] text-xs font-medium text-[var(--text)] inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <FileDown size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>{t.mobileDock.downloadCv}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleContactAction}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent-deep)] text-[var(--accent-cta-text)] hover:brightness-110 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>{t.mobileDock.contact}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-2)]/60 hover:border-[var(--hairline-strong)] text-xs font-medium text-[var(--text)] inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      {copiedShare ? (
                        <>
                          <Check size={15} strokeWidth={2} className="text-[var(--accent)]" aria-hidden="true" />
                          <span className="text-[var(--accent)]">{t.mobileDock.shareCopied}</span>
                        </>
                      ) : (
                        <>
                          <Share2 size={15} strokeWidth={1.75} aria-hidden="true" />
                          <span>{t.mobileDock.shareLink}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleLang}
                      aria-label={t.mobileDock.toggleLangAria}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-2)]/60 hover:border-[var(--hairline-strong)] text-xs font-medium text-[var(--text)] inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span className="text-[var(--text-muted)]">{t.mobileDock.languageLabel}:</span>
                      <span className="font-mono">
                        <span className={lang === 'en' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                          EN
                        </span>
                        <span className="opacity-30 mx-1">·</span>
                        <span className={lang === 'vi' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                          VI
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>
    </>
  );
}
