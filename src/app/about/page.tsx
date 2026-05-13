import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description: 'About TextPreview — a privacy-first data conversion playground.',
  alternates: { canonical: 'https://textpreview.io/about' },
};

export default function About() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">About</h1>
      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        TextPreview is built around one idea: <strong>paste anything, get the format you need.</strong>
      </p>
      <h2>What it does</h2>
      <p>
        It converts between JSON, YAML, TOML, XML, CSV; generates TypeScript / Go / Rust / Python /
        Zod / Pydantic from JSON; converts cURL into fetch, Node, Python, Go, Rust; decodes
        Base64, URL-encoded text, JWT, Hex; explains cron expressions; and a lot more — all
        without uploading anything to a server.
      </p>
      <h2>Why a new one</h2>
      <p>
        Most online JSON/YAML viewers are ad-laden, run analytics, and ship code from a dozen
        third parties. TextPreview is the opposite: a single static bundle, no trackers, every
        conversion runs in your browser. Read more on the{' '}
        <Link href="/privacy" className="underline">
          privacy page
        </Link>
        .
      </p>
      <h2>Open</h2>
      <p>
        The full converter registry is one TypeScript module; new converters are usually
        ~40 lines.
      </p>
    </article>
  );
}
