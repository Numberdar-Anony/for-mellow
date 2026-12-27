'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles, Star } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';

type LetterKey = 'M' | 'E' | 'L1' | 'L2' | 'O' | 'W';

interface StarNode {
  id: string;
  letter: LetterKey;
  letterLabel: string;
  dx: number; // desktop viewBox 1200x300
  dy: number;
  mx: number; // mobile viewBox 600x420
  my: number;
  size: number;
  phase: number;
  compliment: string;
}

interface StarEdge {
  from: string;
  to: string;
  letter: LetterKey;
}

const LETTERS: { key: LetterKey; display: string }[] = [
  { key: 'M', display: 'M' },
  { key: 'E', display: 'E' },
  { key: 'L1', display: 'L' },
  { key: 'L2', display: 'L' },
  { key: 'O', display: 'O' },
  { key: 'W', display: 'W' },
];

// Single source of truth: 28 interactive stars spelling M E L L O W
const STARS: StarNode[] = [
  // M (5 stars)
  { id: 'm1', letter: 'M', letterLabel: 'M', dx: 92, dy: 224, mx: 82, my: 184, size: 1.0, phase: 0.1, compliment: 'My calm place whenever the world gets too loud.' },
  { id: 'm2', letter: 'M', letterLabel: 'M', dx: 96, dy: 74, mx: 86, my: 58, size: 1.25, phase: 0.8, compliment: 'Magical without even trying — that’s literally just you.' },
  { id: 'm3', letter: 'M', letterLabel: 'M', dx: 156, dy: 164, mx: 138, my: 134, size: 1.15, phase: 1.5, compliment: 'My favorite notification, my favorite face, my favorite person.' },
  { id: 'm4', letter: 'M', letterLabel: 'M', dx: 216, dy: 74, mx: 190, my: 58, size: 1.2, phase: 2.3, compliment: 'Mirror selfies hit completely different when it’s you in the frame.' },
  { id: 'm5', letter: 'M', letterLabel: 'M', dx: 220, dy: 224, mx: 194, my: 184, size: 0.95, phase: 3.1, compliment: 'Mildly chaotic, massively sweet — the exact Mellow balance.' },

  // E (6 stars)
  { id: 'e1', letter: 'E', letterLabel: 'E', dx: 404, dy: 74, mx: 368, my: 58, size: 1.05, phase: 0.4, compliment: 'Effortlessly pretty in every single candid you don’t pose for.' },
  { id: 'e2', letter: 'E', letterLabel: 'E', dx: 300, dy: 74, mx: 274, my: 58, size: 1.22, phase: 1.2, compliment: 'Eyes that make me forget what I was even thinking about.' },
  { id: 'e3', letter: 'E', letterLabel: 'E', dx: 300, dy: 149, mx: 274, my: 121, size: 1.1, phase: 1.9, compliment: 'Ethnic fits with jhumkas? Actually unfair how good you look.' },
  { id: 'e4', letter: 'E', letterLabel: 'E', dx: 386, dy: 149, mx: 350, my: 121, size: 1.0, phase: 2.7, compliment: 'Every little expression — from shy smiles to goofy pouts — is gold.' },
  { id: 'e5', letter: 'E', letterLabel: 'E', dx: 300, dy: 224, mx: 274, my: 184, size: 1.18, phase: 3.5, compliment: 'Even a sleepy skincare face-mask selfie makes me smile.' },
  { id: 'e6', letter: 'E', letterLabel: 'E', dx: 406, dy: 224, mx: 370, my: 184, size: 0.98, phase: 4.2, compliment: 'Easy to adore, impossible to ever stop appreciating.' },

  // L1 (3 stars)
  { id: 'l1_1', letter: 'L1', letterLabel: 'L', dx: 484, dy: 74, mx: 444, my: 58, size: 1.2, phase: 0.6, compliment: 'Little pink flower tucked beside your face in that sunlit car ride.' },
  { id: 'l1_2', letter: 'L1', letterLabel: 'L', dx: 484, dy: 224, mx: 444, my: 184, size: 1.15, phase: 1.8, compliment: 'Low-key obsessed with how cute your hoodie + braids + glasses look is.' },
  { id: 'l1_3', letter: 'L1', letterLabel: 'L', dx: 576, dy: 224, mx: 526, my: 184, size: 1.05, phase: 2.9, compliment: 'Lighting up ordinary rooms just by walking into them.' },

  // L2 (3 stars)
  { id: 'l2_1', letter: 'L2', letterLabel: 'L', dx: 638, dy: 74, mx: 88, my: 238, size: 1.18, phase: 0.3, compliment: 'Laughs and side-profile cafe smiles I could frame forever.' },
  { id: 'l2_2', letter: 'L2', letterLabel: 'L', dx: 638, dy: 224, mx: 88, my: 364, size: 1.2, phase: 1.4, compliment: 'Loudly proud of the real, unfiltered person you are.' },
  { id: 'l2_3', letter: 'L2', letterLabel: 'L', dx: 730, dy: 224, mx: 170, my: 364, size: 1.02, phase: 2.5, compliment: 'Lucky doesn’t even begin to cover having you in my corner.' },

  // O (6 stars)
  { id: 'o1', letter: 'O', letterLabel: 'O', dx: 852, dy: 70, mx: 286, my: 236, size: 1.26, phase: 0.5, compliment: 'One in eight billion — and somehow I got Ritu.' },
  { id: 'o2', letter: 'O', letterLabel: 'O', dx: 908, dy: 108, mx: 336, my: 268, size: 1.02, phase: 1.1, compliment: 'Outshining every filter, even though you rock butterfly edits best.' },
  { id: 'o3', letter: 'O', letterLabel: 'O', dx: 908, dy: 188, mx: 336, my: 334, size: 1.05, phase: 2.0, compliment: 'Ordinary evenings feel soft and memorable around your vibe.' },
  { id: 'o4', letter: 'O', letterLabel: 'O', dx: 852, dy: 228, mx: 286, my: 366, size: 1.22, phase: 2.8, compliment: 'Owning a saree and a pink cap with the exact same grace.' },
  { id: 'o5', letter: 'O', letterLabel: 'O', dx: 796, dy: 188, mx: 236, my: 334, size: 0.98, phase: 3.6, compliment: 'Original through and through — never trying to be anyone else.' },
  { id: 'o6', letter: 'O', letterLabel: 'O', dx: 796, dy: 108, mx: 236, my: 268, size: 1.08, phase: 4.5, compliment: 'Oh, and that random thumbs-up in glasses? Instant favorite.' },

  // W (5 stars)
  { id: 'w1', letter: 'W', letterLabel: 'W', dx: 966, dy: 74, mx: 386, my: 238, size: 1.2, phase: 0.2, compliment: 'Warmest energy — soft like your nickname, bright like a star.' },
  { id: 'w2', letter: 'W', letterLabel: 'W', dx: 998, dy: 224, mx: 414, my: 364, size: 1.05, phase: 1.3, compliment: 'Way too cool in those white sunglasses edits, honestly.' },
  { id: 'w3', letter: 'W', letterLabel: 'W', dx: 1044, dy: 136, mx: 454, my: 290, size: 1.24, phase: 2.1, compliment: 'Worth every quiet thought, every smile, every song that plays.' },
  { id: 'w4', letter: 'W', letterLabel: 'W', dx: 1090, dy: 224, mx: 494, my: 364, size: 1.04, phase: 3.2, compliment: 'Wishing you days as gentle and happy as you make mine.' },
  { id: 'w5', letter: 'W', letterLabel: 'W', dx: 1122, dy: 74, mx: 522, my: 238, size: 1.28, phase: 4.0, compliment: 'Written in the stars, right here — my Mellow, always.' },
];

