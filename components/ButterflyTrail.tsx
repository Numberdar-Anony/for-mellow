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
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let lastSpawn = 0;
    let count = 0;
    let rafId = 0;
    let lastNow = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // On-demand loop: sleeps at 0% CPU whenever no particles are active.
    const animate = (now: number) => {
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
        const alpha = (1 - t) * (p.isButterfly ? 0.85 : 0.72);
        p.x += p.vx + (p.isButterfly ? Math.sin(now * 0.008 + p.phase) * 0.5 : 0);
        p.y += p.vy;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = p.color;

        if (p.isButterfly) {
          const flap = Math.abs(Math.sin(now * 0.015 + p.phase)) * 0.75 + 0.25;
          const s = p.size;
          // Cheap halo pass (no expensive shadowBlur)
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(0, 0, s * 1.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.ellipse(-s * 0.42 * flap, -s * 0.16, s * 0.55 * flap, s * 0.36, -0.45, 0, Math.PI * 2);
          ctx.ellipse(-s * 0.3 * flap, s * 0.26, s * 0.36 * flap, s * 0.24, 0.45, 0, Math.PI * 2);
          ctx.ellipse(s * 0.42 * flap, -s * 0.16, s * 0.55 * flap, s * 0.36, 0.45, 0, Math.PI * 2);
          ctx.ellipse(s * 0.3 * flap, s * 0.26, s * 0.36 * flap, s * 0.24, -0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const s = p.size * (1 - t * 0.35);
          ctx.globalAlpha = alpha;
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

      if (particles.length > 0) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 55) return;
      lastSpawn = now;
      count++;

      if (particles.length > 28) particles.shift();

      const isButterfly = count % 7 === 0;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * (isButterfly ? 0.9 : 0.6),
        vy: isButterfly ? -0.65 - Math.random() * 0.55 : -0.3 - Math.random() * 0.45,
        life: 0,
        maxLife: isButterfly ? 1.35 + Math.random() * 0.4 : 0.65 + Math.random() * 0.35,
        size: isButterfly ? 7 + Math.random() * 3.5 : 2.5 + Math.random() * 2.2,
        isButterfly,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });

      if (!rafId) {
        lastNow = now;
        rafId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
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
