'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Eye, Clock, Flame, Smile, Star, ShieldCheck } from 'lucide-react';

interface Reason {
  id: number;
  icon: React.ReactNode;
  tag: string;
  frontTitle: string;
  frontSubtitle: string;
  backText: string;
  highlight: string;
}

const REASONS: Reason[] = [
  {
    id: 1,
    icon: <Eye className="w-5 h-5 text-rose-400" />,
    tag: 'MY MELLOW 🤍',
    frontTitle: 'That Calm, Pretty Gaze',
    frontSubtitle: 'Sunlit car selfies & quiet close-ups that pause time',
    backText:
      'Whether it’s a sunlit car selfie with a tiny pink flower or a quiet close-up looking right into the lens, your expressive eyes have this mellow magic that immediately slows down the whole world.',
    highlight: 'Softest energy ever ✨'
  },
  {
    id: 2,
    icon: <Flame className="w-5 h-5 text-amber-400" />,
    tag: 'EFFORTLESS STYLE',
    frontTitle: 'Traditional To Cozy',
    frontSubtitle: 'From graceful sarees straight into hoodies & braids',
    backText:
      'Few people pull off a pink saree or a peach ethnic outfit with jhumkas just as effortlessly as a mustard hoodie, braids, glasses, and a pink cap. Literally every mirror selfie proves you win at both.',
    highlight: 'Unmatched duality 🔥'
  },
  {
    id: 3,
    icon: <Sparkles className="w-5 h-5 text-rose-400" />,
    tag: 'FILTER QUEEN',
    frontTitle: 'Your Playful Side',
    frontSubtitle: 'Butterflies, pink flowers, pouts & random thumbs-ups',
    backText:
      'Golden butterfly filters, flower clips, dramatic pouts, cute kissy faces, white sunglasses, a neon glow stick, and random thumbs-up snaps in glasses — you turn even the simplest selfie into a favorite memory.',
    highlight: 'Sweet & playfully chaotic 🌸'
  },
  {
    id: 4,
    icon: <Clock className="w-5 h-5 text-rose-400" />,
    tag: 'UNFILTERED YOU',
    frontTitle: 'Comfortable In Your Skin',
    frontSubtitle: 'Even face-mask nights & gym mirrors look good on you',
    backText:
      'You never try too hard to impress anyone. From skincare face-mask moments and quiet bedroom mirror snaps to black-and-white gym check-ins, you stay completely real — and that’s effortlessly attractive.',
    highlight: 'Realest vibe around 💖'
  },
  {
    id: 5,
    icon: <Smile className="w-5 h-5 text-rose-400" />,
    tag: 'MY FAVORITE VIEW',
    frontTitle: 'That Candid Smile',
    frontSubtitle: 'The cafe side-profiles that brighten my entire day',
    backText:
      'Those soft, unposed smiles — especially in warm cafe corners when you aren’t even trying to pose — are genuinely my favorite thing to look at. Your happiness makes everything feel lighter.',
    highlight: 'Always rooting for your smile 🛡️'
  },
  {
    id: 6,
    icon: <Star className="w-5 h-5 text-rose-400" />,
    tag: 'NO REASON NEEDED',
    frontTitle: 'Just Being Ritu',
    frontSubtitle: 'No special occasion needed to remind you how loved you are',
    backText:
      'This isn’t about a calendar date or a special event. I just wanted you to open a page filled with your own warmth and know how lucky I feel to have you — my Ritu, my Mellow — in my life. ❤️',
    highlight: 'Forever my favorite person 🍀'
  }
];

export default function ReasonsWhyILoveYou() {
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const toggleCard = (id: number) => {
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section id="reasons" className="relative my-24 z-10 max-w-7xl mx-auto w-full px-2">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-500/20 bg-rose-500/5 backdrop-blur-md mb-4">
          <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
          <span className="text-xs font-medium text-rose-200/90 tracking-wide uppercase">
            A Few Reminders
          </span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white mb-4">
          Reasons Why I'm Head Over Heels
        </h2>
        <p className="text-sm sm:text-base text-neutral-400 max-w-lg mx-auto font-light">
          Tap each card to flip and discover the little things that make you so unforgettable.
        </p>
      </div>

      {/* Grid of 3D Flip Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {REASONS.map(reason => {
          const isFlipped = !!flippedCards[reason.id];

          return (
            <div
              key={reason.id}
              onClick={() => toggleCard(reason.id)}
              className="h-72 cursor-pointer perspective group select-none"
              style={{ perspective: 1000 }}
            >
              <motion.div
                className="relative w-full h-full rounded-2xl transition-all duration-500 [transform-style:preserve-3d]"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {/* FRONT FACE */}
                <div className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-b from-[#160c12]/90 via-[#0f070c]/90 to-[#080407]/95 border border-white/10 p-6 flex flex-col justify-between [backface-visibility:hidden] shadow-xl group-hover:border-rose-500/40 transition-colors duration-300">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                        {reason.icon}
                      </div>
                      <span className="text-[10px] font-mono tracking-widest text-rose-300/80 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                        {reason.tag}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-serif text-white font-medium mb-2 tracking-tight group-hover:text-rose-200 transition-colors">
                      {reason.frontTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-light">
                      {reason.frontSubtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <span className="text-[11px] text-rose-400/80 font-medium">Tap to reveal</span>
                    <span className="text-xs text-neutral-500 group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </div>
                </div>

                {/* BACK FACE (REVEALED) */}
                <div
                  className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-b from-[#200e19] via-[#14080f] to-[#0a0407] border border-rose-500/40 p-6 flex flex-col justify-between [backface-visibility:hidden] shadow-2xl [transform:rotateY(180deg)]"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-rose-300">
                        {reason.tag}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed font-light">
                      {reason.backText}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-rose-500/20 flex items-center justify-between">
                    <span className="text-xs font-serif italic text-rose-300 font-medium">
                      {reason.highlight}
                    </span>
                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-mono">
                      Tap to flip
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
