import type { Converter, Category } from './types';
import { formatConverters, formatterConverters } from './format';
import { codeConverters, jsonSchemaConverters } from './code';
import { apiConverters } from './api';
import { encodeConverters } from './encode';
import { timeConverters } from './time';
import { markdownConverters } from './markdown';
import { docxConverters } from './docx';

const ALL: Converter[] = [
  ...docxConverters,
  ...formatConverters,
  ...formatterConverters,
  ...codeConverters,
  ...jsonSchemaConverters,
  ...apiConverters,
  ...encodeConverters,
  ...timeConverters,
  ...markdownConverters,
];

const BY_ID = new Map(ALL.map((c) => [c.id, c]));

export function allConverters(): Converter[] {
  return ALL;
}

export function converterById(id: string): Converter | undefined {
  return BY_ID.get(id);
}

export function convertersByCategory(): Record<Category, Converter[]> {
  const out: Record<Category, Converter[]> = {
    format: [],
    code: [],
    schema: [],
    api: [],
    encode: [],
    time: [],
  };
  for (const c of ALL) out[c.category].push(c);
  return out;
}

export const CATEGORY_META: Record<
  Category,
  { label: string; blurb: string; slug: string; href: string }
> = {
  format: {
    label: 'Format',
    blurb: 'JSON, YAML, TOML, XML, CSV — convert and prettify.',
    slug: 'format',
    href: '/c/format',
  },
  code: {
    label: 'Code Generation',
    blurb: 'Generate TypeScript, Go, Rust, Python from JSON.',
    slug: 'code',
    href: '/c/code',
  },
  schema: {
    label: 'Schema',
    blurb: 'JSON Schema, sample data, SQL DDL.',
    slug: 'schema',
    href: '/c/schema',
  },
  api: {
    label: 'API',
    blurb: 'Convert cURL into fetch, Python, Go, Rust.',
    slug: 'api',
    href: '/c/api',
  },
  encode: {
    label: 'Encoding',
    blurb: 'Base64, URL, Hex, JWT.',
    slug: 'encode',
    href: '/c/encode',
  },
  time: {
    label: 'Time',
    blurb: 'Unix timestamps, ISO 8601, cron expressions.',
    slug: 'time',
    href: '/c/time',
  },
};

export type { Converter } from './types';
