import Link from 'next/link';
import type { Metadata } from 'next';
import { CATEGORY_META, convertersByCategory } from '@/lib/converters';
import { OpenPaletteButton } from '@/components/OpenPaletteButton';
import { JsonLd } from '@/components/JsonLd';
import { AdSlot } from '@/components/AdSense';

export const metadata: Metadata = {
  title: 'Markdown Text — Free Markdown Converter for Word, PDF, HTML',
  description:
    'Convert Markdown to DOCX, DOCX to Markdown, HTML to Markdown, and Markdown to PDF. Plus 50+ format converters. Private, fast, and browser-based.',
  alternates: { canonical: 'https://textpreview.io' },
};

const HERO_TOOLS = [
  {
    id: 'markdown-to-word',
    icon: 'W',
    iconBg: 'bg-blue-600',
    title: 'Markdown to Word',
    blurb: 'Convert .md files into clean .docx documents.',
  },
  {
    id: 'docx-to-markdown',
    icon: 'M',
    iconBg: 'bg-emerald-600',
    title: 'DOCX to Markdown',
    blurb: 'Turn Word documents into clean Markdown.',
  },
  {
    id: 'html-to-markdown',
    icon: 'H',
    iconBg: 'bg-orange-600',
    title: 'HTML to Markdown',
    blurb: 'Convert HTML into readable Markdown.',
  },
  {
    id: 'markdown-to-pdf',
    icon: 'P',
    iconBg: 'bg-red-600',
    title: 'Markdown to PDF',
    blurb: 'Export Markdown as polished PDF reports.',
  },
];

const POPULAR = [
  { id: 'markdown-to-word', blurb: 'Convert .md files into clean .docx documents.' },
  { id: 'docx-to-markdown', blurb: 'Turn Word documents into clean Markdown for docs, CMS, or AI workflows.' },
  { id: 'html-to-markdown', blurb: 'Convert HTML into readable Markdown without noisy tags.' },
  { id: 'markdown-to-pdf', blurb: 'Export Markdown as polished PDF reports.' },
  { id: 'chatgpt-to-word', blurb: 'Paste ChatGPT Markdown and download a shareable Word document.' },
  { id: 'markdown-to-html', blurb: 'Render Markdown to clean HTML with syntax highlighting.' },
  { id: 'json-to-yaml', blurb: 'Convert JSON to YAML format instantly.' },
  { id: 'json-to-typescript', blurb: 'Generate TypeScript interfaces from JSON.' },
  { id: 'curl-to-fetch', blurb: 'Convert cURL commands to JavaScript fetch calls.' },
  { id: 'csv-to-json', blurb: 'Transform CSV data into JSON arrays.' },
];

const FEATURES = [
  { title: 'Private & Secure', desc: 'All files stay in your browser. Nothing is uploaded to any server.' },
  { title: 'No Signup Required', desc: 'Start converting instantly. No account, no email, no friction.' },
  { title: 'GFM Support', desc: 'Full GitHub-Flavored Markdown: tables, task lists, code blocks, and more.' },
  { title: 'Clean Output', desc: 'Get properly formatted documents with headings, lists, tables, and styles.' },
  { title: '50+ Converters', desc: 'JSON, YAML, XML, CSV, TOML, cURL, Base64, JWT, and code generators.' },
  { title: 'Works Offline', desc: 'PWA support means you can convert even without internet.' },
];

const USE_CASES = [
  { title: 'Technical Writers', desc: 'Convert Markdown docs to Word for review and collaboration with non-technical stakeholders.' },
  { title: 'AI Workflows', desc: 'Turn ChatGPT and Claude outputs into formatted Word documents for reports and presentations.' },
  { title: 'Knowledge Bases', desc: 'Convert Word documents to Markdown for static site generators, wikis, and documentation platforms.' },
  { title: 'Web Developers', desc: 'Strip HTML into clean Markdown for CMS imports, READMEs, and content migration.' },
];

const FAQ = [
  { q: 'Is Markdown Text free to use?', a: 'Yes. All tools are free with no signup required. The site is supported by optional ads.' },
  { q: 'Are my files uploaded to a server?', a: 'No. All processing happens in your browser using JavaScript. Your data never leaves your device.' },
  { q: 'What Markdown features are supported?', a: 'Full GitHub-Flavored Markdown (GFM): headings, bold, italic, tables, code blocks, links, images, blockquotes, lists, and more.' },
  { q: 'Can I convert DOCX files larger than 10 MB?', a: 'The current limit is 10 MB for file uploads. For larger files, consider splitting them into smaller sections.' },
  { q: 'Does the Word export preserve formatting?', a: 'Yes. Headings, bold, italic, code blocks, tables, lists, blockquotes, and links are all preserved in the generated DOCX file.' },
  { q: 'Can I use this on mobile?', a: 'Yes. The site is fully responsive and works on phones, tablets, and desktop browsers.' },
];

