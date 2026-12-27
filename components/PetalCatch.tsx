'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';

const NAME_LETTERS = ['R', 'I', 'T', 'U'] as const;

interface PetalWord {
  id: number;
  word: string;
  sub: string;
  leftPct: number;
  duration: number;
  delay: number;
  drift: number;
  size: number;
  rotate: number;
}

const PETAL_WORDS: PetalWord[] = [
  { id: 1, word: 'Calm', sub: 'Your softest energy slows everything down', leftPct: 12, duration: 10.5, delay: 0, drift: 26, size: 1.0, rotate: -22 },
  { id: 2, word: 'Warm', sub: 'Like sunlight inside a quiet room', leftPct: 26, duration: 12.2, delay: 1.8, drift: -28, size: 1.12, rotate: 18 },
  { id: 3, word: 'Grace', sub: 'Saree, kurti, or everyday simplicity', leftPct: 40, duration: 9.8, delay: 3.1, drift: 30, size: 0.96, rotate: -14 },
  { id: 4, word: 'Goofy', sub: 'Butterfly filters & thumbs-up snaps', leftPct: 54, duration: 11.4, delay: 0.9, drift: -24, size: 1.06, rotate: 28 },
  { id: 5, word: 'Mellow', sub: 'The whole reason your nickname fits', leftPct: 68, duration: 12.8, delay: 2.5, drift: 22, size: 1.15, rotate: -30 },
  { id: 6, word: 'Radiant', sub: 'Especially in candid cafe smiles', leftPct: 82, duration: 10.2, delay: 4.0, drift: -26, size: 1.02, rotate: 14 },
  { id: 7, word: 'Real', sub: 'Unfiltered & completely yourself', leftPct: 20, duration: 13.0, delay: 5.2, drift: 28, size: 0.95, rotate: 20 },
  { id: 8, word: 'Soft', sub: 'Gentle heart, unforgettable vibe', leftPct: 60, duration: 11.0, delay: 6.1, drift: -22, size: 1.08, rotate: -18 },
];

