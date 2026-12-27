'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { Heart, RotateCcw, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

interface PolaroidCardData {
  id: number;
  src: string;
  title: string;
  tag: string;
  note: string;
  tilt: number;
}

const DECK: PolaroidCardData[] = [
  {
    id: 1,
    src: `${BASE_PATH}/media/390a23d2-9b55-49a4-96cf-0b1c3b631e94.JPG`,
    title: 'Golden Light & Jhumkas',
    tag: 'Favorite Frame',
    note: 'If warm comfort had a photograph, it would literally look like this. Everything about this smile feels like home.',
    tilt: -3,
  },
  {
    id: 2,
    src: `${BASE_PATH}/media/b1931048-a914-4802-aa9c-4f8536e5823d.JPG`,
    title: 'Sunlit Car Selfie',
    tag: 'Pink Flower Era',
    note: 'Sunlight hitting your eyes, a tiny pink flower tucked on the side, and me losing focus for the next ten minutes.',
    tilt: 4,
  },
  {
    id: 3,
    src: `${BASE_PATH}/media/531541cd-98e9-4d06-86b2-b159a43b16f6.JPG`,
    title: 'Braids, Glasses & Hoodie',
    tag: 'Peak Mellow',
    note: 'The cozy version of you is genuinely undefeated. Zero effort, maximum heart-melting smile.',
    tilt: -2,
  },
  {
    id: 4,
    src: `${BASE_PATH}/media/0135eb66-5d68-486c-9ebe-52e37324cc0e.JPG`,
    title: 'Cafe Side Profile',
    tag: 'Pure Candid',
    note: 'You weren’t even looking at the camera here, and somehow it’s still one of the prettiest pictures in the whole collection.',
    tilt: 3,
  },
  {
    id: 5,
    src: `${BASE_PATH}/media/4489fe46-bb8c-4418-acd2-26074ab77390.JPG`,
    title: 'Saree Mirror Check',
    tag: 'Desi Grace',
    note: 'How is it even fair to look this stunning in a saree on a completely regular day?',
    tilt: -4,
  },
  {
    id: 6,
    src: `${BASE_PATH}/media/7bddd0cb-f062-4413-9e62-1bb236480dce.JPG`,
    title: 'Little Kissy Face',
    tag: 'Playful Side',
    note: 'Sweet, dramatic, slightly chaotic — please never outgrow taking goofy snaps like this.',
    tilt: 2,
  },
  {
    id: 7,
    src: `${BASE_PATH}/media/8ae9cf1e-6217-4b28-9ebb-57f47f3b7aca.JPG`,
    title: 'Thumbs Up Approved',
    tag: 'Classic Ritu',
    note: 'The red top, the glasses, the deadpan thumbs-up — instant smile generator every single time.',
    tilt: -3,
  },
  {
    id: 8,
    src: `${BASE_PATH}/media/eef73c5d-978e-4de6-940b-cf73f4b3978d.JPG`,
    title: 'Too Cool For Me',
    tag: 'Final Card',
    note: 'Out of every single look, mood, and filter — you’re my favorite person in all of them, Mellow. Always.',
    tilt: 3,
  },
];

