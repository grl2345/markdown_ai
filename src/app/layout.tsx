import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeScript } from '@/components/ThemeScript';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPaletteProvider } from '@/components/CommandPalette';
import { ServiceWorker } from '@/components/ServiceWorker';

export const metadata: Metadata = {
  metadataBase: new URL('https://textpreview.io'),
  title: {
    default: 'TextPreview — Convert anything to anything, in your browser',
    template: '%s · TextPreview',
  },
  description:
    'Convert JSON, YAML, XML, CSV, TOML, cURL, Base64 and more — instantly, privately, in your browser. No upload, no signup.',
  applicationName: 'TextPreview',
  keywords: [
    'json to yaml',
    'json to typescript',
    'csv to sql',
    'curl to fetch',
    'json formatter',
    'yaml viewer',
    'base64 decode',
    'jwt decode',
  ],
  openGraph: {
    type: 'website',
    title: 'TextPreview — Convert anything to anything',
    description:
      'Convert JSON, YAML, XML, CSV, TOML, cURL, Base64 and more. Pure browser-side processing.',
    url: 'https://textpreview.io',
    siteName: 'TextPreview',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TextPreview',
    description: 'Convert anything to anything, in your browser.',
  },
  manifest: '/manifest.webmanifest',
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
        <CommandPaletteProvider>
          <SiteHeader />
          <main className="flex-1 flex flex-col">{children}</main>
          <SiteFooter />
        </CommandPaletteProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