export default function PetalCatch() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [caughtIds, setCaughtIds] = useState<number[]>([]);
  const [lastCaught, setLastCaught] = useState<PetalWord | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '120px', threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const unlockedCount = Math.min(NAME_LETTERS.length, caughtIds.length);
  const completed = unlockedCount >= NAME_LETTERS.length;

  const handleCatch = (petal: PetalWord) => {
    setLastCaught(petal);
    setCaughtIds((prev) => (prev.includes(petal.id) ? prev : [...prev, petal.id]));
  };

  const handleReset = () => {
    setCaughtIds([]);
    setLastCaught(null);
  };

  return (
    <section
      id="petals"
      ref={sectionRef}
      className="relative my-24 sm:my-32 z-10 max-w-5xl mx-auto w-full px-4 scroll-mt-24"
    >
      <div
        className="relative rounded-3xl overflow-hidden border border-rose-400/20 p-6 sm:p-10 shadow-[0_0_80px_rgba(244,114,182,0.10)]"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 25%, #2a1026 0%, #140814 55%, #070309 100%)',
        }}
      >
        <div className="relative z-10 text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-300/20 bg-rose-500/10 backdrop-blur-md mb-4">
            <Sparkles className="w-3.5 h-3.5 text-rose-300" />
            <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-rose-200/90">
              Catch A Petal
            </span>
          </div>
          <h2
            className="text-3xl sm:text-5xl text-[#fff4f8] font-medium tracking-tight mb-2"
            style={{ fontFamily: SERIF_STACK }}
          >
            Words That Feel Like <span className="italic text-[#ffd0e1]">You</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300/75 max-w-md mx-auto font-light">
            Tap any falling rose petal to reveal a word about you. Catch four petals to bloom your name.
          </p>

          {/* R - I - T - U Unlock Track */}
          <div className="mt-5 flex items-center justify-center gap-3">
            {NAME_LETTERS.map((letter, idx) => {
              const lit = idx < unlockedCount;
              return (
                <motion.div
                  key={letter}
                  animate={
                    lit
                      ? { scale: [1, 1.18, 1], opacity: 1 }
                      : { scale: 1, opacity: 0.45 }
                  }
                  transition={{ duration: 0.45 }}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-serif text-xl border transition-colors ${
                    lit
                      ? 'bg-gradient-to-br from-rose-400/35 to-rose-600/25 border-rose-300/70 text-[#fff2f7] shadow-[0_0_24px_rgba(255,140,185,0.5)]'
                      : 'bg-white/[0.03] border-white/10 text-neutral-500'
                  }`}
                  style={{ fontFamily: SERIF_STACK }}
                >
                  {lit ? letter : '•'}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Drifting Petal Garden (only animates while near/in viewport) */}
        <div className="relative h-[300px] sm:h-[340px] rounded-2xl border border-white/5 bg-black/25 overflow-hidden">
          {isVisible && PETAL_WORDS.map((petal) => {
            const isCaught = caughtIds.includes(petal.id);
            return (
              <motion.button
                key={petal.id}
                type="button"
                aria-label={`Catch petal: ${petal.word}`}
                onClick={() => handleCatch(petal)}
                initial={{ y: -50, x: 0, rotate: petal.rotate, opacity: 0.9 }}
                animate={{
                  y: 390,
                  x: [0, petal.drift, -petal.drift * 0.6, petal.drift * 0.4],
                  rotate: [petal.rotate, petal.rotate + 65, petal.rotate + 115, petal.rotate + 180],
                  opacity: isCaught ? 0.32 : [0, 0.95, 0.95, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: petal.duration,
                  delay: petal.delay,
                  ease: 'linear',
                }}
                style={{ left: `${petal.leftPct}%`, transformOrigin: 'center' }}
                className="absolute top-0 -ml-6 p-2 cursor-pointer group focus:outline-none"
              >
                <div
                  className={`relative flex items-center justify-center rounded-[70%_25%_70%_25%] border transition-transform group-hover:scale-125 ${
                    isCaught
                      ? 'bg-rose-300/25 border-rose-200/30'
                      : 'bg-gradient-to-br from-[#ffd4e4] via-[#ee7ea8] to-[#8a234b] border-white/30 shadow-[0_0_18px_rgba(244,114,182,0.55)]'
                  }`}
                  style={{
                    width: 34 * petal.size,
                    height: 44 * petal.size,
                  }}
                >
                  <span className="sr-only">{petal.word}</span>
                </div>
              </motion.button>
            );
          })}

          {/* Centered Revealed Word / Finale */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center px-6">
            <AnimatePresence mode="wait">
              {completed && lastCaught ? (
                <motion.div
                  key={`done-${lastCaught.id}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl bg-[#160718]/85 border border-rose-300/40 px-6 py-4 text-center backdrop-blur-xl shadow-2xl max-w-sm"
                >
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-rose-300 mb-1">
                    ✦ R · I · T · U ✦
                  </p>
                  <p
                    className="text-3xl italic text-[#ffd5e5] mb-1"
                    style={{ fontFamily: SERIF_STACK }}
                  >
                    {lastCaught.word}
                  </p>
                  <p className="text-xs text-neutral-300/85 font-light">{lastCaught.sub}</p>
                </motion.div>
              ) : lastCaught ? (
                <motion.div
                  key={lastCaught.id}
                  initial={{ opacity: 0, y: 8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-2xl bg-[#160718]/80 border border-rose-300/30 px-6 py-3.5 text-center backdrop-blur-xl max-w-xs"
                >
                  <p
                    className="text-3xl italic text-[#ffe2ee]"
                    style={{ fontFamily: SERIF_STACK }}
                  >
                    {lastCaught.word}
                  </p>
                  <p className="text-xs text-neutral-300/80 mt-0.5 font-light">{lastCaught.sub}</p>
                </motion.div>
              ) : (
                <p className="text-xs font-mono tracking-widest uppercase text-rose-200/45">
                  Tap the drifting petals
                </p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-5 flex items-center justify-center gap-3">
          <span className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-rose-200/80 tabular-nums">
            {caughtIds.length} / {PETAL_WORDS.length} petals caught
          </span>
          {caughtIds.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 text-xs font-medium transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
