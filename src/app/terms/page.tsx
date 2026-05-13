import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service for TextPreview — the legal terms that govern your use of this site.',
  alternates: { canonical: 'https://textpreview.io/terms' },
};

export default function Terms() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">Terms of Service</h1>
      <p className="text-ink/55 dark:text-ink-dark/55">Last updated: 13 May 2026</p>

      <h2>1. Acceptance of terms</h2>
      <p>
        By accessing or using TextPreview (the &quot;Site&quot;), you agree to be bound by these
        Terms of Service. If you do not agree, please do not use the Site.
      </p>

      <h2>2. Use of the service</h2>
      <p>
        TextPreview provides browser-based text and data conversion utilities free of charge.
        You may use the Site for any lawful personal or commercial purpose. You may not use the
        Site to violate any law, infringe any third-party rights, or interfere with the Site&apos;s
        operation.
      </p>

      <h2>3. No warranty</h2>
      <p>
        The Site is provided &quot;as is&quot; and &quot;as available,&quot; without warranties of
        any kind, express or implied, including merchantability, fitness for a particular
        purpose, or non-infringement. We make no guarantee that the conversions are bug-free or
        suitable for any specific use case. You are responsible for verifying any output before
        using it in production.
      </p>

      <h2>4. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, TextPreview and its operators shall not be
        liable for any indirect, incidental, special, consequential, or punitive damages
        arising out of or in connection with your use of the Site, including but not limited
        to loss of data, lost profits, or business interruption.
      </p>

      <h2>5. Privacy</h2>
      <p>
        Use of the Site is also governed by our{' '}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>{' '}
        and{' '}
        <a href="/cookies" className="underline">
          Cookie Policy
        </a>
        .
      </p>

      <h2>6. Intellectual property</h2>
      <p>
        The Site&apos;s code, branding, and original content are owned by the operator. You
        retain ownership of any input you paste into the Site; that input is processed
        client-side and is not collected, stored, or transmitted by us.
      </p>

      <h2>7. Advertising</h2>
      <p>
        Pages on this Site may display advertisements served by Google or its partners. Ads are
        labeled and are independent from the Site&apos;s tools. See the{' '}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>{' '}
        for details on how advertising partners may use cookies and similar technologies.
      </p>

      <h2>8. Changes</h2>
      <p>
        We may update these terms from time to time. The &quot;Last updated&quot; date above
        indicates when these terms were last revised. Continued use of the Site after a change
        constitutes acceptance of the new terms.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions about these terms? See the{' '}
        <a href="/contact" className="underline">
          contact page
        </a>
        .
      </p>
    </article>
  );
}
