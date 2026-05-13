'use client';

import { useEffect, useRef } from 'react';
import { useCookieConsent } from './CookieConsent';

const PUBLISHER_ID = process.env.NEXT_PUBLIC_ADSENSE_ID || '';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Loads the AdSense script once consent has been granted.
 * Place once in the root layout.
 */
export function AdSenseScript() {
  const { consent } = useCookieConsent();

  useEffect(() => {
    if (!PUBLISHER_ID) return;
    if (consent !== 'accepted') return;
    if (typeof window === 'undefined') return;
    if (document.querySelector('script[data-tp-adsense]')) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUBLISHER_ID}`;
    s.crossOrigin = 'anonymous';
    s.setAttribute('data-tp-adsense', '1');
    document.head.appendChild(s);
  }, [consent]);

  return null;
}

interface AdSlotProps {
  /** AdSense slot ID, e.g. "1234567890". Optional — when not provided, slot renders an unobtrusive placeholder in dev. */
  slot?: string;
  /** Layout / format hint passed to <ins>. */
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  /** Optional responsive flag (defaults true for "auto"). */
  responsive?: boolean;
  /** Visual hint label so editors can spot ad slots when no script is loaded. */
  label?: string;
  /** Tailwind classes for the container. */
  className?: string;
  /** Min height to reserve so layout doesn't jump while ads load. */
  minHeight?: number;
}

export function AdSlot({
  slot,
  format = 'auto',
  responsive = true,
  label = 'Sponsored',
  className,
  minHeight = 120,
}: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const { consent } = useCookieConsent();
  const enabled = Boolean(PUBLISHER_ID && slot && consent === 'accepted');

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ignore */
    }
  }, [enabled]);

  return (
    <aside
      aria-label="Advertisement"
      className={
        'my-6 overflow-hidden rounded-md border border-dashed border-line text-center text-xs text-ink/45 dark:border-line-dark dark:text-ink-dark/45 ' +
        (className ?? '')
      }
      style={{ minHeight }}
    >
      <div className="px-2 pt-1 text-[10px] uppercase tracking-wider opacity-70">{label}</div>
      {enabled ? (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={PUBLISHER_ID}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive={responsive ? 'true' : 'false'}
        />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-[11px]">
          {PUBLISHER_ID
            ? consent === 'accepted'
              ? 'Ad slot — slot ID not yet configured.'
              : 'Ads are disabled until you accept cookies.'
            : 'Ad slot reserved.'}
        </div>
      )}
    </aside>
  );
}
