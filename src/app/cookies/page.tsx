import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description:
    'How TextPreview uses cookies and similar technologies, including third-party cookies set by Google AdSense.',
  alternates: { canonical: 'https://textpreview.io/cookies' },
};

export default function Cookies() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">Cookie Policy</h1>
      <p className="text-ink/55 dark:text-ink-dark/55">Last updated: 13 May 2026</p>

      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        This page explains the cookies and local storage TextPreview uses, and the choices you
        have.
      </p>

      <h2>What are cookies?</h2>
      <p>
        Cookies are small text files stored on your device by your browser. Sites use them to
        remember preferences, authenticate users, measure usage, and (with third-party scripts)
        serve and measure advertising.
      </p>

      <h2>Cookies and storage we use ourselves</h2>
      <p>
        TextPreview itself uses{' '}
        <strong>only browser <code>localStorage</code></strong>, never traditional cookies, for
        the following first-party purposes:
      </p>
      <ul className="my-3 ml-6 list-disc text-ink/80 dark:text-ink-dark/80">
        <li>
          <code>tp:theme</code> &mdash; remembers your light/dark preference.
        </li>
        <li>
          <code>tp:persist-input</code> &mdash; off by default; when you enable it in{' '}
          <a href="/settings" className="underline">
            Settings
          </a>
          , each converter restores your last input on refresh.
        </li>
        <li>
          <code>tp:in:&lt;converter&gt;</code> &mdash; only present when the above setting is on;
          one entry per converter you used.
        </li>
        <li>
          <code>tp:consent</code> &mdash; remembers your choice on the cookie banner.
        </li>
      </ul>
      <p>
        You can clear these at any time from{' '}
        <a href="/settings" className="underline">
          Settings &rarr; Wipe now
        </a>
        , or from your browser settings.
      </p>

      <h2>Cookies set by advertising partners</h2>
      <p>
        Pages on TextPreview may display advertisements served by{' '}
        <strong>Google AdSense</strong> and its partners. These third parties use cookies and
        similar technologies (web beacons, local storage) to serve and measure ads, including
        personalized advertising in regions where applicable law allows it. Cookies set by these
        partners are <em>not</em> controlled by TextPreview.
      </p>
      <p>You can review and control how Google uses cookies for advertising here:</p>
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
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            Manage your Google Ad Settings
          </a>
        </li>
        <li>
          <a
            href="https://www.youronlinechoices.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            European users: youronlinechoices.com
          </a>
        </li>
        <li>
          <a
            href="https://optout.aboutads.info/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            United States users: aboutads.info
          </a>
        </li>
      </ul>

      <h2>Your consent</h2>
      <p>
        When you first visit TextPreview, a banner asks for your consent to advertising cookies.
        You may accept, reject, or change your choice at any time using the link in the footer.
        Even if you reject advertising cookies, the tools on this Site remain fully functional.
      </p>

      <h2>Analytics</h2>
      <p>
        TextPreview may use privacy-friendly analytics (e.g., aggregate page-view counts) to
        understand which converters are most useful. Analytics never receive the content you
        paste into converters.
      </p>
    </article>
  );
}
