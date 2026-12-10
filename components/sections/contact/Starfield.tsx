'use client';

import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';

interface DepthStar {
  x: number;
  y: number;
  layer: 0 | 1 | 2;
  r: number;
  speed: number;
  phase: number;
  tealTint: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
}

interface StarfieldProps {
  containerRef: React.RefObject<HTMLElement | null>;
  spawnMeteorRef: React.MutableRefObject<((fromX?: number, fromY?: number) => void) | null>;
  redrawStaticRef: React.MutableRefObject<(() => void) | null>;
  prefersReducedMotion: boolean;
  isCoarsePointer: boolean;
  scrollYProgress: MotionValue<number>;
}

/**
 * Full-Width Deep Starfield (3-Layer Z-Parallax & Meteors) Canvas 2D engine.
 * - Desktop: up to 160 stars, dpr <= 2, cursor parallax inertia + meteors.
 * - Coarse pointer (mobile/touch): <= 65 stars, dpr <= 1.5, scroll-driven vertical parallax (zero mouse listeners).
 * - Reduced motion: 1 static frame, zero requestAnimationFrame scheduling.
 */
export function Starfield({
  containerRef,
  spawnMeteorRef,
  redrawStaticRef,
  prefersReducedMotion,
  isCoarsePointer,
  scrollYProgress,
}: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isInView = false;
    let time = 0;
    let nextMeteorAt = 1.6;

    const mouse = { tx: 0, ty: 0, active: false };
    let smoothNormX = 0;
    let smoothNormY = 0;

    let stars: DepthStar[] = [];
    let meteors: Meteor[] = [];

    const initStars = () => {
      const count = isCoarsePointer
        ? Math.min(65, Math.max(36, Math.floor((width * height) / 15000)))
        : Math.min(160, Math.max(75, Math.floor((width * height) / 7500)));

      stars = Array.from({ length: count }, () => {
        const layer: 0 | 1 | 2 = Math.random() < 0.55 ? 0 : Math.random() < 0.78 ? 1 : 2;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          layer,
          r: layer === 0 ? 0.65 : layer === 1 ? 1.05 : 1.55,
          speed: layer === 0 ? 0.04 : layer === 1 ? 0.09 : 0.16,
          phase: Math.random() * Math.PI * 2,
          tealTint: layer === 2 && Math.random() < 0.5,
        };
      });
      meteors = [];
      canvas.dataset.starCount = String(stars.length);
    };

    const spawnMeteor = (fromX?: number, fromY?: number) => {
      if (prefersReducedMotion || width === 0 || height === 0) return;
      const startX = typeof fromX === 'number' ? fromX : width * (0.35 + Math.random() * 0.6);
      const startY = typeof fromY === 'number' ? fromY : height * (0.05 + Math.random() * 0.35);
      // Calm diagonal trajectory downward-left
      const angle = Math.PI * (0.76 + Math.random() * 0.12);
      const speed = 7.5 + Math.random() * 3.5;

      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 75 + Math.random() * 55,
        life: 1,
      });
    };

    spawnMeteorRef.current = spawnMeteor;

    const parallaxStrength: readonly [number, number, number] = [6, 16, 32];

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const baseRgb = '240, 247, 255';
      const accentRgb = '14, 165, 233';

      let targetNormX = 0;
      let targetNormY = 0;

      if (isCoarsePointer) {
        targetNormX = 0;
        targetNormY = prefersReducedMotion ? 0 : (scrollYProgress.get() - 0.5) * 1.4;
      } else {
        const hasTarget = mouse.active;
        const targetX = mouse.tx;
        const targetY = mouse.ty;
        targetNormX = hasTarget && width > 0 ? (targetX / width - 0.5) * 2 : 0;
        targetNormY = hasTarget && height > 0 ? (targetY / height - 0.5) * 2 : 0;
      }

      // Velvety inertia eases smoothly back to center when cursor leaves
      smoothNormX += (targetNormX - smoothNormX) * 0.06;
      smoothNormY += (targetNormY - smoothNormY) * 0.06;

      // Render 3 Z-depth parallax star layers
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];

        if (!prefersReducedMotion) {
          st.x -= st.speed;
          if (st.x < -40) st.x = width + 40;
        }

        const p = parallaxStrength[st.layer];
        const px = st.x - smoothNormX * p;
        const py = st.y - smoothNormY * p;
        const tw = 0.5 + Math.sin(time * (1 + st.layer * 0.5) + st.phase) * 0.5;
        const baseAlpha = st.layer === 0 ? 0.16 : st.layer === 1 ? 0.32 : 0.55;
        const alpha = baseAlpha * (0.65 + tw * 0.35);

        ctx.beginPath();
        ctx.arc(px, py, st.r, 0, Math.PI * 2);
        ctx.fillStyle = st.tealTint
          ? `rgba(${accentRgb}, ${Math.min(0.95, alpha * 1.25)})`
          : `rgba(${baseRgb}, ${alpha})`;
        ctx.fill();
      }

      // Rare ambient shooting stars
      if (!prefersReducedMotion && time > nextMeteorAt) {
        spawnMeteor();
        nextMeteorAt = time + 3.2 + Math.random() * 3.8;
      }

      // Advance & draw active 1px shooting stars
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.022;

        if (m.life <= 0) {
          meteors.splice(i, 1);
          continue;
        }

        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / norm) * m.len;
        const tailY = m.y - (m.vy / norm) * m.len;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(${accentRgb}, ${m.life * 0.9})`);
        grad.addColorStop(0.35, `rgba(${baseRgb}, ${m.life * 0.35})`);
        grad.addColorStop(1, `rgba(${baseRgb}, 0)`);

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb}, ${m.life})`;
        ctx.fill();
      }
    };

    redrawStaticRef.current = drawFrame;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = rect.width;
      const nextHeight = rect.height;
      if (nextWidth <= 0 || nextHeight <= 0) return;

      if (
        stars.length > 0 &&
        nextWidth === width &&
        Math.abs(nextHeight - height) <= 140
      ) {
        return;
      }

      const dpr = isCoarsePointer
        ? Math.min(window.devicePixelRatio || 1, 1.5)
        : Math.min(window.devicePixelRatio || 1, 2);
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.dataset.dpr = String(dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
      if (prefersReducedMotion) {
        drawFrame();
      }
    };

    resize();

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.active = true;
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    const tick = () => {
      if (!isInView) {
        rafId = null;
        return;
      }
      drawFrame();
      time += 0.016;
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) {
          if (!prefersReducedMotion && rafId === null) {
            rafId = requestAnimationFrame(tick);
          }
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    if (prefersReducedMotion) {
      drawFrame();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    if (!isCoarsePointer) {
      container.addEventListener('mousemove', onMouseMove);
      container.addEventListener('mouseleave', onMouseLeave);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      spawnMeteorRef.current = null;
      redrawStaticRef.current = null;
      observer.disconnect();
      resizeObserver.disconnect();
      if (!isCoarsePointer) {
        container.removeEventListener('mousemove', onMouseMove);
        container.removeEventListener('mouseleave', onMouseLeave);
      }
    };
  }, [
    prefersReducedMotion,
    isCoarsePointer,
    containerRef,
    spawnMeteorRef,
    redrawStaticRef,
    scrollYProgress,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none no-print"
    />
  );
}
