import type { Converter } from './types';
import { errFromException } from './util';

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64Encode(s: string): string {
  if (typeof window === 'undefined') return Buffer.from(s, 'utf8').toString('base64');
  const bytes = enc.encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function b64Decode(s: string): string {
  if (typeof window === 'undefined') return Buffer.from(s, 'base64').toString('utf8');
  const bin = atob(s.replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return dec.decode(bytes);
}

function urlSafeB64Decode(s: string): string {
  const norm = s.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '==='.slice((norm.length + 3) % 4);
  return b64Decode(padded);
}

export const encodeConverters: Converter[] = [
  {
    id: 'base64-encode',
    category: 'encode',
    title: 'Base64 Encoder',
    blurb: 'Encode any text or UTF-8 string to Base64.',
    description: 'Encode text to Base64 instantly, in your browser. Handles Unicode correctly.',
    keywords: ['base64 encode', 'text to base64', 'base64 encoder online'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Text',
    toLabel: 'Base64',
    swapWith: 'base64-decode',
    examples: [
      { label: 'Hello', input: 'Hello, World!' },
      { label: 'Unicode', input: '你好,世界 — 安全编码 ✅' },
    ],
    related: ['base64-decode', 'url-encode', 'jwt-decode'],
    convert(input) {
      try {
        return { output: b64Encode(input) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'base64-decode',
    category: 'encode',
    title: 'Base64 Decoder',
    blurb: 'Decode Base64 (and URL-safe Base64) back to text.',
    description: 'Decode Base64 strings to text, handling Unicode and URL-safe variants.',
    keywords: ['base64 decode', 'base64 to text', 'base64 decoder online'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Base64',
    toLabel: 'Text',
    swapWith: 'base64-encode',
    examples: [
      { label: 'Hello', input: 'SGVsbG8sIFdvcmxkIQ==' },
      { label: 'URL-safe', input: 'aGVsbG8td29ybGQ' },
    ],
    related: ['base64-encode', 'jwt-decode', 'url-decode'],
    convert(input) {
      const trimmed = input.trim();
      if (!trimmed) return { output: '' };
      try {
        const decoded = /^[A-Za-z0-9+/=\s]+$/.test(trimmed)
          ? b64Decode(trimmed)
          : urlSafeB64Decode(trimmed);
        return { output: decoded };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'url-encode',
    category: 'encode',
    title: 'URL Encoder',
    blurb: 'Percent-encode strings for use in URLs.',
    description:
      'Encode strings with encodeURIComponent for use in query strings, paths, and URLs.',
    keywords: ['url encode', 'percent encode', 'uri encoder'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Text',
    toLabel: 'URL-encoded',
    swapWith: 'url-decode',
    examples: [{ label: 'Query', input: 'hello world & foo=bar' }],
    related: ['url-decode', 'base64-encode'],
    convert(input) {
      try {
        return { output: encodeURIComponent(input) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'url-decode',
    category: 'encode',
    title: 'URL Decoder',
    blurb: 'Decode percent-encoded URLs and query strings.',
    description: 'Decode URL-encoded strings back to plain text.',
    keywords: ['url decode', 'percent decode', 'uri decoder'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'URL-encoded',
    toLabel: 'Text',
    swapWith: 'url-encode',
    examples: [{ label: 'Query', input: 'hello%20world%20%26%20foo%3Dbar' }],
    related: ['url-encode', 'base64-decode'],
    convert(input) {
      try {
        return { output: decodeURIComponent(input.trim()) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'jwt-decode',
    category: 'encode',
    title: 'JWT Decoder',
    blurb: 'Decode JWT header and payload (no verification).',
    description:
      'Decode the header and payload of any JWT, locally in your browser. Signature is not verified — never paste production tokens into untrusted tools.',
    keywords: ['jwt decode', 'jwt decoder', 'jwt parser online'],
    fromLang: 'plaintext',
    toLang: 'json',
    fromLabel: 'JWT',
    toLabel: 'Decoded JSON',
    examples: [
      {
        label: 'Sample token',
        input:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      },
    ],
    related: ['base64-decode', 'json-formatter'],
    async convert(input) {
      const t = input.trim();
      if (!t) return { output: '' };
      try {
        const parts = t.split('.');
        if (parts.length < 2) return { output: '', error: { message: 'Not a JWT (need 3 segments)' } };
        const header = JSON.parse(urlSafeB64Decode(parts[0]));
        const payload = JSON.parse(urlSafeB64Decode(parts[1]));
        const result = {
          header,
          payload,
          signature: parts[2] ?? '',
          _note:
            'Signature is NOT verified. This decoder is for inspection only — never paste production tokens into untrusted tools.',
        };
        return { output: JSON.stringify(result, null, 2) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'hex-to-text',
    category: 'encode',
    title: 'Hex to Text Converter',
    blurb: 'Decode hex strings into UTF-8 text.',
    description: 'Decode hexadecimal (with or without 0x / spaces) into UTF-8 text.',
    keywords: ['hex to text', 'hex decoder', 'hex to ascii'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Hex',
    toLabel: 'Text',
    swapWith: 'text-to-hex',
    examples: [{ label: 'Hello', input: '48 65 6c 6c 6f' }],
    related: ['text-to-hex', 'base64-decode'],
    convert(input) {
      const clean = input.replace(/^0x/i, '').replace(/[\s,]/g, '');
      if (!clean) return { output: '' };
      if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2 !== 0) {
        return { output: '', error: { message: 'Invalid hex string' } };
      }
      try {
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
        return { output: dec.decode(bytes) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'text-to-hex',
    category: 'encode',
    title: 'Text to Hex Converter',
    blurb: 'Encode UTF-8 text into hex bytes.',
    description: 'Encode UTF-8 text into a hex byte string, optionally space-separated.',
    keywords: ['text to hex', 'hex encoder', 'ascii to hex'],
    fromLang: 'plaintext',
    toLang: 'plaintext',
    fromLabel: 'Text',
    toLabel: 'Hex',
    swapWith: 'hex-to-text',
    options: [
      {
        id: 'separator',
        label: 'Separator',
        type: 'select',
        default: ' ',
        choices: [
          { value: ' ', label: 'Space' },
          { value: '', label: 'None' },
          { value: ', ', label: 'Comma' },
        ],
      },
    ],
    examples: [{ label: 'Hello', input: 'Hello' }],
    related: ['hex-to-text', 'base64-encode'],
    convert(input, opts) {
      const sep = typeof opts.separator === 'string' ? opts.separator : ' ';
      try {
        const bytes = enc.encode(input);
        const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(sep);
        return { output: hex };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
];
