import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy',
  description:
    'TextPreview processes everything in your browser. No upload, no tracking, no third-party services.',
  alternates: { canonical: 'https://textpreview.io/privacy' },
};

export default function Privacy() {
  return (
    <article className="prose-block mx-auto w-full max-w-3xl px-4 py-10 text-sm">
      <h1 className="mb-3 text-3xl font-semibold tracking-tight">Privacy</h1>
      <p className="text-base text-ink/70 dark:text-ink-dark/70">
        TextPreview is a privacy-first tool. Everything you paste stays on your device.
      </p>

      <h2>What we do NOT do</h2>
      <p>
        We do not send your input to a server. We do not store your input on a server. We do not
        load Google Analytics, Mixpanel, Segment, or any third-party tracking script. We do not
        require a sign-up. We do not set marketing cookies.
      </p>

      <h2>What we DO do</h2>
      <p>
        All parsing, conversion, and rendering happens locally, inside your browser tab, using
        JavaScript loaded from this site and cached by your browser. You can disconnect your
        network after the page loads and every converter still works.
      </p>
      <p>
        We use <code>localStorage</code> for two optional things, both off by default:
        remembering your theme (light/dark) and — if you turn it on in{' '}
        <a href="/settings">Settings</a> — your last input per converter so you don&apos;t lose
        work on refresh. You can wipe both at any time from the Settings page.
      </p>

      <h2>Sharing</h2>
      <p>
        The &quot;Share link&quot; button puts your input into the URL fragment (
        <code>#i=...</code>), which by web standards is <em>never sent to the server</em>. The
        recipient&apos;s browser decodes the fragment locally.
      </p>

      <h2>Hosting</h2>
      <p>
        The site is served as static files. The hosting provider may log standard request data
        (IP, user-agent) for operational purposes. No content of your conversions is included in
        those logs.
      </p>
    </article>
  );
}
