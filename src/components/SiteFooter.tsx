import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-line dark:border-line-dark">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-ink/60 dark:text-ink-dark/60 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          <span aria-hidden>🔒</span>
          Pure browser-side processing — your data never leaves your device.
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/privacy" className="hover:text-ink dark:hover:text-ink-dark">
            Privacy
          </Link>
          <Link href="/about" className="hover:text-ink dark:hover:text-ink-dark">
            About
          </Link>
          <Link href="/settings" className="hover:text-ink dark:hover:text-ink-dark">
            Settings
          </Link>
          <span>© {new Date().getFullYear()} TextPreview</span>
        </div>
      </div>
    </footer>
  );
}
