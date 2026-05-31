'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import { CommandPaletteTrigger } from './CommandPalette';

const TOOLS = [
  { href: '/markdown-to-word', label: 'Markdown to Word' },
  { href: '/docx-to-markdown', label: 'DOCX to Markdown' },
  { href: '/html-to-markdown', label: 'HTML to Markdown' },
  { href: '/markdown-to-html', label: 'Markdown to HTML' },
  { href: '/markdown-to-pdf', label: 'Markdown to PDF' },
  { href: '/chatgpt-to-word', label: 'ChatGPT to Word' },
];

export function SiteHeader() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur dark:border-line-dark dark:bg-paper-dark/90">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-paper font-bold dark:bg-ink-dark dark:text-paper-dark">
            M
          </span>
          <span className="text-base font-semibold tracking-tight">Markdown Text</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setToolsOpen(!toolsOpen)}
              className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:flex md:items-center md:gap-1"
            >
              Tools
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${toolsOpen ? 'rotate-180' : ''}`}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {toolsOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 rounded-lg border border-line bg-paper py-1 shadow-lg dark:border-line-dark dark:bg-paper-dark">
                {TOOLS.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    onClick={() => setToolsOpen(false)}
                    className="block px-4 py-2 text-sm text-ink/80 hover:bg-surface dark:text-ink-dark/80 dark:hover:bg-surface-dark"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/c/format" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            Format
          </Link>
          <Link href="/c/code" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            Code
          </Link>
          <Link href="/c/api" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            API
          </Link>
          <CommandPaletteTrigger />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
