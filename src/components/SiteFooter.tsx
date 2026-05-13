'use client';

import Link from 'next/link';
import { useCookieConsent } from './CookieConsent';

export function SiteFooter() {
  const { openPreferences } = useCookieConsent();
  return (
    <footer className="mt-12 border-t border-line dark:border-line-dark">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-ink/60 dark:text-ink-dark/60">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <div className="mb-2 font-semibold text-ink dark:text-ink-dark">Product</div>
            <ul className="space-y-1">
              <li>
                <Link href="/" className="hover:text-ink dark:hover:text-ink-dark">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/c/format" className="hover:text-ink dark:hover:text-ink-dark">
                  Format converters
                </Link>
              </li>
              <li>
                <Link href="/c/code" className="hover:text-ink dark:hover:text-ink-dark">
                  Code generation
                </Link>
              </li>
              <li>
                <Link href="/c/api" className="hover:text-ink dark:hover:text-ink-dark">
                  API helpers
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-semibold text-ink dark:text-ink-dark">More tools</div>
            <ul className="space-y-1">
              <li>
                <Link href="/c/encode" className="hover:text-ink dark:hover:text-ink-dark">
                  Encoding
                </Link>
              </li>
              <li>
                <Link href="/c/schema" className="hover:text-ink dark:hover:text-ink-dark">
                  Schema tools
                </Link>
              </li>
              <li>
                <Link href="/c/time" className="hover:text-ink dark:hover:text-ink-dark">
                  Time &amp; cron
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-ink dark:hover:text-ink-dark">
                  Settings
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-semibold text-ink dark:text-ink-dark">Company</div>
            <ul className="space-y-1">
              <li>
                <Link href="/about" className="hover:text-ink dark:hover:text-ink-dark">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink dark:hover:text-ink-dark">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-semibold text-ink dark:text-ink-dark">Legal</div>
            <ul className="space-y-1">
              <li>
                <Link href="/privacy" className="hover:text-ink dark:hover:text-ink-dark">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ink dark:hover:text-ink-dark">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-ink dark:hover:text-ink-dark">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-left hover:text-ink dark:hover:text-ink-dark"
                >
                  Cookie preferences
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-4 text-[11px] dark:border-line-dark sm:flex-row sm:items-center sm:justify-between">
          <div>
            The content you paste is processed locally in your browser — it is not uploaded.
            Pages may display ads served by Google.
          </div>
          <div>© {new Date().getFullYear()} TextPreview</div>
        </div>
      </div>
    </footer>
  );
}
