'use client';

import { useEffect, useState } from 'react';

const PERSIST_KEY = 'tp:persist-input';

export function SettingsPanel() {
  const [persist, setPersist] = useState(false);
  const [wipedAt, setWipedAt] = useState<string>('');

  useEffect(() => {
    try {
      setPersist(localStorage.getItem(PERSIST_KEY) === '1');
    } catch {}
  }, []);

  function togglePersist(v: boolean) {
    setPersist(v);
    try {
      localStorage.setItem(PERSIST_KEY, v ? '1' : '0');
    } catch {}
  }

  function wipe() {
    try {
      // Wipe everything we own. Theme too — user can reset cleanly.
      const toRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('tp:')) toRemove.push(k);
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
      setPersist(false);
      setWipedAt(new Date().toLocaleTimeString());
    } catch {}
  }

  return (
    <div className="space-y-6">
      <Section title="Local storage">
        <Row
          title="Remember last input per converter"
          desc="Off by default. When on, each converter restores your previous input on refresh. Nothing leaves your browser."
        >
          <Toggle checked={persist} onChange={togglePersist} />
        </Row>
        <Row
          title="Wipe all TextPreview data"
          desc="Removes theme preference, persisted inputs, and any session cache from this device."
        >
          <button onClick={wipe} className="btn">
            Wipe now
          </button>
        </Row>
        {wipedAt && (
          <p className="text-xs text-ink/55 dark:text-ink-dark/55">Wiped at {wipedAt}.</p>
        )}
      </Section>

      <Section title="About this build">
        <p className="text-sm text-ink/70 dark:text-ink-dark/70">
          TextPreview is a static site. No backend. No tracking. To verify, open DevTools →
          Network and reload — the only requests you should see are to this domain (and Google
          Fonts, only on first load).
        </p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-paper p-5 dark:border-line-dark dark:bg-paper-dark">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink/55 dark:text-ink-dark/55">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="text-sm font-medium">{title}</div>
        {desc && <div className="mt-0.5 text-xs text-ink/55 dark:text-ink-dark/55">{desc}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
        checked ? 'bg-accent dark:bg-accent-dark' : 'bg-line dark:bg-line-dark'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
