import Link from 'next/link';
import type { Metadata } from 'next';
import { CATEGORY_META, convertersByCategory } from '@/lib/converters';
import { OpenPaletteButton } from '@/components/OpenPaletteButton';
import { JsonLd } from '@/components/JsonLd';
import { AdSlot } from '@/components/AdSense';

export const metadata: Metadata = {
  title: 'TextPreview — Convert anything to anything, in your browser',
  description:
    'Paste anything, get the format you need. Convert JSON, YAML, XML, CSV, TOML, cURL, Base64, and generate TypeScript / Go / Rust / Python. Pure browser-side, privacy-first.',
  alternates: { canonical: 'https://textpreview.io' },
};

const FEATURED = [
  'json-to-typescript',
  'json-to-yaml',
  'yaml-to-json',
  'curl-to-fetch',
  'json-to-go',
  'csv-to-json',
  'html-to-markdown',
  'json-to-zod',
  'base64-decode',
  'jwt-decode',
  'unix-to-iso',
];

export default function Home() {
  const byCat = convertersByCategory();
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'TextPreview',
          url: 'https://textpreview.io',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      <section className="mx-auto max-w-3xl py-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Free online JSON, YAML, CSV &amp; cURL converter
        </h1>
        <p className="mt-4 text-base text-ink/65 dark:text-ink-dark/65">
          Convert between JSON, YAML, XML, CSV, TOML. Generate TypeScript, Go, Rust, Python from
          JSON. Decode Base64, JWT, URL-encoded text. All free, all in your browser — paste
          anything, get the format you need.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <OpenPaletteButton />
          <Link href="/json-to-yaml" className="btn">
            Try JSON → YAML
          </Link>
          <Link href="/json-to-typescript" className="btn">
            Try JSON → TypeScript
          </Link>
        </div>
      </section>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} className="mx-auto max-w-4xl" minHeight={90} />

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink/55 dark:text-ink-dark/55">
          Popular conversions
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {FEATURED.map((id) => {
            const list = Object.values(byCat).flat();
            const c = list.find((x) => x.id === id);
            if (!c) return null;
            return (
              <Link
                key={id}
                href={`/${c.id}`}
                className="rounded-md border border-line bg-paper px-3 py-2 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:bg-surface-dark"
              >
                <div className="text-sm font-medium">{c.title.replace(' Converter', '')}</div>
                <div className="mt-0.5 line-clamp-2 text-xs text-ink/55 dark:text-ink-dark/55">
                  {c.blurb}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {(Object.keys(byCat) as (keyof typeof byCat)[]).map((cat) => {
        const list = byCat[cat];
        if (list.length === 0) return null;
        const meta = CATEGORY_META[cat];
        return (
          <section key={cat} className="mt-10">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{meta.label}</h2>
                <p className="text-sm text-ink/55 dark:text-ink-dark/55">{meta.blurb}</p>
              </div>
              <Link
                href={meta.href}
                className="text-xs text-accent hover:underline dark:text-accent-dark"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {list.slice(0, 9).map((c) => (
                <Link
                  key={c.id}
                  href={`/${c.id}`}
                  className="rounded-md border border-line bg-paper px-3 py-2 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:bg-surface-dark"
                >
                  <div className="text-sm font-medium">{c.title.replace(' Converter', '')}</div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-ink/55 dark:text-ink-dark/55">
                    {c.blurb}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <section className="prose-block mx-auto mt-16 max-w-3xl text-sm">
        <h2 className="text-xl font-semibold">What TextPreview is for</h2>
        <p>
          TextPreview is a free online toolkit for developers and technical writers who work
          with structured data. The site bundles dozens of small utilities — converting
          between formats, generating typed code from JSON samples, turning cURL commands
          into runnable code in five languages, decoding common token formats — into a single
          fast, privacy-first interface.
        </p>
        <h2 className="text-xl font-semibold">How it works</h2>
        <p>
          Each tool is a small piece of JavaScript that runs inside your browser tab. When you
          paste text into a converter, the parsing and serialization happens locally; we do not
          upload what you paste to a server. You can confirm this in your browser&apos;s
          DevTools network panel.
        </p>
        <h2 className="text-xl font-semibold">Is it free?</h2>
        <p>
          Yes. The site is free to use and ad-supported. Ads (when shown) are served by Google
          and clearly labeled, and they never receive the content you paste into converters.
          See the <Link href="/privacy" className="underline">privacy policy</Link>,{' '}
          <Link href="/cookies" className="underline">cookie policy</Link>, and{' '}
          <Link href="/terms" className="underline">terms of service</Link> for full details.
        </p>
      </section>
    </div>
  );
}
