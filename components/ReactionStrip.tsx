'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, MessageCircle, Sparkles } from 'lucide-react';

const SERIF_STACK = '"Cormorant Garamond", "Didot", "Baskerville", Georgia, "Times New Roman", serif';

const REACTIONS = [
  { id: 'smiled', label: 'I smiled 😊', message: 'Hey! I just went through the page you made for me — I literally couldn’t stop smiling 😊❤️' },
  { id: 'blushed', label: 'I blushed 😳', message: 'Okay stoppp, that whole Mellow page actually made me blush so hard 😳💗' },
  { id: 'call', label: 'Call me rn 📞', message: 'Just saw the love letter page… call me right now 🥺📞' },
  { id: 'hug', label: 'Need a hug 🤗', message: 'Come here, I owe you the biggest hug after reading all that 🤗❤️' },
  { id: 'trouble', label: 'You’re trouble 💗', message: 'I caught every petal, lit every star, and zoomed into the rose — you’re actually trouble 💗✨' },
];

export default function ReactionStrip() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleReact = (item: (typeof REACTIONS)[number]) => {
    setSelectedId(item.id);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(item.message).catch(() => {
        // ignore clipboard permission issues
      });
    }
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(item.message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="react"
      className="relative my-20 sm:my-24 z-10 max-w-4xl mx-auto w-full px-4 scroll-mt-24"
    >
      <div className="rounded-3xl border border-rose-400/20 bg-gradient-to-b from-[#160b1c]/90 via-[#0e0713]/95 to-[#07040a] p-6 sm:p-10 text-center shadow-[0_0_70px_rgba(244,114,182,0.08)]">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-300/20 bg-rose-500/10 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-rose-200/90">
            Before You Go
          </span>
        </div>

        <h2
          className="text-3xl sm:text-4xl text-[#fff4f8] font-medium tracking-tight mb-2"
          style={{ fontFamily: SERIF_STACK }}
        >
          Send Me Your <span className="italic text-[#ffd0e1]">Reaction</span>
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto font-light mb-7">
          Tap any mood below to send a one-tap WhatsApp reply back to me (and copy it too).
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {REACTIONS.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleReact(item)}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                    : 'bg-white/[0.04] hover:bg-rose-500/20 border-white/10 hover:border-rose-400/40 text-neutral-200 hover:text-rose-100'
                }`}
              >
                {isSelected ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <MessageCircle className="w-3.5 h-3.5 text-rose-300/80" />
                )}
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {selectedId && (
          <p className="mt-4 text-[11px] font-mono text-emerald-300/80">
            Copied to clipboard & opening WhatsApp ✨
          </p>
        )}
      </div>
    </section>
  );
}
