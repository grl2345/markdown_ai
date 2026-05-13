import cronstrue from 'cronstrue';
import type { Converter } from './types';
import { errFromException } from './util';

export const timeConverters: Converter[] = [
  {
    id: 'unix-to-iso',
    category: 'time',
    title: 'Unix Timestamp to ISO 8601 Converter',
    blurb: 'Convert Unix timestamps (seconds or ms) into ISO 8601 + local time.',
    description:
      'Convert Unix timestamps (seconds or milliseconds) into ISO 8601 / RFC 3339 dates with timezone-aware output. Runs entirely in your browser.',
    keywords: ['unix timestamp', 'unix to iso', 'epoch to date', 'timestamp converter'],
    fromLang: 'plaintext',
    toLang: 'json',
    fromLabel: 'Unix timestamp',
    toLabel: 'Dates',
    swapWith: 'iso-to-unix',
    examples: [
      { label: 'Seconds', input: '1700000000' },
      { label: 'Milliseconds', input: '1700000000000' },
      { label: 'Now', input: String(Math.floor(Date.now() / 1000)) },
    ],
    related: ['iso-to-unix', 'cron-explain'],
    convert(input) {
      const t = input.trim();
      if (!t) return { output: '' };
      const n = Number(t);
      if (!Number.isFinite(n)) return { output: '', error: { message: 'Not a number' } };
      const ms = t.length >= 13 ? n : n * 1000;
      try {
        const d = new Date(ms);
        const out = {
          iso8601: d.toISOString(),
          rfc2822: d.toUTCString(),
          local: d.toString(),
          seconds: Math.floor(ms / 1000),
          milliseconds: ms,
          relative: relativeTime(ms),
        };
        return { output: JSON.stringify(out, null, 2) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'iso-to-unix',
    category: 'time',
    title: 'ISO 8601 to Unix Timestamp Converter',
    blurb: 'Parse any ISO 8601 / RFC 3339 date into Unix timestamps.',
    description:
      'Convert ISO 8601 / RFC 3339 / human dates into Unix timestamps (seconds and milliseconds).',
    keywords: ['iso to unix', 'date to timestamp', 'iso 8601 timestamp'],
    fromLang: 'plaintext',
    toLang: 'json',
    fromLabel: 'Date',
    toLabel: 'Unix timestamp',
    swapWith: 'unix-to-iso',
    examples: [
      { label: 'ISO', input: '2024-03-15T08:30:00Z' },
      { label: 'Human', input: 'March 15, 2024 8:30 UTC' },
    ],
    related: ['unix-to-iso'],
    convert(input) {
      const t = input.trim();
      if (!t) return { output: '' };
      const d = new Date(t);
      if (Number.isNaN(d.getTime())) return { output: '', error: { message: 'Unparseable date' } };
      const ms = d.getTime();
      return {
        output: JSON.stringify(
          {
            seconds: Math.floor(ms / 1000),
            milliseconds: ms,
            iso8601: d.toISOString(),
            local: d.toString(),
          },
          null,
          2
        ),
      };
    },
  },
  {
    id: 'cron-explain',
    category: 'time',
    title: 'Cron Expression Explainer',
    blurb: 'Explain any cron expression in plain English.',
    description:
      'Paste a cron expression (5- or 6-field) and get a plain English explanation plus the next few run times.',
    keywords: ['cron explain', 'cron parser', 'crontab explain'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Cron expression',
    toLabel: 'Explanation',
    examples: [
      { label: 'Every weekday 9am', input: '0 9 * * 1-5' },
      { label: 'Every 15 minutes', input: '*/15 * * * *' },
      { label: 'First of the month', input: '0 0 1 * *' },
    ],
    related: ['unix-to-iso'],
    convert(input) {
      const t = input.trim();
      if (!t) return { output: '' };
      try {
        const explained = cronstrue.toString(t, { use24HourTimeFormat: true });
        return { output: explained };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
];

function relativeTime(ms: number): string {
  const diff = ms - Date.now();
  const abs = Math.abs(diff);
  const s = Math.round(abs / 1000);
  const m = Math.round(s / 60);
  const h = Math.round(m / 60);
  const d = Math.round(h / 24);
  const sign = diff < 0 ? '' : 'in ';
  const ago = diff < 0 ? ' ago' : '';
  if (s < 60) return `${sign}${s}s${ago}`;
  if (m < 60) return `${sign}${m}m${ago}`;
  if (h < 24) return `${sign}${h}h${ago}`;
  return `${sign}${d}d${ago}`;
}
