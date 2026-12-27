'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';

const LANTERN_NOTES = [
  'Always keep smiling like that',
  'I love your calm energy',
  'Never change who you are',
  'Your eyes steal every moment',
  'Thank you for being my Mellow',
  'More cafe smiles ahead',
  'Here for your quiet days too',
  'You make ordinary days soft',
  'Forever cheering for you, Ritu',
  'Too precious for this world',
];

interface Lantern {
  id: number;
  xPct: number;
  startYPct: number;
  note: string;
  scale: number;
  sway: number;
  duration: number;
}

const INITIAL_LANTERNS: Lantern[] = [
  { id: 1, xPct: 22, startYPct: 72, note: LANTERN_NOTES[0], scale: 0.9, sway: 18, duration: 15 },
  { id: 2, xPct: 52, startYPct: 62, note: LANTERN_NOTES[4], scale: 1.05, sway: -20, duration: 17 },
  { id: 3, xPct: 79, startYPct: 76, note: LANTERN_NOTES[3], scale: 0.85, sway: 16, duration: 14 },
];

export default function SkyLanterns() {
  const [lanterns, setLanterns] = useState<Lantern[]>(INITIAL_LANTERNS);
  const [released, setReleased] = useState(INITIAL_LANTERNS.length);
  const [latestNote, setLatestNote] = useState<string>(LANTERN_NOTES[4]);
  const idRef = React.useRef(INITIAL_LANTERNS.length + 1);
  const noteIdxRef = React.useRef(0);

  const spawnLantern = (xPct: number, startYPct = 84) => {
    const id = idRef.current++;
    const note = LANTERN_NOTES[noteIdxRef.current % LANTERN_NOTES.length];
    noteIdxRef.current++;

    const lantern: Lantern = {
      id,
      xPct: Math.max(8, Math.min(92, xPct)),
      startYPct: Math.max(25, Math.min(90, startYPct)),
      note,
      scale: 0.78 + Math.random() * 0.36,
      sway: (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 18),
      duration: 13 + Math.random() * 5,
    };

    setLanterns((prev) => [...prev.slice(-14), lantern]);
    setReleased((c) => c + 1);
    setLatestNote(note);
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    spawnLantern(xPct, yPct);
  };

  const handleReleaseFive = () => {
    [16, 33, 50, 67, 84].forEach((x, idx) => {
      setTimeout(() => spawnLantern(x, 86), idx * 170);
    });
  };

  const handleClear = () => {
    setLanterns([]);
    setLatestNote('Tap anywhere in the sky to send a warm promise floating upward.');
  };

  return (
    <section
      id="lanterns"
      className="relative my-24 sm:my-32 z-10 max-w-6xl mx-auto w-full px-2 sm:px-4 scroll-mt-24"
    >
      <div className="relative rounded-3xl overflow-hidden border border-amber-300/20 shadow-[0_0_90px_rgba(245,158,11,0.10)]">
        {/* Interactive Midnight Horizon Canvas */}
        <div
          onClick={handleSkyClick}
          className="relative h-[500px] sm:h-[580px] w-full cursor-pointer select-none overflow-hidden"
          style={{
            background:
              'linear-gradient(180deg, #07030e 0%, #160a24 44%, #261229 74%, #1a0d1c 82%, #09040e 100%)',
          }}
        >
          {/* Distant horizon warm haze */}
          <div
            className="absolute inset-x-0 bottom-[16%] h-40 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 70% 100% at 50% 100%, rgba(251, 146, 60, 0.16) 0%, rgba(244, 63, 94, 0.08) 45%, transparent 100%)',
            }}
          />

          {/* Header Overlay */}
          <div className="absolute top-7 inset-x-4 text-center pointer-events-none z-20">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-300/25 bg-amber-500/10 backdrop-blur-md mb-3">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-amber-200/90">
                Sky Lanterns
              </span>
            </div>
            <h2
              className="text-3xl sm:text-5xl text-[#fff6ea] font-medium tracking-tight mb-2"
              style={{ fontFamily: SERIF_STACK }}
            >
              Release A <span className="italic text-[#ffd39c]">Little Light</span>
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/70 max-w-md mx-auto font-light">
              Tap anywhere in the night sky to let a glowing lantern rise with a promise for Ritu.
            </p>
          </div>

          {/* Rising Sky Lanterns */}
          <AnimatePresence>
            {lanterns.map((lantern) => (
              <motion.div
                key={lantern.id}
                initial={{
                  left: `${lantern.xPct}%`,
                  top: `${lantern.startYPct}%`,
                  opacity: 0,
                  scale: lantern.scale * 0.6,
                }}
                animate={{
                  top: '-18%',
                  x: [0, lantern.sway, -lantern.sway * 0.6, lantern.sway * 0.4],
                  opacity: [0, 1, 1, 0.85, 0],
                  scale: [lantern.scale * 0.6, lantern.scale, lantern.scale * 0.85, lantern.scale * 0.55],
                }}
                transition={{ duration: lantern.duration, ease: 'easeOut' }}
                onAnimationComplete={() => {
                  setLanterns((prev) => prev.filter((item) => item.id !== lantern.id));
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center"
              >
                {/* Glowing Paper Lantern Body */}
                <div className="relative w-12 h-16 sm:w-14 sm:h-[72px] rounded-t-2xl rounded-b-lg bg-gradient-to-b from-[#ffcf87] via-[#f9943b] to-[#fff5d6] shadow-[0_0_32px_rgba(251,146,60,0.65),0_0_64px_rgba(244,63,94,0.28)] border border-amber-100/40 flex flex-col items-center justify-end pb-1.5">
                  <div className="absolute inset-1 rounded-t-xl rounded-b-md bg-gradient-to-t from-white/55 via-amber-200/20 to-transparent" />
                  <div className="w-2.5 h-3.5 rounded-full bg-white blur-[2px] animate-pulse" />
                </div>
                {/* Tiny lantern ember */}
                <div className="w-1 h-1 rounded-full bg-amber-200/80 mt-0.5 blur-[0.5px]" />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Calm Water Surface Reflection */}
          <div className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-b from-[#170c1c]/80 via-[#0d0614]/95 to-[#06030a] border-t border-amber-200/10 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(251,146,60,0.22),transparent_70%)]" />
            <div className="absolute top-3 inset-x-0 flex justify-around opacity-25">
              <span className="w-24 h-0.5 rounded-full bg-amber-200/70 blur-[1px]" />
              <span className="w-16 h-0.5 rounded-full bg-rose-200/70 blur-[1px]" />
              <span className="w-28 h-0.5 rounded-full bg-amber-300/60 blur-[1px]" />
            </div>
          </div>

          {/* Latest Released Note Pill + Buttons */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-5 inset-x-4 z-20 flex flex-col items-center gap-3 cursor-default"
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={latestNote}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="px-4 py-1.5 rounded-full bg-black/55 border border-amber-200/20 backdrop-blur-md text-sm sm:text-base italic text-[#ffe8cc]"
                style={{ fontFamily: SERIF_STACK }}
              >
                &ldquo;{latestNote}&rdquo;
              </motion.p>
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleReleaseFive}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/35 text-amber-100 text-xs font-medium transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Release 5 Lanterns</span>
              </button>

              <span className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-amber-100/75 tabular-nums">
                {released} released
              </span>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 text-xs font-medium transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Sky</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
