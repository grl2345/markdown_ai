'use client';

import { useCommandPalette } from './CommandPalette';

export function OpenPaletteButton({ label }: { label?: string }) {
  const { open } = useCommandPalette();
  return (
    <button onClick={open} className="btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      {label ?? 'Search 50+ converters'}
      <span className="kbd ml-1">&#8984;K</span>
    </button>
  );
}
