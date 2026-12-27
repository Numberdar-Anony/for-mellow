'use client';

import { ReactNode } from 'react';

// Use native browser scrolling for zero idle RAF overhead on mobile & integrated GPUs.
export default function LenisProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
