import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with the TextPreview team — feedback, bug reports, privacy questions, partnership inquiries.',
  alternates: { canonical: 'https://textpreview.io/contact' },
};

const EMAIL = 'hello@textpreview.io';

export default function Contact() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        We read every message. Please use the most relevant channel below.
      </p>

      <h2>General &amp; feedback</h2>
      <p>
        Email:{' '}
        <a href={`mailto:${EMAIL}`} className="underline">
          {EMAIL}
        </a>
        . Bug reports, feature requests, and product feedback are all welcome here. We typically
        reply within 3&ndash;5 business days.
      </p>

      <h2>Privacy and data requests</h2>
      <p>
        For privacy-related questions or formal data requests (e.g. GDPR / CCPA),
        please email{' '}
        <a href={`mailto:${EMAIL}?subject=Privacy%20Request`} className="underline">
          {EMAIL}
        </a>{' '}
        with the subject &quot;Privacy Request&quot; and include the URL of the page in
        question. See the{' '}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>{' '}
        for what data we and our partners process.
      </p>

      <h2>Advertising and partnerships</h2>
      <p>
        For sponsorship, partnership, or advertising inquiries beyond programmatic ads, email{' '}
        <a href={`mailto:${EMAIL}?subject=Partnership`} className="underline">
          {EMAIL}
        </a>{' '}
        with the subject &quot;Partnership.&quot;
      </p>

      <h2>Reporting abuse</h2>
      <p>
        If you believe content on TextPreview violates copyright, infringes your rights, or
        otherwise warrants takedown, email{' '}
        <a href={`mailto:${EMAIL}?subject=Abuse%20Report`} className="underline">
          {EMAIL}
        </a>{' '}
        with the subject &quot;Abuse Report&quot; and details of the alleged violation.
      </p>

      <h2>Response time</h2>
      <p>
        TextPreview is operated by a small team. We aim to acknowledge messages within 3&ndash;5
        business days. Urgent security disclosures are handled within 48 hours.
      </p>
    </article>
  );
}
