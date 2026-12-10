'use client';

import React, { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { getAssetPath } from '@/lib/asset';
import { useIsMdUp } from '@/lib/hooks/useMediaQuery';
import { useDeviceCapabilities } from '@/lib/hooks/useCapabilities';

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useIsClient(): boolean {
  return useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
}

export function HeroBackdrop() {
  const isClient = useIsClient();
  const isMdUp = useIsMdUp();
  const { saveData, prefersReducedMotion } = useDeviceCapabilities();
  const [videoFallback, setVideoFallback] = useState(false);
  const [videoReadySrc, setVideoReadySrc] = useState<string | null>(null);

  const shouldPlayVideo = isClient && !prefersReducedMotion && !saveData && !videoFallback;
  const videoSrc = getAssetPath(
    isMdUp ? '/videos/hero-banner.mp4' : '/videos/hero-banner-mobile.mp4'
  );
  const posterSrc = getAssetPath(
    isMdUp ? '/images/hero-banner-poster.webp' : '/images/hero-banner-poster-mobile.webp'
  );
  const isVideoReady = videoReadySrc === videoSrc;

  const videoRef = useRef<HTMLVideoElement>(null);
  const isInViewRef = useRef(true);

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
    if (!vid || !shouldPlayVideo || !videoSrc) return;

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
  }, [shouldPlayVideo, videoSrc, attemptVideoPlay]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-6 sm:top-8 lg:top-10 h-[520px] sm:h-[580px] md:h-[640px] lg:h-[700px] z-0 overflow-hidden select-none"
    >
      <picture className="block w-full h-full">
        <source
          media="(max-width: 767px)"
          srcSet={getAssetPath('/images/hero-banner-poster-mobile.webp')}
          type="image/webp"
        />
        <img
          src={getAssetPath('/images/hero-banner-poster.webp')}
          alt=""
          fetchPriority="high"
          decoding="sync"
          className="w-full h-full object-cover object-center opacity-75 contrast-[1.06] saturate-[1.12]"
        />
      </picture>
      {shouldPlayVideo && (
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster={posterSrc}
          onCanPlay={(e) => {
            setVideoReadySrc(videoSrc);
            if (isInViewRef.current && e.currentTarget.paused) {
              attemptVideoPlay(e.currentTarget);
            }
          }}
          onPlaying={() => {
            setVideoReadySrc(videoSrc);
          }}
          onError={() => setVideoFallback(true)}
          onEnded={(e) => {
            e.currentTarget.currentTime = 0;
            attemptVideoPlay(e.currentTarget);
          }}
          className={`absolute inset-0 w-full h-full object-cover object-center contrast-[1.06] saturate-[1.12] transition-opacity duration-500 ${
            isVideoReady ? 'opacity-72' : 'opacity-0'
          }`}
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
  );
}
