import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description:
    'About TextPreview — a data conversion playground that runs entirely in your browser, built and maintained by a small independent team.',
  alternates: { canonical: 'https://textpreview.io/about' },
};

export default function About() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">About TextPreview</h1>
      <p className="text-ink/55 dark:text-ink-dark/55">Last updated: 13 May 2026</p>
      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        TextPreview is built around one idea: <strong>paste anything, get the format you
        need.</strong> It is a free, browser-based set of utilities for developers, technical
        writers, and anyone who works with structured data.
      </p>

      <h2>What it does</h2>
      <p>
        It converts between JSON, YAML, TOML, XML, and CSV. It generates idiomatic TypeScript,
        Go, Rust, Python, Pydantic, and Zod from JSON samples. It turns cURL commands into
        fetch, Node, Python <code>requests</code>, Go <code>net/http</code>, and Rust{' '}
        <code>reqwest</code> code. It decodes Base64, URL-encoded text, JWTs, and hex. It
        converts Unix timestamps to ISO 8601 and explains cron expressions. Every conversion
        runs in your browser.
      </p>

      <h2>Why a new one</h2>
      <p>
        Many online JSON/YAML viewers ship code from a dozen third parties, upload your paste to
        a server, and are difficult to use on a phone. TextPreview takes the opposite approach:
        a single static site, conversions performed entirely by code that runs on your device,
        and a UI that works the same on desktop and mobile. Ads (where shown) are clearly
        labeled and never receive the content you paste.
      </p>

      <h2>How it works</h2>
      <p>
        Each converter is a small TypeScript module that declares its inputs, options, examples,
        and a pure conversion function. The site builds to a static bundle, so there is no
        application server in the loop &mdash; your browser does the work.
      </p>

      <h2>Who runs it</h2>
      <p>
        TextPreview is built and maintained by an independent developer team in Asia. We pay for
        the domain and infrastructure out of pocket, with the help of programmatic ads. Reach
        the team via the{' '}
        <Link href="/contact" className="underline">
          contact page
        </Link>
        .
      </p>

      <h2>Legal</h2>
      <p>
        See our{' '}
        <Link href="/terms" className="underline">
          Terms of Service
        </Link>
        ,{' '}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        , and{' '}
        <Link href="/cookies" className="underline">
          Cookie Policy
        </Link>{' '}
        for the full details.
      </p>
    </article>
  );
}
