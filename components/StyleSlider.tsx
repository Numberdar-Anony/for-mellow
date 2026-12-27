'use client';

import React, { useRef, useState } from 'react';
import { MoveHorizontal, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

interface LookPair {
  id: string;
  label: string;
  leftSrc: string;
  leftBadge: string;
  rightSrc: string;
  rightBadge: string;
  caption: string;
}

const PAIRS: LookPair[] = [
  {
    id: 'ethnic-hoodie',
    label: 'Ethnic vs. Hoodie',
    leftSrc: `${BASE_PATH}/media/390a23d2-9b55-49a4-96cf-0b1c3b631e94.JPG`,
    leftBadge: 'Traditional ✨',
    rightSrc: `${BASE_PATH}/media/531541cd-98e9-4d06-86b2-b159a43b16f6.JPG`,
    rightBadge: 'Cozy Mellow ☁️',
    caption: 'Same heart, zero flaws in either mode — jhumkas or braids.',
  },
  {
    id: 'saree-cap',
    label: 'Saree vs. Street',
    leftSrc: `${BASE_PATH}/media/4489fe46-bb8c-4418-acd2-26074ab77390.JPG`,
    leftBadge: 'Saree Grace 🌸',
    rightSrc: `${BASE_PATH}/media/420fa318-5499-4435-af33-bbab35b3f346.JPG`,
    rightBadge: 'Pink Cap Casual 🧢',
    caption: 'From turning heads in a saree to effortlessly owning a mirror fit.',
  },
];

export default function StyleSlider() {
  const [pairIdx, setPairIdx] = useState(0);
  const [split, setSplit] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const pair = PAIRS[pairIdx];

  const updateFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section
      id="duality"
      className="relative my-24 sm:my-32 z-10 max-w-4xl mx-auto w-full px-4 scroll-mt-24"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-400/20 bg-rose-500/10 backdrop-blur-md mb-4">
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-rose-200/90">
            The Duality
          </span>
        </div>
        <h2
          className="text-3xl sm:text-5xl text-white font-medium tracking-tight mb-3"
          style={{ fontFamily: SERIF_STACK }}
        >
          Traditional <span className="italic text-[#ffd0e1]">vs.</span> Cozy
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto font-light">
          Drag the slider across to compare how effortlessly you pull off every single vibe.
        </p>

        {/* Pair Switcher */}
        <div className="mt-5 inline-flex gap-1.5 p-1 rounded-full bg-white/[0.04] border border-white/10">
          {PAIRS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPairIdx(idx);
                setSplit(50);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                idx === pairIdx
                  ? 'bg-rose-500/25 text-rose-100 border border-rose-400/35'
                  : 'text-neutral-400 hover:text-white border border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Split-Screen Frame */}
      <div className="relative mx-auto max-w-md rounded-3xl p-2.5 bg-gradient-to-b from-white/10 via-white/[0.04] to-white/[0.02] border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Compare traditional and cozy photos"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(split)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setSplit((s) => Math.max(4, s - 4));
            if (e.key === 'ArrowRight') setSplit((s) => Math.min(96, s + 4));
          }}
          className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-neutral-950 select-none touch-none cursor-ew-resize"
        >
          {/* Right / Cozy Base Layer */}
          <img
            src={pair.rightSrc}
            alt={pair.rightBadge}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Left / Traditional Clipped Layer */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <img
              src={pair.leftSrc}
              alt={pair.leftBadge}
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          {/* Corner Labels */}
          <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-rose-300/25 text-[11px] font-medium text-rose-100 pointer-events-none">
            {pair.leftBadge}
          </div>
          <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] font-medium text-neutral-100 pointer-events-none">
            {pair.rightBadge}
          </div>

          {/* Vertical Divider Line + Handle */}
          <div
            className="absolute inset-y-0 w-0.5 bg-white/85 shadow-[0_0_16px_rgba(255,180,210,0.85)] pointer-events-none"
            style={{ left: `${split}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#150819]/90 border border-rose-300/60 shadow-[0_0_24px_rgba(244,114,182,0.5)] flex items-center justify-center backdrop-blur-md">
              <MoveHorizontal className="w-5 h-5 text-rose-200" />
            </div>
          </div>
        </div>

        <p
          className="text-center text-lg sm:text-xl italic text-[#ffe2ee] mt-4 mb-2 px-4"
          style={{ fontFamily: SERIF_STACK }}
        >
          &ldquo;{pair.caption}&rdquo;
        </p>
      </div>
    </section>
  );
}
