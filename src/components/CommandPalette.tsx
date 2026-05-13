'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { allConverters, CATEGORY_META } from '@/lib/converters';

interface PaletteCtx {
  open: () => void;
}
const Ctx = createContext<PaletteCtx>({ open: () => {} });

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMac = navigator.platform.toLowerCase().includes('mac');
      const cmd = isMac ? e.metaKey : e.ctrlKey;
      if (cmd && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {isOpen && <Palette onClose={() => setOpen(false)} />}
    </Ctx.Provider>
  );
}

export function useCommandPalette() {
  return useContext(Ctx);
}

export function CommandPaletteTrigger() {
  const { open } = useCommandPalette();
  return (
    <button
      onClick={open}
      className="hidden items-center gap-2 rounded-md border border-line bg-surface px-3 py-1 text-xs text-ink/60 hover:text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark/60 dark:hover:text-ink-dark sm:inline-flex"
      title="Search converters"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      Search converters
      <span className="kbd ml-2">⌘K</span>
    </button>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo(() => {
    const all = allConverters();
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 30);
    return all
      .map((c) => {
        const haystack = [c.id, c.title, c.blurb, ...(c.keywords ?? [])].join(' ').toLowerCase();
        let score = 0;
        if (c.id.includes(q)) score += 5;
        if (c.title.toLowerCase().includes(q)) score += 3;
        if (haystack.includes(q)) score += 1;
        return { c, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.c);
  }, [query]);

  useEffect(() => {
    if (active >= items.length) setActive(0);
  }, [items.length, active]);

  function go(id: string) {
    onClose();
    router.push(`/${id}`);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const it = items[active];
      if (it) go(it.id);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-paper shadow-xl dark:border-line-dark dark:bg-paper-dark"
      >
        <div className="flex items-center gap-2 border-b border-line px-3 dark:border-line-dark">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ink/40 dark:text-ink-dark/40">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search 50+ converters… (json to ts, base64, curl…)"
            className="flex-1 bg-transparent px-1 py-3 text-sm outline-none"
          />
          <span className="kbd">esc</span>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto py-1">
          {items.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-ink/50 dark:text-ink-dark/50">
              No converters match "{query}"
            </li>
          )}
          {items.map((c, idx) => (
            <li key={c.id}>
              <button
                onClick={() => go(c.id)}
                onMouseEnter={() => setActive(idx)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left ${
                  idx === active ? 'bg-surface dark:bg-surface-dark' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{c.title}</div>
                  <div className="truncate text-xs text-ink/55 dark:text-ink-dark/55">{c.blurb}</div>
                </div>
                <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink/55 dark:border-line-dark dark:text-ink-dark/55">
                  {CATEGORY_META[c.category].label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
