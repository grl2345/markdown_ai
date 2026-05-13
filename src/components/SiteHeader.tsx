'use client';

import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import { CommandPaletteTrigger } from './CommandPalette';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur dark:border-line-dark dark:bg-paper-dark/90">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-paper font-bold dark:bg-ink-dark dark:text-paper-dark">
            T
          </span>
          <span className="text-base font-semibold tracking-tight">TextPreview</span>
          <span className="hidden text-xs text-ink/50 dark:text-ink-dark/50 sm:inline">
            convert anything
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <CommandPaletteTrigger />
          <Link href="/c/format" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            Format
          </Link>
          <Link href="/c/code" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            Code
          </Link>
          <Link href="/c/api" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            API
          </Link>
          <Link href="/c/encode" className="hidden text-sm text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark md:block">
            Encode
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
