import type { Converter } from './types';
import { errFromException, indentForOpt } from './util';
import {
  parseJson,
  stringifyJson,
  parseYaml,
  stringifyYaml,
  parseToml,
  stringifyToml,
  parseXml,
  stringifyXml,
  parseCsv,
  stringifyCsv,
} from './parse';

const JSON_EXAMPLE = `{
  "name": "Ada Lovelace",
  "born": 1815,
  "tags": ["mathematician", "writer"],
  "address": { "city": "London", "country": "UK" }
}`;

const YAML_EXAMPLE = `name: Ada Lovelace
born: 1815
tags:
  - mathematician
  - writer
address:
  city: London
  country: UK`;

const TOML_EXAMPLE = `name = "Ada Lovelace"
born = 1815
tags = ["mathematician", "writer"]

[address]
city = "London"
country = "UK"`;

const XML_EXAMPLE = `<person>
  <name>Ada Lovelace</name>
  <born>1815</born>
  <tags>
    <tag>mathematician</tag>
    <tag>writer</tag>
  </tags>
</person>`;

const CSV_EXAMPLE = `name,born,city
Ada Lovelace,1815,London
Grace Hopper,1906,New York
Alan Turing,1912,London`;

const indentOption = {
  id: 'indent',
  label: 'Indent',
  type: 'select' as const,
  default: '2',
  choices: [
    { value: '2', label: '2 spaces' },
    { value: '4', label: '4 spaces' },
    { value: '\t', label: 'Tab' },
  ],
};

type Pivot = 'json' | 'yaml' | 'toml' | 'xml' | 'csv';

const parsers: Record<Pivot, (s: string) => unknown> = {
  json: parseJson,
  yaml: parseYaml,
  toml: parseToml,
  xml: parseXml,
  csv: parseCsv,
};

function stringify(format: Pivot, data: unknown, opts: Record<string, unknown>): string {
  switch (format) {
    case 'json':
      return stringifyJson(data, indentForOpt(opts));
    case 'yaml': {
      const i = opts.indent === '\t' ? 4 : indentForOpt(opts);
      return stringifyYaml(data, i);
    }
    case 'toml':
      return stringifyToml(data as Record<string, unknown>);
    case 'xml':
      return stringifyXml(data);
    case 'csv':
      return stringifyCsv(data);
  }
}

function pair(
  from: Pivot,
  to: Pivot,
  examples: { label: string; input: string }[],
  extras: Partial<Converter> = {}
): Converter {
  const Capital: Record<Pivot, string> = {
    json: 'JSON',
    yaml: 'YAML',
    toml: 'TOML',
    xml: 'XML',
    csv: 'CSV',
  };
  return {
    id: `${from}-to-${to}`,
    category: 'format',
    title: `${Capital[from]} to ${Capital[to]} Converter`,
    blurb: `Convert ${Capital[from]} to ${Capital[to]} instantly, in your browser.`,
    description: `Convert ${Capital[from]} to ${Capital[to]} online. Paste your ${Capital[from]} and get clean ${Capital[to]} output. No upload, no signup, runs entirely in your browser.`,
    keywords: [
      `${from} to ${to}`,
      `${from} to ${to} converter`,
      `convert ${from} to ${to}`,
      `${from} ${to}`,
    ],
    fromLang: from,
    toLang: to,
    fromLabel: Capital[from],
    toLabel: Capital[to],
    swapWith: `${to}-to-${from}`,
    options: ['json', 'yaml'].includes(to) ? [indentOption] : undefined,
    examples,
    convert(input, opts) {
      if (!input.trim()) return { output: '' };
      try {
        const data = parsers[from](input);
        return { output: stringify(to, data, opts) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
    related: [
      `${from}-to-${to === 'json' ? 'yaml' : 'json'}`,
      `${to}-to-${from === 'json' ? 'yaml' : 'json'}`,
      `${from}-formatter`,
    ].filter((id) => id !== `${from}-to-${to}`),
    ...extras,
  };
}

export const formatConverters: Converter[] = [
  pair('json', 'yaml', [
    { label: 'Person', input: JSON_EXAMPLE },
    {
      label: 'Array of records',
      input: `[
  {"id": 1, "title": "Refactor parser", "done": true},
  {"id": 2, "title": "Add CSV examples", "done": false}
]`,
    },
  ]),
  pair('yaml', 'json', [
    { label: 'Person', input: YAML_EXAMPLE },
    {
      label: 'GitHub Actions',
      input: `name: CI
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm test`,
    },
  ]),
  pair('json', 'toml', [{ label: 'Person', input: JSON_EXAMPLE }]),
  pair('toml', 'json', [{ label: 'Person', input: TOML_EXAMPLE }]),
  pair('json', 'xml', [{ label: 'Person', input: JSON_EXAMPLE }]),
  pair('xml', 'json', [{ label: 'Person', input: XML_EXAMPLE }]),
  pair('json', 'csv', [
    {
      label: 'Records',
      input: `[
  {"name": "Ada Lovelace", "born": 1815, "city": "London"},
  {"name": "Grace Hopper", "born": 1906, "city": "New York"},
  {"name": "Alan Turing", "born": 1912, "city": "London"}
]`,
    },
  ]),
  pair('csv', 'json', [{ label: 'People', input: CSV_EXAMPLE }]),
  pair('yaml', 'toml', [{ label: 'Person', input: YAML_EXAMPLE }]),
  pair('toml', 'yaml', [{ label: 'Person', input: TOML_EXAMPLE }]),
];

// Single-format "formatter" / "viewer" converters that pretty-print in place.
function selfFormatter(fmt: Pivot): Converter {
  const Capital: Record<Pivot, string> = {
    json: 'JSON',
    yaml: 'YAML',
    toml: 'TOML',
    xml: 'XML',
    csv: 'CSV',
  };
  return {
    id: `${fmt}-formatter`,
    category: 'format',
    title: `${Capital[fmt]} Formatter & Validator`,
    blurb: `Format, prettify, and validate ${Capital[fmt]} in your browser.`,
    description: `Online ${Capital[fmt]} formatter. Paste any ${Capital[fmt]} to prettify, validate, and inspect with syntax highlighting. Runs entirely in your browser.`,
    keywords: [
      `${fmt} formatter`,
      `${fmt} validator`,
      `${fmt} prettifier`,
      `online ${fmt} viewer`,
    ],
    fromLang: fmt,
    toLang: fmt,
    fromLabel: Capital[fmt],
    toLabel: `Formatted ${Capital[fmt]}`,
    options: fmt === 'json' || fmt === 'yaml' ? [indentOption] : undefined,
    examples: [
      {
        label: 'Sample',
        input:
          fmt === 'json'
            ? JSON_EXAMPLE
            : fmt === 'yaml'
            ? YAML_EXAMPLE
            : fmt === 'toml'
            ? TOML_EXAMPLE
            : fmt === 'xml'
            ? XML_EXAMPLE
            : CSV_EXAMPLE,
      },
    ],
    convert(input, opts) {
      if (!input.trim()) return { output: '' };
      try {
        const data = parsers[fmt](input);
        return { output: stringify(fmt, data, opts) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
    related: [`${fmt}-to-yaml`, `${fmt}-to-json`, `${fmt}-to-xml`].filter(
      (id) => id !== `${fmt}-to-${fmt}`
    ),
  };
}

export const formatterConverters: Converter[] = (
  ['json', 'yaml', 'toml', 'xml', 'csv'] as Pivot[]
).map(selfFormatter);
