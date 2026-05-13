import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeScript } from '@/components/ThemeScript';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPaletteProvider } from '@/components/CommandPalette';
import { ServiceWorker } from '@/components/ServiceWorker';
import { CookieConsentProvider } from '@/components/CookieConsent';
import { AdSenseScript } from '@/components/AdSense';

const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID || '';

export const metadata: Metadata = {
  metadataBase: new URL('https://textpreview.io'),
  title: {
    default: 'TextPreview — Free online JSON, YAML, CSV & cURL converter',
    template: '%s · TextPreview',
  },
  description:
    'Convert JSON, YAML, XML, CSV, TOML, cURL, Base64, and more — and generate TypeScript, Go, Rust, Python from JSON. Free, no signup, runs in your browser.',
  applicationName: 'TextPreview',
  authors: [{ name: 'TextPreview Team', url: 'https://textpreview.io/about' }],
  keywords: [
    'json to yaml',
    'json to typescript',
    'csv to sql',
    'curl to fetch',
    'json formatter',
    'yaml viewer',
    'base64 decode',
    'jwt decode',
    'online json viewer',
  ],
  openGraph: {
    type: 'website',
    title: 'TextPreview — Convert anything to anything',
    description:
      'Convert JSON, YAML, XML, CSV, TOML, cURL, Base64 and more — and generate TypeScript / Go / Rust / Python from JSON.',
    url: 'https://textpreview.io',
    siteName: 'TextPreview',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TextPreview',
    description: 'Convert anything to anything, in your browser.',
  },
  manifest: '/manifest.webmanifest',
  other: ADSENSE_ID
    ? {
        'google-adsense-account': ADSENSE_ID,
      }
    : undefined,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d12' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen flex flex-col">
        <CookieConsentProvider>
          <CommandPaletteProvider>
            <SiteHeader />
            <main className="flex-1 flex flex-col">{children}</main>
            <SiteFooter />
          </CommandPaletteProvider>
          <AdSenseScript />
        </CookieConsentProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