export default function Home() {
  const byCat = convertersByCategory();
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Markdown Text',
          url: 'https://textpreview.io',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-3xl py-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
          Free Markdown Converter for Word, PDF, HTML, and AI Workflows
        </h1>
        <p className="mt-4 text-base text-ink/65 dark:text-ink-dark/65">
          Convert Markdown to DOCX, DOCX to Markdown, HTML to Markdown, and Markdown to PDF.
          Private, fast, and browser-based.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/markdown-to-word" className="btn btn-primary">
            Convert Markdown to Word
          </Link>
          <OpenPaletteButton label="Explore all tools" />
        </div>
      </section>

      {/* Hero Tool Cards */}
      <section className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {HERO_TOOLS.map((t) => (
          <Link
            key={t.id}
            href={`/${t.id}`}
            className="group flex items-start gap-3 rounded-lg border border-line bg-paper px-4 py-4 transition-colors hover:border-accent/40 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:border-accent-dark/40 dark:hover:bg-surface-dark"
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-bold text-white ${t.iconBg}`}>
              {t.icon}
            </span>
            <div>
              <div className="text-sm font-semibold">{t.title}</div>
              <div className="mt-0.5 text-xs text-ink/55 dark:text-ink-dark/55">{t.blurb}</div>
            </div>
          </Link>
        ))}
      </section>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} className="mx-auto mt-8 max-w-4xl" minHeight={90} />

      {/* Popular Tools */}
      <section className="mt-12">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Popular tools</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {POPULAR.map((p) => (
            <Link
              key={p.id}
              href={`/${p.id}`}
              className="rounded-md border border-line bg-paper px-3 py-2 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:bg-surface-dark"
            >
              <div className="text-sm font-medium">{p.id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace('Docx', 'DOCX').replace('Chatgpt', 'ChatGPT').replace('Pdf', 'PDF').replace('Html', 'HTML').replace('Csv', 'CSV').replace('Json', 'JSON').replace('Yaml', 'YAML').replace('Curl', 'cURL')}</div>
              <div className="mt-0.5 line-clamp-2 text-xs text-ink/55 dark:text-ink-dark/55">
                {p.blurb}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Markdown Text */}
      <section className="mt-16">
        <h2 className="mb-2 text-xl font-semibold tracking-tight">Why Markdown Text</h2>
        <p className="mb-6 text-sm text-ink/65 dark:text-ink-dark/65">
          A free, privacy-first toolkit for converting Markdown and structured data.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg border border-line bg-paper p-4 dark:border-line-dark dark:bg-paper-dark">
              <div className="text-sm font-semibold">{f.title}</div>
              <div className="mt-1 text-xs text-ink/65 dark:text-ink-dark/65">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Formatting */}
      <section className="mt-16">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Supported formatting</h2>
        <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {['Headings (H1-H6)', 'Bold & Italic', 'Tables (GFM)', 'Code Blocks', 'Ordered Lists', 'Unordered Lists', 'Blockquotes', 'Links & Images', 'Strikethrough', 'Inline Code', 'Horizontal Rules', 'Nested Lists'].map((f) => (
            <div key={f} className="flex items-center gap-2 rounded-md border border-line bg-paper px-3 py-2 dark:border-line-dark dark:bg-paper-dark">
              <span className="text-emerald-600 dark:text-emerald-400">&#10003;</span>
              <span className="text-xs">{f}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases */}
      <section className="mt-16">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Use cases</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {USE_CASES.map((u) => (
            <div key={u.title} className="rounded-lg border border-line bg-paper p-4 dark:border-line-dark dark:bg-paper-dark">
              <div className="text-sm font-semibold">{u.title}</div>
              <div className="mt-1 text-xs text-ink/65 dark:text-ink-dark/65">{u.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section className="mt-16 rounded-lg border border-line bg-surface/50 p-6 text-center dark:border-line-dark dark:bg-surface-dark/50">
        <h2 className="text-lg font-semibold">Your data stays on your device</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink/65 dark:text-ink-dark/65">
          Every conversion runs entirely in your browser using JavaScript. No files are uploaded to any server.
          You can verify this in your browser&apos;s DevTools network panel.
        </p>
      </section>

      {/* All Converters by Category */}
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
                View all &rarr;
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

      {/* FAQ */}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Frequently asked questions</h2>
        <div className="divide-y divide-line rounded-md border border-line dark:divide-line-dark dark:border-line-dark">
          {FAQ.map((q, i) => (
            <details key={i} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-medium">
                {q.q}
                <span className="float-right text-ink/40 group-open:rotate-180 dark:text-ink-dark/40">&#9662;</span>
              </summary>
              <p className="mt-2 text-sm text-ink/75 dark:text-ink-dark/75">{q.a}</p>
            </details>
          ))}
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((q) => ({
            '@type': 'Question',
            name: q.q,
            acceptedAnswer: { '@type': 'Answer', text: q.a },
          })),
        }}
      />
    </div>
  );
}