const EDGES: StarEdge[] = [
  // M
  { from: 'm1', to: 'm2', letter: 'M' },
  { from: 'm2', to: 'm3', letter: 'M' },
  { from: 'm3', to: 'm4', letter: 'M' },
  { from: 'm4', to: 'm5', letter: 'M' },
  // E
  { from: 'e1', to: 'e2', letter: 'E' },
  { from: 'e2', to: 'e3', letter: 'E' },
  { from: 'e3', to: 'e4', letter: 'E' },
  { from: 'e3', to: 'e5', letter: 'E' },
  { from: 'e5', to: 'e6', letter: 'E' },
  // L1
  { from: 'l1_1', to: 'l1_2', letter: 'L1' },
  { from: 'l1_2', to: 'l1_3', letter: 'L1' },
  // L2
  { from: 'l2_1', to: 'l2_2', letter: 'L2' },
  { from: 'l2_2', to: 'l2_3', letter: 'L2' },
  // O
  { from: 'o1', to: 'o2', letter: 'O' },
  { from: 'o2', to: 'o3', letter: 'O' },
  { from: 'o3', to: 'o4', letter: 'O' },
  { from: 'o4', to: 'o5', letter: 'O' },
  { from: 'o5', to: 'o6', letter: 'O' },
  { from: 'o6', to: 'o1', letter: 'O' },
  // W
  { from: 'w1', to: 'w2', letter: 'W' },
  { from: 'w2', to: 'w3', letter: 'W' },
  { from: 'w3', to: 'w4', letter: 'W' },
  { from: 'w4', to: 'w5', letter: 'W' },
];

