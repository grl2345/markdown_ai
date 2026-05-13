import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How TextPreview handles the data you paste, the cookies set by us and our advertising partners, and your rights under GDPR and CCPA.',
  alternates: { canonical: 'https://textpreview.io/privacy' },
};

export default function Privacy() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="text-ink/55 dark:text-ink-dark/55">Last updated: 13 May 2026</p>

      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        This page explains what data TextPreview and its partners collect, how it is used, and
        the choices you have. We try to keep it short and concrete.
      </p>

      <h2>1. The content you paste stays in your browser</h2>
      <p>
        Every conversion on TextPreview runs locally, inside your browser tab, using JavaScript
        delivered by this site. The text you paste into a converter is processed by code that
        executes on your device. We do not upload that text to our servers, store it on our
        servers, or transmit it to third parties. You can verify this by disconnecting your
        network after a page loads &mdash; every converter still works.
      </p>

      <h2>2. Local storage on your device</h2>
      <p>
        We use your browser&apos;s <code>localStorage</code> (not traditional cookies) for a
        small number of first-party preferences:
      </p>
      <ul className="my-3 ml-6 list-disc text-ink/80 dark:text-ink-dark/80">
        <li><code>tp:theme</code> &mdash; light/dark preference.</li>
        <li>
          <code>tp:persist-input</code> &mdash; off by default. When you enable it in Settings,
          each converter restores your last input on refresh; values are stored locally as
          <code> tp:in:&lt;converter-id&gt;</code>. Nothing is uploaded.
        </li>
        <li><code>tp:consent</code> &mdash; remembers your choice on the cookie banner.</li>
      </ul>
      <p>
        You can wipe all of this any time from <a href="/settings" className="underline">Settings &rarr; Wipe now</a>.
      </p>

      <h2>3. Advertising and third-party cookies</h2>
      <p>
        TextPreview is supported in part by advertising. Pages on this site may display ads
        served by <strong>Google AdSense</strong> and its partners.
      </p>
      <p>
        Google and its partners use cookies, web beacons, and similar technologies to serve and
        measure ads. In regions where applicable law allows (and after you opt in via our
        consent banner), some of these cookies may be used for personalised advertising.
        Where required, you can withdraw consent at any time from the &quot;Cookies&quot; link
        in the footer.
      </p>
      <p>
        For details on what Google collects and how to control it, see:
      </p>
      <ul className="my-3 ml-6 list-disc text-ink/80 dark:text-ink-dark/80">
        <li>
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            How Google uses cookies in advertising
          </a>
        </li>
        <li>
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            Google Privacy Policy
          </a>
        </li>
        <li>
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            Manage your Google Ad Settings
          </a>
        </li>
      </ul>
      <p>
        The content you paste into a converter is <strong>not</strong> sent to advertising
        partners.
      </p>

      <h2>4. Analytics</h2>
      <p>
        We may use aggregate, privacy-friendly analytics to count page views and understand
        which converters are most useful. Analytics never receive the content you paste.
      </p>

      <h2>5. Sharing links</h2>
      <p>
        The &quot;Share link&quot; button encodes your input into the URL <em>fragment</em>{' '}
        (after the <code>#</code>). By web standards, URL fragments are <strong>not</strong>{' '}
        transmitted to the server &mdash; only the recipient&apos;s browser sees the content.
      </p>

      <h2>6. Hosting and logs</h2>
      <p>
        The site is served as static files. The hosting provider (e.g. Vercel or Cloudflare)
        may log standard request data such as IP address, user agent, and the requested URL for
        operational and security purposes. The text you paste into a converter is{' '}
        <em>not</em> included in those logs because it never leaves your browser.
      </p>

      <h2>7. Children</h2>
      <p>
        TextPreview is intended for general audiences and is not directed at children under 13.
        We do not knowingly collect personal information from children.
      </p>

      <h2>8. Your rights (GDPR / CCPA)</h2>
      <p>
        If you are in the EEA, UK, or California, you have the right to access, correct, or
        delete personal data held about you, and to object to or restrict certain processing.
        Because TextPreview does not collect personally identifiable information directly, most
        of your interactions are governed by the privacy policies of advertising partners (see
        section 3). For requests directed at us, please use the{' '}
        <a href="/contact" className="underline">
          contact page
        </a>
        .
      </p>

      <h2>9. Changes</h2>
      <p>
        We may update this policy from time to time. The &quot;Last updated&quot; date above
        indicates when this policy was last revised. Material changes will be highlighted on
        the home page for at least 30 days.
      </p>

      <h2>10. Contact</h2>
      <p>
        For any privacy question, please email us via the{' '}
        <a href="/contact" className="underline">
          contact page
        </a>
        .
      </p>
    </article>
  );
}
