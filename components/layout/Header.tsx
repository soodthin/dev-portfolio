'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Share2, Check, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { MagneticButton } from '@/components/motion/MagneticButton';

const CHAPTER_MAP: Record<string, { number: string; labelEn: string; labelVi: string }> = {
  summary: { number: '01', labelEn: 'Summary', labelVi: 'Tổng quan' },
  experience: { number: '02', labelEn: 'BW Industrial', labelVi: 'BW Industrial' },
  works: { number: '03', labelEn: 'Selected Works', labelVi: 'Dự án' },
  skills: { number: '04', labelEn: 'Technical Matrix', labelVi: 'Ma trận Công nghệ' },
  education: { number: '05', labelEn: 'Education', labelVi: 'Học vấn' },
  contact: { number: '06', labelEn: 'Contact', labelVi: 'Liên hệ' },
};

const CHAPTER_IDS = ['summary', 'experience', 'works', 'skills', 'education', 'contact'] as const;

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

export function Header() {
  const { data, lang, toggleLang, activeSection, t, showToast } =
    usePortfolio();
  const { scrollTo, stopScroll, startScroll } = useSmoothScroll();
  const [copiedShare, setCopiedShare] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const shareTimerRef = useRef<number | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const dismissMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    menuTriggerRef.current?.focus();
  }, []);

  // Scroll-lock, focus entry, focus trap, Escape, and >=1024px auto-close for mobile sheet
  useEffect(() => {
    if (!mobileMenuOpen) {
      startScroll();
      setBodyOverflow('');
      return;
    }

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
        dismissMobileMenu();
        return;
      }

      if (e.key === 'Tab') {
        const sheet = sheetRef.current;
        if (!sheet) return;
        const focusables = getFocusableElements(sheet);
        if (focusables.length === 0) {
          e.preventDefault();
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
        setMobileMenuOpen(false);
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
      startScroll();
      setBodyOverflow('');
    };
  }, [mobileMenuOpen, stopScroll, startScroll, dismissMobileMenu]);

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
    showToast(
      lang === 'vi'
        ? 'Đã sao chép liên kết hồ sơ vào bộ nhớ tạm'
        : 'Copied portfolio link to clipboard'
    );
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
    }
    shareTimerRef.current = window.setTimeout(() => {
      setCopiedShare(false);
    }, 2000);
  };

  const handleMobileChapterSelect = (id: string) => {
    setMobileMenuOpen(false);
    startScroll();
    setBodyOverflow('');
    scrollTo(`#${id}`, { offset: -64 });
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[46] pt-[env(safe-area-inset-top)] h-[calc(4rem+env(safe-area-inset-top))] bg-[var(--bg)]/75 backdrop-blur-md border-b border-[var(--hairline)] transition-colors">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Clean Brand Identity + Interactive Rolling Chapter Pill */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => scrollTo('#summary')}
              className="group text-left cursor-pointer flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              aria-label={lang === 'vi' ? 'Cuộn lên đầu trang' : 'Scroll to top'}
            >
              <span className="font-serif font-semibold text-base sm:text-xl tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-none whitespace-nowrap">
                {data.profile.name}
              </span>
            </button>

            <div className="hidden sm:inline-flex lg:hidden 2xl:inline-flex items-center overflow-hidden h-6">
              <AnimatePresence mode="wait" initial={false}>
                {activeSection === 'summary' ? (
                  <motion.div
                    key="role"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)] whitespace-nowrap"
                  >
                    <span
                      className="text-[var(--text-muted)]/50 select-none text-xs leading-none"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                    <span className="leading-none text-[var(--text-muted)] font-normal">
                      {t.header.role}
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center gap-2 pl-2.5 border-l border-[var(--hairline)] text-xs text-left whitespace-nowrap"
                  >
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                      {CHAPTER_MAP[activeSection]?.number || '01'}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {lang === 'vi'
                        ? CHAPTER_MAP[activeSection]?.labelVi
                        : CHAPTER_MAP[activeSection]?.labelEn}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Center (1024px–1535px): Compact Monospace 01–06 Chapter Nav */}
          <nav
            aria-label={lang === 'vi' ? 'Điều hướng chương' : 'Chapter navigation'}
            className="hidden lg:flex 2xl:hidden items-center gap-1"
          >
            {CHAPTER_IDS.map((id) => {
              const chapter = CHAPTER_MAP[id];
              const isActive = activeSection === id;
              const label = lang === 'vi' ? chapter.labelVi : chapter.labelEn;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(`#${id}`, { offset: -64 })}
                  aria-label={`${chapter.number} · ${label}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group relative inline-flex items-center justify-center px-2.5 py-1.5 rounded-full font-mono text-[11px] tabular-nums font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--accent-deep)] text-[var(--accent-cta-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <span>{chapter.number}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-full bg-[var(--surface-1)] border border-[var(--hairline)] text-[11px] font-sans font-medium whitespace-nowrap transition-all duration-150 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                    }`}
                  >
                    <span className="font-mono tabular-nums mr-1.5">{chapter.number}</span>· {label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLang}
              title={t.header.langTooltip}
              className="px-2.5 sm:px-3 py-1.5 rounded-full font-mono text-xs font-medium border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              aria-label="Toggle language"
            >
              <span className={lang === 'en' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                EN
              </span>
              <span className="opacity-30 mx-1">·</span>
              <span className={lang === 'vi' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                VI
              </span>
            </button>

            {/* Share Link */}
            <button
              type="button"
              onClick={handleShare}
              title={copiedShare ? t.header.shareCopied : t.header.shareTooltip}
              className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors hidden sm:inline-flex cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              aria-label={lang === 'vi' ? 'Chia sẻ liên kết hồ sơ' : 'Share portfolio'}
            >
              {copiedShare ? (
                <Check size={15} strokeWidth={1.75} className="text-[var(--accent)]" />
              ) : (
                <Share2 size={15} strokeWidth={1.75} />
              )}
            </button>

            {/* Primary CTA (AAA contrast) */}
            <MagneticButton strength={0.2} className="shrink-0">
              <button
                type="button"
                onClick={() => scrollTo('#contact')}
                className="px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-deep)] text-[var(--accent-cta-text)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {t.header.contactBtn}
              </button>
            </MagneticButton>

            {/* Mobile/Tablet Menu Trigger (<1024px) */}
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() =>
                mobileMenuOpen ? dismissMobileMenu() : setMobileMenuOpen(true)
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-chapter-sheet"
              aria-label={
                mobileMenuOpen
                  ? lang === 'vi'
                    ? 'Đóng menu điều hướng'
                    : 'Close navigation menu'
                  : lang === 'vi'
                    ? 'Mở menu điều hướng'
                    : 'Open navigation menu'
              }
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 inline-flex items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {mobileMenuOpen ? (
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Sibling Backdrop & Navigation Sheet (<1024px) rendered outside <header> so backdrop-blur-md never clips fixed positioning */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <React.Fragment key="mobile-navigation-overlay">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={dismissMobileMenu}
              aria-hidden="true"
              className="fixed inset-0 z-[42] lg:hidden bg-[#03060C]/70 backdrop-blur-sm no-print"
            />

            <motion.div
              id="mobile-chapter-sheet"
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label={lang === 'vi' ? 'Menu điều hướng chương' : 'Chapter navigation menu'}
              tabIndex={-1}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-[45] lg:hidden max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto bg-[var(--bg)]/95 backdrop-blur-xl border-b border-[var(--hairline)] pb-[env(safe-area-inset-bottom)] shadow-[0_20px_48px_rgba(0,0,0,0.55)] no-print focus:outline-none"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-3">
                {/* Sheet Header with Explicit Close Button */}
                <div className="flex items-center justify-between pb-2 border-b border-[var(--hairline)]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {lang === 'vi' ? 'Mục lục · 01–06' : 'Chapters · 01–06'}
                  </span>
                  <button
                    type="button"
                    onClick={dismissMobileMenu}
                    aria-label={lang === 'vi' ? 'Đóng menu điều hướng' : 'Close navigation menu'}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <X size={18} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                {/* 6 Chapter Links (#summary to #contact) */}
                <nav aria-label={lang === 'vi' ? 'Danh sách chương' : 'Chapter list'}>
                  <ul className="space-y-1">
                    {CHAPTER_IDS.map((id) => {
                      const chapter = CHAPTER_MAP[id];
                      const isActive = activeSection === id;
                      const label = lang === 'vi' ? chapter.labelVi : chapter.labelEn;

                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => handleMobileChapterSelect(id)}
                            aria-current={isActive ? 'true' : undefined}
                            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                              isActive
                                ? 'bg-[var(--surface-2)] border border-[var(--hairline-strong)] text-[var(--text)]'
                                : 'border border-transparent hover:bg-[var(--surface-1)] hover:border-[var(--hairline)] text-[var(--text-muted)] hover:text-[var(--text)]'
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
                </nav>

                {/* Sheet Utility Actions: Share Link + EN/VI Toggle */}
                <div className="pt-3 border-t border-[var(--hairline)] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-xs font-medium text-[var(--text)] inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    {copiedShare ? (
                      <>
                        <Check size={15} strokeWidth={2} className="text-[var(--accent)]" aria-hidden="true" />
                        <span className="text-[var(--accent)]">{t.header.shareCopied}</span>
                      </>
                    ) : (
                      <>
                        <Share2 size={15} strokeWidth={1.75} aria-hidden="true" />
                        <span>{t.header.shareTooltip}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleLang}
                    aria-label={t.header.langTooltip}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] font-mono text-xs font-medium text-[var(--text)] inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span className={lang === 'en' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                      EN
                    </span>
                    <span className="opacity-30">·</span>
                    <span className={lang === 'vi' ? 'text-[var(--accent)] font-semibold' : 'opacity-55'}>
                      VI
                    </span>
                    <span className="font-sans text-[var(--text-muted)] ml-1">
                      ({lang === 'en' ? 'Tiếng Việt' : 'English'})
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>
    </>
  );
}
