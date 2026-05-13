import type { Metadata } from 'next';
import { SettingsPanel } from '@/components/SettingsPanel';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Toggle theme, remember-on-refresh, and wipe local data.',
  alternates: { canonical: 'https://textpreview.io/settings' },
};

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Settings</h1>
      <SettingsPanel />
    </div>
  );
}
