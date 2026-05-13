import type { Converter } from '@/lib/converters';
import type { ArticleContent, FaqItem } from './types';
import { RICH_ARTICLES } from './rich';

export type { ArticleContent, FaqItem } from './types';

/**
 * Get an article for a converter. Returns a hand-written one when available;
 * otherwise generates a meaningful stub from the converter's metadata.
 */
export function getArticle(c: Converter): ArticleContent {
  const rich = RICH_ARTICLES[c.id];
  if (rich) return rich;
  return generateStub(c);
}

function generateStub(c: Converter): ArticleContent {
  const sameLang = c.fromLang === c.toLang;
  const body = sameLang
    ? formatterBody(c)
    : conversionBody(c);
  const faq = sameLang ? formatterFaq(c) : conversionFaq(c);
  return { body, faq, updated: '2026-05-13' };
}

function conversionBody(c: Converter): string {
  return `## What this converter does

${c.blurb} You paste your ${c.fromLabel} input on the left, and the
${c.toLabel} output appears on the right. Everything runs locally in your
browser — your data never leaves your device.

## When to use it

Converting from ${c.fromLabel} to ${c.toLabel} is most useful when you are
moving between two systems that prefer different formats: one writes
${c.fromLabel}, another reads ${c.toLabel}. Rather than copy-paste row by row
or write a throwaway script, you can convert in one step, eyeball the result,
and copy it where it needs to go.

Typical cases include:

- Adapting an existing ${c.fromLabel} sample to a tool or framework that wants ${c.toLabel}.
- Producing a fixture or test input for code that consumes ${c.toLabel}.
- Re-formatting data captured from one source for consumption by another.

## How the conversion works

The page contains a parser for ${c.fromLabel} and a serializer for ${c.toLabel}.
Both are pure JavaScript modules loaded into your browser. When you change the
input, the output is regenerated in milliseconds. Common conversion options
(such as indent width, or top-level type names) are exposed below the editor
as small controls — pick whichever suits your downstream consumer.

If a conversion fails because the input is malformed, an error message points
to the line and column where parsing went wrong. Fix the underlying input and
the output regenerates automatically.

## Tips

- Use a representative sample. Edge cases (\`null\`, empty arrays, missing
  fields) often shape the output more than the obvious values.
- If you have several samples, prefer a single array containing all of them —
  most converters infer optional fields and types from multiple instances.
- For very large inputs, prefer a command-line tool: this page is optimised
  for interactive use up to a few megabytes.

## Privacy

The conversion is fully client-side. Nothing you paste is uploaded or logged
on our servers. See the [privacy policy](/privacy) for details and the
[cookie policy](/cookies) for what advertising cookies our partners may set.`;
}

function formatterBody(c: Converter): string {
  return `## What this tool does

${c.blurb} Paste your ${c.fromLabel}, and the prettified version appears on the
right. Parsing errors are flagged with the offending line so you can fix the
input quickly.

## When to use it

- Cleaning up an unreadable, single-line ${c.fromLabel} blob before reviewing
  it.
- Validating that an external system produced parseable ${c.fromLabel}.
- Diffing two snapshots that were minified differently.
- Generating a canonical, well-indented version for commits or code reviews.

## How it works

The page parses your ${c.fromLabel} into an in-memory tree, then re-serializes
it with consistent indentation. Because the round-trip goes through a real
parser, syntactic noise (extra whitespace, redundant quoting) is normalised
and any malformed input is surfaced immediately rather than silently passed
through.

## Tips

- If your input contains a trailing comma or an unquoted key that's actually
  JSON5 / JSONC, a strict ${c.fromLabel} parser will refuse it — strip those
  characters first, or use a JSON5-aware converter.
- Some formatters re-order keys alphabetically; this one preserves insertion
  order so your diffs stay sensible.

## Privacy

The formatting happens entirely client-side. Your input never leaves your
browser. See the [privacy policy](/privacy).`;
}

function conversionFaq(c: Converter): FaqItem[] {
  return [
    {
      q: `What is ${c.fromLabel} to ${c.toLabel} conversion useful for?`,
      a: `${c.blurb} It's most useful when you have data in ${c.fromLabel} and need to feed it to a tool or system that prefers ${c.toLabel}, or when you're preparing fixtures and want them in a different format than the source.`,
    },
    {
      q: 'Is my input uploaded to a server?',
      a: 'No. All parsing and serialization runs in your browser using code that this page loaded. You can verify by disconnecting your network after the page loads — the conversion still works.',
    },
    {
      q: 'How large an input can the converter handle?',
      a: 'A few megabytes is comfortable. Beyond that, the parser may briefly block the UI thread. For very large inputs, prefer a command-line tool.',
    },
    {
      q: 'What happens when the input is invalid?',
      a: 'The error message below the editor points to the line and column where parsing failed. Fix the underlying issue and the output regenerates automatically.',
    },
  ];
}

function formatterFaq(c: Converter): FaqItem[] {
  return [
    {
      q: `Does this tool validate my ${c.fromLabel}?`,
      a: 'Yes. The page parses your input with a strict parser, and any syntax error is reported with a line and column number.',
    },
    {
      q: 'Will it change my data?',
      a: 'No. Formatting only normalises whitespace and quoting. The underlying values (keys, strings, numbers, structure) are preserved.',
    },
    {
      q: 'Are keys reordered?',
      a: 'No — insertion order is preserved so your diffs remain readable. Some other formatters alphabetise keys; this one does not.',
    },
    {
      q: 'Is my input uploaded anywhere?',
      a: 'No. All formatting runs in your browser. Nothing is sent to a server. See our privacy policy for details.',
    },
  ];
}
