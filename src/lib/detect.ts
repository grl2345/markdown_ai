import type { Lang } from './converters/types';

export interface DetectResult {
  format: Lang;
  confidence: number;
  alternates?: { format: Lang; confidence: number }[];
}

export function detectFormat(rawIn: string): DetectResult {
  const raw = rawIn ?? '';
  const text = raw.trim();
  if (!text) return { format: 'plaintext', confidence: 0 };

  const scores = new Map<Lang, number>();
  const bump = (l: Lang, n: number) => scores.set(l, (scores.get(l) ?? 0) + n);

  // JSON
  try {
    JSON.parse(text);
    bump('json', 1);
  } catch {
    if (/^[\[{]/.test(text) && /[\]}]$/.test(text)) bump('json', 0.35);
  }

  // XML / HTML
  if (/^<\?xml/i.test(text) || /^<[a-zA-Z][^>]*>[\s\S]*<\/[a-zA-Z][^>]*>\s*$/.test(text)) {
    bump('xml', 0.8);
  }
  if (/<!doctype html/i.test(text) || /<html[\s>]/i.test(text) || /<body[\s>]/i.test(text)) {
    bump('html', 0.95);
    scores.delete('xml');
  }

  // Markdown
  let mdHits = 0;
  if (/^#{1,6}\s+\S/m.test(text)) mdHits++;
  if (/^[-*]\s+\S/m.test(text)) mdHits++;
  if (/\[[^\]]+\]\([^\)]+\)/.test(text)) mdHits++;
  if (/\*\*[^*]+\*\*/.test(text)) mdHits++;
  if (/^```/m.test(text)) mdHits++;
  if (mdHits >= 2) bump('markdown', Math.min(0.95, 0.4 + mdHits * 0.15));

  // YAML — must look like keys / lists, won't conflict with JSON
  if (
    !scores.get('json') &&
    /^\s*[A-Za-z_][\w-]*\s*:\s+\S/m.test(text) &&
    !/[{};]/.test(text.split('\n', 1)[0] ?? '')
  ) {
    bump('yaml', 0.65);
  }
  if (/^---\s*$/m.test(text)) bump('yaml', 0.25);

  // TOML
  if (/^\[[A-Za-z0-9_.-]+\]\s*$/m.test(text) || /^[A-Za-z_][\w-]*\s*=\s*\S/m.test(text)) {
    bump('toml', 0.6);
  }

  // CSV
  const lines = text.split('\n').filter((l) => l.trim()).slice(0, 10);
  if (lines.length >= 2) {
    const counts = lines.map((l) => (l.match(/,/g) ?? []).length);
    if (counts[0] >= 1 && counts.every((c) => c === counts[0])) {
      bump('csv', 0.7);
    }
  }

  // SQL
  if (/\b(SELECT|INSERT INTO|UPDATE\s+\w+|DELETE FROM|CREATE TABLE|ALTER TABLE)\b/i.test(text)) {
    bump('sql', 0.9);
  }

  // CSS
  if (/^[.#@a-zA-Z][\w-]*\s*\{[\s\S]*?\}/m.test(text) && !/[<>]/.test(text)) {
    bump('css', 0.65);
  }

  // shell / cURL
  if (/^\s*curl\s+/m.test(text)) bump('shell', 0.95);

  const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return { format: 'plaintext', confidence: 0.2 };
  const [top, ...rest] = sorted;
  return {
    format: top[0],
    confidence: Math.min(1, top[1]),
    alternates: rest.slice(0, 2).map(([format, confidence]) => ({ format, confidence })),
  };
}
