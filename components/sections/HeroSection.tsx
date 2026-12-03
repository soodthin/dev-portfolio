'use client';

import React, { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { usePortfolio } from '@/components/providers/PortfolioProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { getAssetPath } from '@/lib/asset';
import { RollingCounter } from '@/components/motion/RollingCounter';
import { MagneticButton } from '@/components/motion/MagneticButton';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface NetworkInformationLike {
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function getNetworkConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

function subscribeIsMdUp(callback: () => void): () => void {
  const mql = window.matchMedia('(min-width: 768px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getIsMdUp(): boolean {
  return window.matchMedia('(min-width: 768px)').matches;
}

function useIsMdUp(): boolean {
  return useSyncExternalStore(subscribeIsMdUp, getIsMdUp, () => false);
}

function subscribeShouldPlayHeroVideo(callback: () => void): () => void {
  const rmMql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const conn = getNetworkConnection();
  rmMql.addEventListener('change', callback);
  conn?.addEventListener?.('change', callback);
  return () => {
    rmMql.removeEventListener('change', callback);
    conn?.removeEventListener?.('change', callback);
  };
}

function getShouldPlayHeroVideo(): boolean {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(getNetworkConnection()?.saveData);
  return !reducedMotion && !saveData;
}

function useShouldPlayHeroVideo(): boolean {
  return useSyncExternalStore(
    subscribeShouldPlayHeroVideo,
    getShouldPlayHeroVideo,
    () => false
  );
}

// Mask hòa tan mượt phần thân dưới của chân dung tách nền vào nền hố đen
const CUTOUT_BOTTOM_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to top, transparent 4%, rgba(0, 0, 0, 0.5) 18%, #000 38%)',
  maskImage:
    'linear-gradient(to top, transparent 4%, rgba(0, 0, 0, 0.5) 18%, #000 38%)',
};

function FramelessOrbitEclipseAvatar({
  avatarSrc,
  name,
}: {
  avatarSrc?: string;
  name: string;
}) {
  return (
    <div className="relative z-10 w-[250px] h-[250px] sm:w-[285px] sm:h-[285px] md:w-[315px] md:h-[315px] lg:w-[335px] lg:h-[335px] rounded-full cursor-default select-none p-1.5 border border-white/20 bg-white/[0.025] shadow-[0_0_55px_-12px_rgba(45,212,191,0.32),0_16px_40px_-14px_rgba(0,0,0,0.65)]">
      <div className="relative w-full h-full rounded-full overflow-hidden ring-1 ring-inset ring-white/10 bg-transparent">
        <div
          style={CUTOUT_BOTTOM_MASK_STYLE}
          className="relative w-full h-full pointer-events-none brightness-[0.95] contrast-[1.06] saturate-[0.94] drop-shadow-[0_0_24px_rgba(56,189,248,0.22)]"
        >
          <Image
            src={getAssetPath(avatarSrc || '/images/avatar-cutout.webp')}
            alt={name}
            fill
            sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 340px"
            priority
            unoptimized
            className="w-full h-full object-cover object-[50%_78%] scale-[1.28] origin-[50%_62%]"
          />
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const { data, t, lang, showToast } = usePortfolio();
  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();
  const isMdUp = useIsMdUp();
  const [videoFallback, setVideoFallback] = useState(false);
  const shouldPlayVideo =
    useShouldPlayHeroVideo() && prefersReducedMotion !== true && !videoFallback;

  const [bioOpen, setBioOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInViewRef = useRef(true);
  const copyTimerRef = useRef<number | null>(null);

  const attemptVideoPlay = useCallback((vid: HTMLVideoElement) => {
    try {
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') return;
          setVideoFallback(true);
        });
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setVideoFallback(true);
    }
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !shouldPlayVideo) return;

    if (isInViewRef.current) {
      attemptVideoPlay(vid);
    }

    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          attemptVideoPlay(vid);
        } else {
          vid.pause();
        }
      },
      { threshold: 0 }
    );

    observer.observe(vid);
    return () => observer.disconnect();
  }, [shouldPlayVideo, attemptVideoPlay]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const contentOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.5]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  const handleCopyEmail = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(data.profile.email);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = data.profile.email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopiedEmail(true);
      showToast(
        lang === 'vi'
          ? `Đã sao chép ${data.profile.email} vào bộ nhớ tạm`
          : `Copied ${data.profile.email} to clipboard`
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard access unavailable
    }
  };

  const roleHeadline =
    lang === 'vi'
      ? 'Kỹ sư Phần mềm & Tự động hóa FinTech'
      : 'Software Engineer & FinTech Automation';
  const readStoryLabel = lang === 'vi' ? 'Tiểu sử' : 'Background';

  return (
    <section
      id="summary"
      ref={sectionRef}
      className="relative bg-[var(--bg)] min-h-[calc(100svh-4rem)] flex flex-col justify-between pt-[calc(4rem+env(safe-area-inset-top))] sm:pt-[calc(5rem+env(safe-area-inset-top))] pb-8 md:pb-10 border-b border-[var(--hairline)] overflow-hidden"
    >
      {/* Atmospheric Deep Looping Video Banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 sm:top-8 lg:top-10 h-[520px] sm:h-[580px] md:h-[640px] lg:h-[700px] z-0 overflow-hidden select-none"
      >
        {shouldPlayVideo ? (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster={getAssetPath('/images/hero-banner-poster.webp')}
            onCanPlay={(e) => {
              if (isInViewRef.current && e.currentTarget.paused) {
                attemptVideoPlay(e.currentTarget);
              }
            }}
            onError={() => setVideoFallback(true)}
            onEnded={(e) => {
              e.currentTarget.currentTime = 0;
              attemptVideoPlay(e.currentTarget);
            }}
            className="w-full h-full object-cover object-center opacity-72 contrast-[1.06] saturate-[1.12]"
          >
            <source src={getAssetPath('/videos/hero-banner.mp4')} type="video/mp4" />
          </video>
        ) : (
          <Image
            src={getAssetPath('/images/hero-banner-poster.webp')}
            alt=""
            fill
            sizes="100vw"
            priority
            unoptimized
            className="w-full h-full object-cover object-center blur-[1px] opacity-75 contrast-[1.06] saturate-[1.12]"
          />
        )}
        {/* Subtle edge & bottom dissolve into abyssal void [--bg] keeping the cosmic arc crisp */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 88% 72% at 50% 34%, transparent 38%, rgba(3, 6, 12, 0.56) 78%, var(--bg) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, var(--bg) 0%, rgba(3, 6, 12, 0.35) 6%, transparent 20%, transparent 56%, rgba(3, 6, 12, 0.80) 82%, var(--bg) 99%)',
          }}
        />
      </div>

      <motion.div
        style={prefersReducedMotion || !isMdUp ? undefined : { scale: contentScale, opacity: contentOpacity, y: contentY }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:will-change-transform w-full"
      >
        <div className="flex flex-col items-center pt-1 pb-4">
          <FramelessOrbitEclipseAvatar
            avatarSrc={getAssetPath(data.profile.avatarUrl)}
            name={data.profile.name}
          />

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            style={{
              textShadow: '0 4px 24px rgba(0, 0, 0, 0.72), 0 1px 3px rgba(0, 0, 0, 0.85)',
            }}
            className="relative z-30 -mt-[50px] sm:-mt-[64px] md:-mt-[76px] lg:-mt-[84px] text-center font-serif font-bold text-[40px] sm:text-[60px] md:text-[76px] lg:text-[82px] leading-[0.98] tracking-[-0.03em] px-2 text-[var(--text)] select-none"
          >
            {data.profile.name}
          </motion.h1>

          <div className="w-full h-px mt-3 bg-white/20" role="separator" />

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
            style={{
              textShadow: '0 2px 14px rgba(0, 0, 0, 0.92), 0 1px 3px rgba(0, 0, 0, 0.95)',
            }}
            className="mt-2.5 text-center text-base sm:text-xl font-medium tracking-[-0.01em] text-[var(--text)]/90"
          >
            {roleHeadline}
          </motion.p>
        </div>

        {/* ================================================================= */}
        {/* 2. EDITORIAL STATEMENT & ACTIONS / BIO TRANSITION                 */}
        {/* ================================================================= */}
        <div
          className="py-7 sm:py-8 border-t border-white/23 w-full"
          style={isMdUp ? { perspective: 1400 } : undefined}
        >
          {isMdUp ? (
            <motion.div
              animate={{ rotateX: bioOpen ? 180 : 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                ease: EASE_OUT,
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className="grid w-full"
            >
              {/* Front Face: Editorial Statement & Actions */}
              <div
                aria-hidden={bioOpen}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className={`col-start-1 row-start-1 flex flex-col justify-between ${
                  bioOpen ? 'pointer-events-none select-none' : ''
                }`}
              >
                <p className="text-base sm:text-lg lg:text-[19px] text-[var(--text-muted)] leading-[1.75] w-full">
                  {lang === 'vi' ? (
                    <>
                      Kỹ sư Khoa học Máy tính năm cuối chuyên sâu về{' '}
                      <strong className="font-semibold text-[var(--text)]">hệ thống full-stack</strong>,{' '}
                      <strong className="font-semibold text-[var(--text)]">đường ống tự động hóa tài chính</strong> và{' '}
                      <strong className="font-semibold text-[var(--text)]">backend RESTful chịu tải cao</strong>.
                      Thành thạo Java, Python, TypeScript, Spring Boot, FastAPI và React.
                    </>
                  ) : (
                    <>
                      Final-year Computer Science engineer specializing in{' '}
                      <strong className="font-semibold text-[var(--text)]">full-stack systems</strong>,{' '}
                      <strong className="font-semibold text-[var(--text)]">automated financial pipelines</strong>, and{' '}
                      <strong className="font-semibold text-[var(--text)]">high-concurrency RESTful backends</strong>.
                      Experienced with Java, Python, TypeScript, Spring Boot, FastAPI, and React.
                    </>
                  )}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 pt-0.5 no-print">
                  {data.profile.aboutParagraphs.length > 0 && (
                    <button
                      type="button"
                      tabIndex={bioOpen ? -1 : 0}
                      onClick={() => setBioOpen(true)}
                      aria-expanded={bioOpen}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>{readStoryLabel}</span>
                      <span aria-hidden="true" className="font-mono">+</span>
                    </button>
                  )}

                  <button
                    type="button"
                    tabIndex={bioOpen ? -1 : 0}
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[var(--text)] underline decoration-transparent hover:decoration-current underline-offset-4 transition-colors duration-150 cursor-pointer"
                    title={lang === 'vi' ? 'Sao chép email' : 'Copy email address'}
                  >
                    <span>{data.profile.email}</span>
                    {copiedEmail && (
                      <span className="inline-flex items-center gap-1 text-[var(--accent)] font-mono text-xs">
                        <Check size={13} strokeWidth={2} />
                        <span>({t.contact.emailCopied})</span>
                      </span>
                    )}
                  </button>

                  <MagneticButton strength={0.18}>
                    <button
                      type="button"
                      tabIndex={bioOpen ? -1 : 0}
                      onClick={() => scrollTo('#experience', { offset: -64 })}
                      className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-md bg-[var(--text)] text-[var(--bg)] hover:opacity-90 text-sm font-semibold transition-opacity duration-150 cursor-pointer"
                    >
                      <span>{lang === 'vi' ? 'Kinh nghiệm làm việc' : 'Work Experience'}</span>
                      <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </MagneticButton>
                </div>
              </div>

              {/* Back Face: Background Story */}
              {data.profile.aboutParagraphs.length > 0 && (
                <div
                  aria-hidden={!bioOpen}
                  style={{
                    transform: 'rotateX(180deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                  className={`col-start-1 row-start-1 flex flex-col justify-between ${
                    !bioOpen ? 'pointer-events-none select-none' : ''
                  }`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8 w-full">
                    {data.profile.aboutParagraphs.map((para, idx) => (
                      <p key={idx} className="text-sm text-[var(--text-muted)] leading-[1.7]">
                        {para}
                      </p>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-0.5 no-print">
                    <button
                      type="button"
                      tabIndex={bioOpen ? 0 : -1}
                      onClick={() => setBioOpen(false)}
                      aria-expanded={bioOpen}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>{readStoryLabel}</span>
                      <span aria-hidden="true" className="font-mono">−</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {!bioOpen || data.profile.aboutParagraphs.length === 0 ? (
                <motion.div
                  key="hero-bio-front"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
                  className="flex flex-col justify-between"
                >
                  <p className="text-base sm:text-lg text-[var(--text-muted)] leading-[1.75] w-full">
                    {lang === 'vi' ? (
                      <>
                        Kỹ sư Khoa học Máy tính năm cuối chuyên sâu về{' '}
                        <strong className="font-semibold text-[var(--text)]">hệ thống full-stack</strong>,{' '}
                        <strong className="font-semibold text-[var(--text)]">đường ống tự động hóa tài chính</strong> và{' '}
                        <strong className="font-semibold text-[var(--text)]">backend RESTful chịu tải cao</strong>.
                        Thành thạo Java, Python, TypeScript, Spring Boot, FastAPI và React.
                      </>
                    ) : (
                      <>
                        Final-year Computer Science engineer specializing in{' '}
                        <strong className="font-semibold text-[var(--text)]">full-stack systems</strong>,{' '}
                        <strong className="font-semibold text-[var(--text)]">automated financial pipelines</strong>, and{' '}
                        <strong className="font-semibold text-[var(--text)]">high-concurrency RESTful backends</strong>.
                        Experienced with Java, Python, TypeScript, Spring Boot, FastAPI, and React.
                      </>
                    )}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-0.5 no-print">
                    {data.profile.aboutParagraphs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setBioOpen(true)}
                        aria-expanded={bioOpen}
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer"
                      >
                        <span>{readStoryLabel}</span>
                        <span aria-hidden="true" className="font-mono">+</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[var(--text)] underline decoration-transparent hover:decoration-current underline-offset-4 transition-colors duration-150 cursor-pointer"
                      title={lang === 'vi' ? 'Sao chép email' : 'Copy email address'}
                    >
                      <span>{data.profile.email}</span>
                      {copiedEmail && (
                        <span className="inline-flex items-center gap-1 text-[var(--accent)] font-mono text-xs">
                          <Check size={13} strokeWidth={2} />
                          <span>({t.contact.emailCopied})</span>
                        </span>
                      )}
                    </button>

                    <MagneticButton strength={0.18}>
                      <button
                        type="button"
                        onClick={() => scrollTo('#experience', { offset: -64 })}
                        className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-md bg-[var(--text)] text-[var(--bg)] hover:opacity-90 text-sm font-semibold transition-opacity duration-150 cursor-pointer"
                      >
                        <span>{lang === 'vi' ? 'Kinh nghiệm làm việc' : 'Work Experience'}</span>
                        <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </MagneticButton>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="hero-bio-back"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
                  className="flex flex-col justify-between"
                >
                  <div className="grid grid-cols-1 gap-4 w-full">
                    {data.profile.aboutParagraphs.map((para, idx) => (
                      <p key={idx} className="text-sm text-[var(--text-muted)] leading-[1.7]">
                        {para}
                      </p>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-0.5 no-print">
                    <button
                      type="button"
                      onClick={() => setBioOpen(false)}
                      aria-expanded={bioOpen}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:text-[var(--text)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>{readStoryLabel}</span>
                      <span aria-hidden="true" className="font-mono">−</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* ================================================================= */}
        {/* 3. KEY METRICS STRIP (SWISS GRID)                                 */}
        {/* ================================================================= */}
        <div
          aria-label="Key metrics"
          className="border-t border-[var(--hairline)] py-5 sm:py-6.5"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8">
            {data.metrics.map((item, index) => {
              const targetSection = index < 2 ? '#experience' : '#works';
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollTo(targetSection, { offset: -64 })}
                  className={`text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                    index > 0 ? 'md:border-l md:pl-8 border-[var(--hairline)]' : ''
                  } ${
                    index % 2 === 1 ? 'border-l pl-6 md:pl-8 border-[var(--hairline)]' : 'pr-4'
                  }`}
                >
                  <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    <RollingCounter value={item.value} suffix={item.suffix} />
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] group-hover:text-[var(--text)] transition-colors">
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
