'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  isButterfly: boolean;
  phase: number;
  color: string;
}

const COLORS = ['#ffd0e1', '#fb7185', '#ffe8be', '#e4c8ff'];

export default function ButterflyTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Skip on reduced motion or touch-only devices so scrolling stays effortless
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = [];
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastSpawn = 0;
    let count = 0;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 36) return;
      lastSpawn = now;
      count++;

      // Cap total particles so canvas stays silky 60fps
      if (particles.length > 55) particles.shift();

      const isButterfly = count % 7 === 0;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * (isButterfly ? 0.9 : 0.6),
        vy: isButterfly ? -0.65 - Math.random() * 0.6 : -0.3 - Math.random() * 0.5,
        life: 0,
        maxLife: isButterfly ? 1.5 + Math.random() * 0.5 : 0.75 + Math.random() * 0.45,
        size: isButterfly ? 7 + Math.random() * 4 : 2.5 + Math.random() * 2.5,
        isButterfly,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastNow = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const t = p.life / p.maxLife;
        const alpha = (1 - t) * (p.isButterfly ? 0.85 : 0.7);
        p.x += p.vx + (p.isButterfly ? Math.sin(now * 0.008 + p.phase) * 0.5 : 0);
        p.y += p.vy;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.isButterfly ? 10 : 6;

        if (p.isButterfly) {
          const flap = Math.abs(Math.sin(now * 0.015 + p.phase)) * 0.75 + 0.25;
          const s = p.size;
          // Left wing
          ctx.beginPath();
          ctx.ellipse(-s * 0.42 * flap, -s * 0.16, s * 0.55 * flap, s * 0.36, -0.45, 0, Math.PI * 2);
          ctx.ellipse(-s * 0.3 * flap, s * 0.26, s * 0.36 * flap, s * 0.24, 0.45, 0, Math.PI * 2);
          // Right wing
          ctx.ellipse(s * 0.42 * flap, -s * 0.16, s * 0.55 * flap, s * 0.36, 0.45, 0, Math.PI * 2);
          ctx.ellipse(s * 0.3 * flap, s * 0.26, s * 0.36 * flap, s * 0.24, -0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Tiny 4-point diamond sparkle
          const s = p.size * (1 - t * 0.4);
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
          ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
          ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
          ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
          ctx.fill();
        }

        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    />
  );
}
