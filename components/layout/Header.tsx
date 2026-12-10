'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Share2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { CHAPTERS, CHAPTER_MAP, type ChapterId } from '@/lib/chapters';

export function Header() {
  const { data, lang, toggleLang, activeSection, t, showToast } =
    usePortfolio();
  const { scrollTo } = useSmoothScroll();
  const [copiedShare, setCopiedShare] = useState(false);

  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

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

  return (
    <header className="fixed top-0 left-0 right-0 z-[46] pt-[env(safe-area-inset-top)] h-[calc(4rem+env(safe-area-inset-top))] bg-[var(--bg)]/95 md:bg-[var(--bg)]/75 md:backdrop-blur-md border-b border-[var(--hairline)] transition-colors">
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
                      {CHAPTER_MAP[activeSection as ChapterId]?.number || '01'}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {lang === 'vi'
                        ? CHAPTER_MAP[activeSection as ChapterId]?.headerLabelVi
                        : CHAPTER_MAP[activeSection as ChapterId]?.headerLabelEn}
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
            {CHAPTERS.map((chapter) => {
              const isActive = activeSection === chapter.id;
              const label = lang === 'vi' ? chapter.headerLabelVi : chapter.headerLabelEn;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => scrollTo(`#${chapter.id}`, { offset: -64 })}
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
            {/* Language Switcher (Desktop >=1024px; mobile uses MobileDock) */}
            <button
              type="button"
              onClick={toggleLang}
              title={t.header.langTooltip}
              className="hidden lg:inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-full font-mono text-xs font-medium border border-[var(--hairline)] bg-[var(--surface-1)] hover:border-[var(--hairline-strong)] text-[var(--text)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
          </div>
        </div>
      </header>
  );
}