export default function PolaroidStack() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedId, setFlippedId] = useState<number | null>(null);
  const [exitDir, setExitDir] = useState<number>(1);

  const remaining = DECK.slice(currentIndex);
  const isFinished = currentIndex >= DECK.length;

  const advance = (dir: number) => {
    if (isFinished) return;
    setExitDir(dir);
    setFlippedId(null);
    setCurrentIndex((prev) => prev + 1);
  };

  const rewind = () => {
    if (currentIndex === 0) return;
    setFlippedId(null);
    setCurrentIndex((prev) => prev - 1);
  };

  const handleRestart = () => {
    setFlippedId(null);
    setCurrentIndex(0);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 105 || Math.abs(info.velocity.x) > 450) {
      advance(info.offset.x >= 0 ? 1 : -1);
    }
  };

  return (
    <section
      id="polaroids"
      className="relative my-24 sm:my-32 z-10 max-w-5xl mx-auto w-full px-4 scroll-mt-24"
    >
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-400/20 bg-rose-500/10 backdrop-blur-md mb-4">
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-rose-200/90">
            Memory Deck
          </span>
        </div>
        <h2
          className="text-3xl sm:text-5xl text-white font-medium tracking-tight mb-3"
          style={{ fontFamily: SERIF_STACK }}
        >
          Swipe Through My <span className="italic text-[#ffd0e1]">Favorites</span>
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto font-light">
          Flick the top polaroid left or right — or tap it to flip and read the little note scribbled on the back.
        </p>
      </div>

      {/* Interactive Stacked Polaroid Area */}
      <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[360px] h-[475px] sm:h-[510px] flex items-center justify-center">
        {isFinished ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full rounded-3xl border border-rose-400/25 bg-gradient-to-b from-[#170c1e]/90 to-[#0a0510]/95 p-8 text-center shadow-2xl"
          >
            <Heart className="w-8 h-8 text-rose-400 fill-rose-400 mx-auto mb-4" />
            <h3
              className="text-2xl sm:text-3xl text-[#fff0f6] mb-2"
              style={{ fontFamily: SERIF_STACK }}
            >
              That&apos;s the whole deck!
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 mb-6 font-light">
              And honestly, I could still add forty more favorites without running out of reasons.
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-rose-100 text-xs font-medium transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Shuffle Back</span>
            </button>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {remaining
              .slice(0, 4)
              .reverse()
              .map((card, revIdx, arr) => {
                const depth = arr.length - 1 - revIdx; // 0 = top card
                const isTop = depth === 0;
                const isFlipped = flippedId === card.id;

                return (
                  <motion.div
                    key={card.id}
                    drag={isTop && !isFlipped ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.85}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                    initial={{ scale: 0.92, y: 18, opacity: 0, rotate: card.tilt }}
                    animate={{
                      scale: 1 - depth * 0.045,
                      y: depth * 12,
                      opacity: 1 - depth * 0.16,
                      rotate: isTop ? 0 : card.tilt,
                      zIndex: 20 - depth,
                    }}
                    exit={{
                      x: exitDir * 360,
                      opacity: 0,
                      rotate: exitDir * 18,
                      transition: { duration: 0.35, ease: 'easeIn' },
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    style={{ perspective: 1100 }}
                    className={`absolute inset-x-0 top-0 select-none ${
                      isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                    }`}
                  >
                    <motion.div
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                      onClick={() => {
                        if (isTop) {
                          setFlippedId((prev) => (prev === card.id ? null : card.id));
                        }
                      }}
                      className="relative w-full h-[450px] sm:h-[485px] [transform-style:preserve-3d]"
                    >
                      {/* FRONT: Polaroid Frame */}
                      <div className="absolute inset-0 rounded-2xl bg-[#f7f4f0] p-3.5 pb-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-white/60 flex flex-col [backface-visibility:hidden]">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-white/45 backdrop-blur-sm border border-white/60 rounded-sm shadow-sm rotate-[-2deg]" />
                        <div className="relative flex-grow w-full rounded-xl overflow-hidden bg-neutral-900 shadow-inner">
                          <img
                            src={card.src}
                            alt={card.title}
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-rose-100 border border-white/15">
                            {card.tag}
                          </div>
                        </div>
                        <div className="mt-4 px-1 flex items-center justify-between gap-2">
                          <p
                            className="text-xl text-neutral-800 italic leading-none"
                            style={{ fontFamily: SERIF_STACK }}
                          >
                            {card.title}
                          </p>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 shrink-0">
                            Tap to flip
                          </span>
                        </div>
                      </div>

                      {/* BACK: Handwritten Love Note */}
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#231022] via-[#150918] to-[#0c0510] p-7 border border-rose-300/35 shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex flex-col justify-between text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-rose-300/80">
                          <span>{card.tag}</span>
                          <span>
                            {currentIndex + 1} / {DECK.length}
                          </span>
                        </div>

                        <div className="my-auto px-1">
                          <Heart className="w-5 h-5 text-rose-400 fill-rose-400 mx-auto mb-5" />
                          <p
                            className="text-2xl sm:text-[26px] italic text-[#fff1f6] leading-relaxed"
                            style={{ fontFamily: SERIF_STACK }}
                          >
                            &ldquo;{card.note}&rdquo;
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                          <span>For Mellow</span>
                          <span>Tap to flip back</span>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
          </AnimatePresence>
        )}
      </div>

      {/* Deck Controls */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={rewind}
          disabled={currentIndex === 0}
          aria-label="Previous polaroid"
          className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 disabled:opacity-35 border border-white/10 text-neutral-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <span className="px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-rose-200/80 tabular-nums">
          {Math.min(currentIndex + 1, DECK.length)} / {DECK.length}
        </span>

        <button
          type="button"
          onClick={() => advance(1)}
          disabled={isFinished}
          aria-label="Next polaroid"
          className="p-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-35 border border-rose-400/30 text-rose-100 transition cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
