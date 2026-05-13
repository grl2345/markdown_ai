'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type ConsentState = 'pending' | 'accepted' | 'rejected';

interface Ctx {
  consent: ConsentState;
  openPreferences: () => void;
  accept: () => void;
  reject: () => void;
}

const CTX = createContext<Ctx>({
  consent: 'pending',
  openPreferences: () => {},
  accept: () => {},
  reject: () => {},
});

const STORAGE_KEY = 'tp:consent';

export function useCookieConsent() {
  return useContext(CTX);
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>('pending');
  const [forceOpen, setForceOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'accepted' || stored === 'rejected') {
        setConsent(stored);
      }
    } catch {}
  }, []);

  const accept = useCallback(() => {
    setConsent('accepted');
    setForceOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {}
  }, []);

  const reject = useCallback(() => {
    setConsent('rejected');
    setForceOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'rejected');
    } catch {}
  }, []);

  const openPreferences = useCallback(() => setForceOpen(true), []);

  const value = useMemo<Ctx>(
    () => ({ consent, openPreferences, accept, reject }),
    [consent, openPreferences, accept, reject]
  );

  const showBanner = mounted && (consent === 'pending' || forceOpen);

  return (
    <CTX.Provider value={value}>
      {children}
      {showBanner && (
        <ConsentBanner
          current={consent}
          onAccept={accept}
          onReject={reject}
          onClose={() => setForceOpen(false)}
          allowDismiss={consent !== 'pending'}
        />
      )}
    </CTX.Provider>
  );
}

function ConsentBanner({
  current,
  onAccept,
  onReject,
  onClose,
  allowDismiss,
}: {
  current: ConsentState;
  onAccept: () => void;
  onReject: () => void;
  onClose: () => void;
  allowDismiss: boolean;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-3xl rounded-lg border border-line bg-paper p-4 shadow-lg dark:border-line-dark dark:bg-paper-dark">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 text-sm text-ink/80 dark:text-ink-dark/80">
            <strong className="font-semibold text-ink dark:text-ink-dark">
              We use cookies to support free tools.
            </strong>{' '}
            We use a small amount of local storage to remember preferences, and our advertising
            partner (Google) may set cookies to serve and measure ads. The content you paste
            into a converter stays in your browser. Read our{' '}
            <a href="/privacy" className="underline">
              Privacy Policy
            </a>{' '}
            and{' '}
            <a href="/cookies" className="underline">
              Cookie Policy
            </a>
            .
            {current !== 'pending' && (
              <div className="mt-1 text-xs text-ink/55 dark:text-ink-dark/55">
                Current preference: <strong>{current}</strong>.
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button onClick={onReject} className="btn">
              Reject all
            </button>
            <button onClick={onAccept} className="btn btn-primary">
              Accept all
            </button>
            {allowDismiss && (
              <button
                onClick={onClose}
                aria-label="Close"
                className="btn !px-2"
                title="Close"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