// Deterministic background dust stars (avoids hydration mismatch)
const AMBIENT_STARS = Array.from({ length: 68 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.3) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 2.7) * 43758.5453;
  const s3 = Math.sin(i * 41.153 + 4.1) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    id: i,
    left: `${(r1 * 98 + 1).toFixed(2)}%`,
    top: `${(r2 * 96 + 2).toFixed(2)}%`,
    size: r3 > 0.85 ? 3 : r3 > 0.5 ? 2 : 1.3,
    delay: (r1 * 4).toFixed(2),
    duration: (2.6 + r2 * 3.4).toFixed(2),
    color: r3 > 0.72 ? '#ffd2e4' : r3 > 0.45 ? '#ffe8b8' : '#e8dcff',
  };
});

export default function MellowConstellation() {
  // Start with 'm1' gently lit? No, let her light it up herself — wait: pre-lighting first star 'm1' makes the UX instantly obvious!
  const [litIds, setLitIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isTracing, setIsTracing] = useState(false);
  const traceTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const starById = useMemo(() => {
    const map: Record<string, StarNode> = {};
    STARS.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, []);

  const litSet = useMemo(() => new Set(litIds), [litIds]);

  const completedLetters = useMemo(() => {
    const done = new Set<LetterKey>();
    for (const l of LETTERS) {
      const group = STARS.filter((s) => s.letter === l.key);
      if (group.every((s) => litSet.has(s.id))) {
        done.add(l.key);
      }
    }
    return done;
  }, [litSet]);

  const allLit = litIds.length === STARS.length;
  const activeStar = activeId ? starById[activeId] : null;
  const activeIndex = activeId ? STARS.findIndex((s) => s.id === activeId) : -1;

  const clearTraceTimers = () => {
    traceTimersRef.current.forEach(clearTimeout);
    traceTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearTraceTimers();
  }, []);

  const handleStarTap = (star: StarNode) => {
    clearTraceTimers();
    setIsTracing(false);
    setLitIds((prev) => (prev.includes(star.id) ? prev : [...prev, star.id]));
    setActiveId(star.id);
  };

  const handleTraceAll = () => {
    clearTraceTimers();
    setIsTracing(true);
    setLitIds([]);
    setActiveId(null);

    STARS.forEach((star, idx) => {
      const timer = setTimeout(() => {
        setLitIds((prev) => (prev.includes(star.id) ? prev : [...prev, star.id]));
        setActiveId(star.id);
        if (idx === STARS.length - 1) {
          setIsTracing(false);
        }
      }, idx * 145);
      traceTimersRef.current.push(timer);
    });
  };

  const handleReset = () => {
    clearTraceTimers();
    setIsTracing(false);
    setLitIds([]);
    setActiveId(null);
  };

  const handleStep = (delta: number) => {
    clearTraceTimers();
    setIsTracing(false);
    const nextIdx =
      activeIndex === -1
        ? delta > 0
          ? 0
          : STARS.length - 1
        : (activeIndex + delta + STARS.length) % STARS.length;
    const star = STARS[nextIdx];
    setLitIds((prev) => (prev.includes(star.id) ? prev : [...prev, star.id]));
    setActiveId(star.id);
  };

  const renderSvg = (mode: 'desktop' | 'mobile') => {
    const viewBox = mode === 'desktop' ? '0 0 1200 296' : '0 0 600 420';
    const getX = (s: StarNode) => (mode === 'desktop' ? s.dx : s.mx);
    const getY = (s: StarNode) => (mode === 'desktop' ? s.dy : s.my);
    const hitR = mode === 'desktop' ? 24 : 26;
    const baseR = mode === 'desktop' ? 5.2 : 6.2;

    return (
      <svg
        viewBox={viewBox}
        className={`w-full h-auto select-none overflow-visible ${
          mode === 'desktop' ? 'hidden sm:block' : 'block sm:hidden'
        }`}
        aria-label="Interactive MELLOW star constellation"
      >
        <defs>
          <filter id={`star-glow-${mode}`} x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`line-glow-${mode}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle guiding dotted lines (hint the sky shape without spoiling it) */}
        <g>
          {EDGES.map((edge) => {
            const a = starById[edge.from];
            const b = starById[edge.to];
            return (
              <line
                key={`guide-${mode}-${edge.from}-${edge.to}`}
                x1={getX(a)}
                y1={getY(a)}
                x2={getX(b)}
                y2={getY(b)}
                stroke="rgba(255, 198, 222, 0.14)"
                strokeWidth={mode === 'desktop' ? 1.1 : 1.4}
                strokeDasharray="3 7"
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* Active illuminated constellation lines drawn in when stars are lit (dual-stroke glow, no expensive feGaussianBlur) */}
        <g>
          {EDGES.map((edge) => {
            const a = starById[edge.from];
            const b = starById[edge.to];
            const bothLit = litSet.has(a.id) && litSet.has(b.id);
            const letterDone = completedLetters.has(edge.letter);
            if (!bothLit) return null;

            return (
              <g key={`lit-${mode}-${edge.from}-${edge.to}`}>
                <motion.line
                  x1={getX(a)}
                  y1={getY(a)}
                  x2={getX(b)}
                  y2={getY(b)}
                  stroke={letterDone ? 'rgba(255, 190, 220, 0.28)' : 'rgba(247, 165, 197, 0.22)'}
                  strokeWidth={letterDone ? (mode === 'desktop' ? 6.5 : 8) : (mode === 'desktop' ? 4.8 : 6)}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.line
                  x1={getX(a)}
                  y1={getY(a)}
                  x2={getX(b)}
                  y2={getY(b)}
                  stroke={letterDone ? '#ffd7e6' : '#f7a5c5'}
                  strokeWidth={letterDone ? (mode === 'desktop' ? 2.1 : 2.6) : (mode === 'desktop' ? 1.45 : 1.85)}
                  strokeOpacity={letterDone ? 0.94 : 0.8}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                />
              </g>
            );
          })}
        </g>

        {/* Interactive stars */}
        <g>
          {STARS.map((star) => {
            const x = getX(star);
            const y = getY(star);
            const isLit = litSet.has(star.id);
            const isActive = activeId === star.id;
            const r = baseR * star.size;
            const arm = isActive ? r * 3.1 : isLit ? r * 2.35 : r * 1.45;
            const inner = isActive ? r * 0.72 : r * 0.52;

            // 4-point diamond star flare path centered at (x, y)
            const starPath = [
              `M ${x} ${y - arm}`,
              `Q ${x + inner * 0.25} ${y - inner * 0.25} ${x + arm} ${y}`,
              `Q ${x + inner * 0.25} ${y + inner * 0.25} ${x} ${y + arm}`,
              `Q ${x - inner * 0.25} ${y + inner * 0.25} ${x - arm} ${y}`,
              `Q ${x - inner * 0.25} ${y - inner * 0.25} ${x} ${y - arm}`,
              'Z',
            ].join(' ');

            return (
              <g
                key={`${mode}-${star.id}`}
                onClick={() => handleStarTap(star)}
                role="button"
                tabIndex={0}
                aria-label={`Star in letter ${star.letterLabel}: ${isLit ? star.compliment : 'Tap to reveal compliment'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleStarTap(star);
                  }
                }}
                className="cursor-pointer focus:outline-none group"
              >
                {/* Active selection halo ring */}
                {isActive && (
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={r * 3.6}
                    fill="none"
                    stroke="rgba(255, 210, 230, 0.75)"
                    strokeWidth={1.2}
                    initial={{ scale: 0.4, opacity: 1 }}
                    animate={{ scale: [1, 1.28, 1], opacity: [0.85, 0.25, 0.85] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                    style={{ transformOrigin: `${x}px ${y}px` }}
                  />
                )}

                {/* Soft radial glow dot */}
                <circle
                  cx={x}
                  cy={y}
                  r={isLit ? r * 2.2 : r * 1.4}
                  fill={isActive ? 'rgba(255, 235, 244, 0.42)' : isLit ? 'rgba(251, 146, 185, 0.28)' : 'rgba(235, 210, 255, 0.14)'}
                />

                {/* 4-point diamond star shape (CSS twinkle for zero JS overhead) */}
                <path
                  d={starPath}
                  fill={isActive ? '#ffffff' : isLit ? '#ffe2ee' : '#cdb9e8'}
                  className={isLit ? undefined : 'star-twinkle-svg'}
                  style={
                    isLit
                      ? {
                          transformBox: 'fill-box',
                          transformOrigin: 'center',
                          transform: isActive ? 'scale(1.18)' : 'scale(1)',
                        }
                      : ({
                          '--twinkle-dur': `${(2.6 + (star.phase % 2.1)).toFixed(2)}s`,
                          '--twinkle-delay': `${(star.phase * 0.35).toFixed(2)}s`,
                        } as React.CSSProperties)
                  }
                />

                {/* Generous invisible hit target for easy mobile tapping */}
                <circle cx={x} cy={y} r={hitR} fill="transparent" />
              </g>
            );
          })}
        </g>
      </svg>
    );
  };

  return (
    <section
      id="mellow-constellation"
      className="relative my-24 sm:my-32 z-10 max-w-6xl mx-auto w-full px-2 sm:px-4 scroll-mt-24"
    >
      <div
        className="relative rounded-3xl overflow-hidden border border-rose-400/20 p-5 sm:p-10 shadow-[0_0_90px_rgba(196,130,255,0.10)]"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 42%, #1d1030 0%, #10081c 52%, #06030b 100%)',
        }}
      >
        {/* Twinkling ambient background dust (pure CSS, zero JS RAF cost) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {AMBIENT_STARS.map((s) => (
            <span
              key={s.id}
              className="absolute rounded-full star-twinkle"
              style={
                {
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                  '--twinkle-dur': `${s.duration}s`,
                  '--twinkle-delay': `${s.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Soft rose-lavender nebula glows (pure gradients, no blur filters) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: [
              'radial-gradient(circle at 28% 12%, rgba(244, 63, 94, 0.12) 0%, transparent 42%)',
              'radial-gradient(circle at 75% 88%, rgba(168, 85, 247, 0.12) 0%, transparent 45%)',
            ].join(', '),
          }}
        />

        {/* Header */}
        <div className="relative z-10 text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-300/20 bg-rose-500/10 backdrop-blur-md mb-4">
            <Sparkles className="w-3.5 h-3.5 text-rose-300" />
            <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-rose-200/90">
              Written in the Stars
            </span>
          </div>

          <h2
            className="text-3xl sm:text-5xl text-[#fff4f8] font-medium tracking-tight mb-2.5"
            style={{ fontFamily: SERIF_STACK }}
          >
            The <span className="italic text-[#ffd0e1]">Mellow</span> Constellation
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300/75 max-w-md mx-auto font-light">
            Tap any glowing star to connect her name across the night sky and unlock a tiny compliment.
          </p>

          {/* Letter Progress Pills */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {LETTERS.map((l) => {
              const done = completedLetters.has(l.key);
              const started = STARS.some((s) => s.letter === l.key && litSet.has(s.id));
              return (
                <button
                  key={l.key}
                  type="button"
                  onClick={() => {
                    const target = STARS.find((s) => s.letter === l.key && !litSet.has(s.id)) ?? STARS.find((s) => s.letter === l.key)!;
                    handleStarTap(target);
                  }}
                  className={`w-8 h-8 rounded-full font-serif text-sm flex items-center justify-center border transition-all cursor-pointer ${
                    done
                      ? 'bg-rose-400/25 border-rose-300/60 text-[#fff0f6] shadow-[0_0_16px_rgba(255,150,195,0.45)]'
                      : started
                      ? 'bg-white/10 border-rose-300/30 text-rose-200'
                      : 'bg-white/[0.03] border-white/10 text-neutral-500 hover:text-rose-200 hover:border-white/25'
                  }`}
                >
                  {l.display}
                </button>
              );
            })}
          </div>
        </div>

        {/* Constellation Interactive Sky */}
        <div className="relative z-10 my-2 sm:my-4 px-1 sm:px-3">
          {renderSvg('desktop')}
          {renderSvg('mobile')}
        </div>

        {/* Compliment Reveal Card */}
        <div className="relative z-10 mt-6 min-h-[104px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeStar ? (
              <motion.div
                key={activeStar.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-2xl rounded-2xl bg-[#160b24]/85 border border-rose-300/25 px-5 py-4 sm:px-6 sm:py-5 backdrop-blur-xl shadow-xl flex items-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous star"
                  className="shrink-0 p-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-rose-200/80 hover:text-white transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex-grow text-center">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-rose-300/85 mb-1.5">
                    <Star className="w-3 h-3 fill-rose-300 text-rose-300" />
                    <span>
                      Letter {activeStar.letterLabel} • Star {activeIndex + 1} / {STARS.length}
                    </span>
                  </div>
                  <p
                    className="text-lg sm:text-2xl italic text-[#fff2f7] leading-snug"
                    style={{ fontFamily: SERIF_STACK }}
                  >
                    &ldquo;{activeStar.compliment}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next star"
                  className="shrink-0 p-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-rose-200/80 hover:text-white transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="empty-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center px-4 py-3 rounded-full border border-white/10 bg-white/[0.03] text-xs sm:text-sm text-rose-200/75 font-light"
              >
                Tap any twinkling star above — or press <span className="text-rose-200 font-medium">Trace All</span> to watch your name light up.
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Completion Message */}
        <AnimatePresence>
          {allLit && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="relative z-10 mt-4 text-center text-sm sm:text-base italic text-[#ffd6e6]"
              style={{ fontFamily: SERIF_STACK }}
            >
              Every single star in my sky spells you, Ritu — my Mellow forever. ✨
            </motion.p>
          )}
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <span className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-rose-200/80 tabular-nums">
            {litIds.length} / {STARS.length} stars lit
          </span>

          <button
            type="button"
            onClick={handleTraceAll}
            disabled={isTracing}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-60 border border-rose-400/35 text-rose-100 text-xs font-medium transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isTracing ? 'Tracing...' : 'Trace All'}</span>
          </button>

          {litIds.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 text-xs font-medium transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Sky</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
