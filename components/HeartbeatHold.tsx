'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';
const HOLD_MS = 3000;

export default function HeartbeatHold() {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [unlocked, setUnlocked] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holdingRef = useRef(false);
  const progressRef = useRef(0);
  const unlockedRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    holdingRef.current = holding;
  }, [holding]);

  useEffect(() => {
    unlockedRef.current = unlocked;
  }, [unlocked]);

  // Animated ECG pulse wave + hold progress loop (pauses completely when offscreen)
  useEffect(() => {
    const section = sectionRef.current;
    let rafId = 0;
    let last = performance.now();
    let phase = 0;

    const drawFrame = (dt: number) => {
      if (!unlockedRef.current) {
        if (holdingRef.current) {
          progressRef.current = Math.min(1, progressRef.current + (dt * 1000) / HOLD_MS);
          if (progressRef.current >= 1) {
            unlockedRef.current = true;
            holdingRef.current = false;
            setHolding(false);
            setUnlocked(true);
            setProgress(1);
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              try {
                navigator.vibrate([45, 50, 85]);
              } catch {
                // ignore
              }
            }
          } else {
            setProgress(progressRef.current);
          }
        } else if (progressRef.current > 0) {
          progressRef.current = Math.max(0, progressRef.current - dt * 0.7);
          setProgress(progressRef.current);
        }
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const mid = h / 2;
      const p = progressRef.current;
      const speed = 1.6 + p * 3.4 + (unlockedRef.current ? 1.2 : 0);
      const amp = 10 + p * 28 + (unlockedRef.current ? 10 : 0);

      phase += dt * speed;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 190, 215, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      const buildWave = () => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const nx = (x / w) * 3.0 + phase;
          const frac = nx - Math.floor(nx);
          let beat = 0;
          if (frac > 0.14 && frac < 0.22) {
            beat = Math.sin(((frac - 0.14) / 0.08) * Math.PI) * 0.28;
          } else if (frac > 0.28 && frac < 0.34) {
            beat = -Math.sin(((frac - 0.28) / 0.06) * Math.PI) * 0.36;
          } else if (frac > 0.34 && frac < 0.42) {
            beat = Math.sin(((frac - 0.34) / 0.08) * Math.PI) * 1.0;
          } else if (frac > 0.42 && frac < 0.49) {
            beat = -Math.sin(((frac - 0.42) / 0.07) * Math.PI) * 0.58;
          } else if (frac > 0.56 && frac < 0.68) {
            beat = Math.sin(((frac - 0.56) / 0.12) * Math.PI) * 0.25;
          }
          const edgeFade = Math.sin((x / w) * Math.PI);
          const y = mid - beat * amp * edgeFade;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      // Dual-stroke glow (much faster than canvas shadowBlur)
      buildWave();
      ctx.strokeStyle =
        p > 0.6 || unlockedRef.current ? 'rgba(251, 191, 36, 0.22)' : 'rgba(244, 63, 94, 0.22)';
      ctx.lineWidth = 7;
      ctx.stroke();

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(244, 63, 94, 0.0)');
      grad.addColorStop(0.25, 'rgba(251, 113, 133, 0.65)');
      grad.addColorStop(0.5, p > 0.6 || unlockedRef.current ? 'rgba(255, 224, 185, 0.98)' : 'rgba(255, 206, 226, 0.95)');
      grad.addColorStop(0.75, 'rgba(251, 113, 133, 0.65)');
      grad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

      buildWave();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    };

    const tick = (now: number) => {
      if (!visibleRef.current) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !rafId) {
          last = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    if (section) io.observe(section);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, []);

  const bpm = Math.round(72 + progress * 62);
  const ringRadius = 60;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - progress);

  const startHold = () => {
    if (unlocked) return;
    setHolding(true);
  };

  const endHold = () => {
    setHolding(false);
  };

  const handleReset = () => {
    progressRef.current = 0;
    unlockedRef.current = false;
    setProgress(0);
    setUnlocked(false);
    setHolding(false);
  };

  return (
    <section
      id="heartbeat"
      ref={sectionRef}
      className="relative my-24 sm:my-32 z-10 max-w-4xl mx-auto w-full px-4 scroll-mt-24"
    >
      <div
        className="relative rounded-3xl overflow-hidden border border-rose-400/25 p-8 sm:p-12 text-center shadow-[0_0_90px_rgba(244,63,94,0.12)] transition-shadow duration-500"
        style={{
          background:
            progress > 0.6 || unlocked
              ? 'radial-gradient(ellipse 68% 60% at 50% 48%, #381226 0%, #170815 55%, #07030a 100%)'
              : 'radial-gradient(ellipse 68% 60% at 50% 48%, #240d1d 0%, #110612 55%, #07030a 100%)',
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-300/20 bg-rose-500/10 backdrop-blur-md mb-4">
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-rose-200/90">
            Hold My Heart
          </span>
        </div>

        <h2
          className="text-3xl sm:text-5xl text-[#fff4f8] font-medium tracking-tight mb-2"
          style={{ fontFamily: SERIF_STACK }}
        >
          What You Do To My <span className="italic text-[#ffd0e1]">Pulse</span>
        </h2>
        <p className="text-xs sm:text-sm text-neutral-300/75 max-w-md mx-auto font-light mb-8">
          Press and hold the glowing heart for three seconds to unlock a tiny secret.
        </p>

        {/* Live Pulse / ECG Canvas */}
        <div className="mx-auto max-w-xl mb-6">
          <canvas
            ref={canvasRef}
            width={620}
            height={110}
            className="w-full h-[88px] sm:h-[106px] block"
          />
          <div className="mt-1 text-[11px] font-mono tracking-[0.2em] uppercase text-rose-300/80 tabular-nums">
            {unlocked ? '134 BPM • Completely Yours' : `${bpm} BPM`}
          </div>
        </div>

        {/* Holdable Heart Ring Button */}
        <div className="relative mx-auto w-36 h-36 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={ringRadius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="4"
            />
            <circle
              cx="70"
              cy="70"
              r={ringRadius}
              fill="none"
              stroke={unlocked ? '#fde68a' : '#fb7185'}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
            />
          </svg>

          <motion.button
            type="button"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') startHold();
            }}
            onKeyUp={endHold}
            aria-label="Hold my heart to reveal secret message"
            animate={
              holding || unlocked
                ? { scale: [1, 1.12, 1] }
                : { scale: [1, 1.04, 1] }
            }
            transition={{
              repeat: Infinity,
              duration: holding ? 0.45 : unlocked ? 0.72 : 1.1,
              ease: 'easeInOut',
            }}
            className={`relative w-24 h-24 rounded-full border flex items-center justify-center select-none touch-none cursor-pointer transition-colors ${
              unlocked
                ? 'bg-gradient-to-br from-rose-400 via-rose-500 to-amber-400 border-amber-200/80 shadow-[0_0_50px_rgba(251,191,36,0.5)]'
                : holding
                ? 'bg-gradient-to-br from-rose-500 to-rose-700 border-rose-200/80 shadow-[0_0_45px_rgba(244,63,94,0.65)]'
                : 'bg-gradient-to-br from-rose-500/80 to-rose-700/80 border-rose-300/40 shadow-[0_0_28px_rgba(244,63,94,0.35)]'
            }`}
          >
            <Heart className="w-10 h-10 text-white fill-white drop-shadow" />
          </motion.button>
        </div>

        {/* Secret Unlocked Note */}
        <div className="mt-8 min-h-[76px] flex flex-col items-center justify-center gap-3">
          <AnimatePresence mode="wait">
            {unlocked ? (
              <motion.div
                key="secret"
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-lg rounded-2xl bg-[#1a0918]/85 border border-amber-200/35 px-6 py-4 backdrop-blur-xl shadow-2xl"
              >
                <p
                  className="text-xl sm:text-2xl italic text-[#fff0d9] leading-relaxed"
                  style={{ fontFamily: SERIF_STACK }}
                >
                  &ldquo;You don&apos;t even have to say a word — one look at you, Mellow, and it literally skips straight to this speed every single time.&rdquo;
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-rose-200/75 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Hold Again</span>
                </button>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs font-mono uppercase tracking-[0.2em] text-rose-200/60"
              >
                {holding ? 'Keep holding...' : 'Press & hold the heart'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
