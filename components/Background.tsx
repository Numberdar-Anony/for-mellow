'use client';

import React from 'react';

export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[-10] overflow-hidden pointer-events-none bg-[#050505]"
      style={{
        backgroundImage: [
          'radial-gradient(ellipse 52% 45% at 15% 12%, rgba(136, 19, 55, 0.22) 0%, transparent 70%)',
          'radial-gradient(ellipse 58% 52% at 86% 84%, rgba(30, 58, 138, 0.14) 0%, transparent 72%)',
          'radial-gradient(circle at 50% 45%, rgba(68, 22, 52, 0.12) 0%, transparent 60%)',
        ].join(', '),
      }}
    />
  );
}
