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
    default: 'Markdown Text — Free Markdown Converter for Word, PDF, HTML',
    template: '%s · Markdown Text',
  },
  description:
    'Convert Markdown to Word, DOCX to Markdown, HTML to Markdown, and Markdown to PDF. Plus 50+ format converters. Free, private, browser-based.',
  applicationName: 'Markdown Text',
  authors: [{ name: 'Markdown Text', url: 'https://textpreview.io/about' }],
  keywords: [
    'markdown to word',
    'markdown to docx',
    'docx to markdown',
    'html to markdown',
    'markdown to pdf',
    'chatgpt to word',
    'markdown converter',
    'md to docx',
    'json to yaml',
    'json to typescript',
  ],
  openGraph: {
    type: 'website',
    title: 'Markdown Text — Free Markdown Conversion Toolkit',
    description:
      'Convert Markdown to DOCX, DOCX to Markdown, HTML to Markdown, and Markdown to PDF. Private, fast, browser-based.',
    url: 'https://textpreview.io',
    siteName: 'Markdown Text',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Markdown Text',
    description: 'Free Markdown converter for Word, PDF, HTML, and AI workflows.',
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
