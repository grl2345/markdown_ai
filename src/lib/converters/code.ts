import {
  quicktype,
  InputData,
  jsonInputForTargetLanguage,
} from 'quicktype-core';
import type { Converter, Lang } from './types';
import { boolOpt, errFromException } from './util';

const JSON_SAMPLE = `{
  "id": 42,
  "name": "Ada Lovelace",
  "verified": true,
  "tags": ["mathematician", "writer"],
  "address": { "city": "London", "country": "UK" },
  "createdAt": "1815-12-10T00:00:00Z"
}`;

const JSON_ARRAY_SAMPLE = `[
  { "id": 1, "title": "Refactor parser", "done": true,  "priority": 2 },
  { "id": 2, "title": "Add CSV examples", "done": false, "priority": 1 },
  { "id": 3, "title": "Write SEO copy",   "done": false, "priority": 3 }
]`;

interface Spec {
  id: string;
  language: string;
  title: string;
  blurb: string;
  toLang: Lang;
  toLabel: string;
  keywords: string[];
  rendererOptions?: Record<string, string>;
}

const SPECS: Spec[] = [
  {
    id: 'json-to-typescript',
    language: 'typescript',
    title: 'JSON to TypeScript Interface Converter',
    blurb: 'Generate TypeScript interfaces from any JSON payload.',
    toLang: 'typescript',
    toLabel: 'TypeScript',
    keywords: [
      'json to typescript',
      'json to ts interface',
      'json to type',
      'typescript from json',
    ],
    rendererOptions: { 'just-types': 'true', 'prefer-types': 'true', 'prefer-unions': 'true' },
  },
  {
    id: 'json-to-go',
    language: 'go',
    title: 'JSON to Go Struct Converter',
    blurb: 'Generate idiomatic Go structs with JSON tags from sample JSON.',
    toLang: 'go',
    toLabel: 'Go',
    keywords: ['json to go', 'json to go struct', 'go struct from json'],
    rendererOptions: { 'just-types': 'true', 'package': 'main' },
  },
  {
    id: 'json-to-rust',
    language: 'rust',
    title: 'JSON to Rust Struct Converter',
    blurb: 'Generate Rust structs (with Serde) from sample JSON.',
    toLang: 'rust',
    toLabel: 'Rust',
    keywords: ['json to rust', 'json to rust struct', 'serde from json'],
    rendererOptions: { 'just-types': 'true', density: 'normal' },
  },
  {
    id: 'json-to-python',
    language: 'python',
    title: 'JSON to Python Dataclass Converter',
    blurb: 'Generate typed Python dataclasses from JSON.',
    toLang: 'python',
    toLabel: 'Python',
    keywords: ['json to python', 'json to dataclass', 'python from json'],
    rendererOptions: { 'just-types': 'true', 'python-version': '3.7' },
  },
  {
    id: 'json-to-pydantic',
    language: 'python',
    title: 'JSON to Pydantic Model Converter',
    blurb: 'Generate Pydantic v2-style Python models from JSON.',
    toLang: 'python',
    toLabel: 'Python (Pydantic)',
    keywords: ['json to pydantic', 'pydantic from json', 'json to pydantic model'],
    rendererOptions: { 'just-types': 'true', 'python-version': '3.7', pydantic: 'true' },
  },
  {
    id: 'json-to-zod',
    language: 'typescript-zod',
    title: 'JSON to Zod Schema Converter',
    blurb: 'Generate Zod runtime schemas (+ inferred TS types) from JSON.',
    toLang: 'typescript',
    toLabel: 'Zod (TypeScript)',
    keywords: ['json to zod', 'json to zod schema', 'zod from json'],
  },
  {
    id: 'json-to-kotlin',
    language: 'kotlin',
    title: 'JSON to Kotlin Data Class Converter',
    blurb: 'Generate Kotlin data classes from JSON.',
    toLang: 'plaintext',
    toLabel: 'Kotlin',
    keywords: ['json to kotlin', 'json to data class', 'kotlinx serialization'],
    rendererOptions: { 'just-types': 'true' },
  },
  {
    id: 'json-to-swift',
    language: 'swift',
    title: 'JSON to Swift Codable Converter',
    blurb: 'Generate Swift structs conforming to Codable from JSON.',
    toLang: 'plaintext',
    toLabel: 'Swift',
    keywords: ['json to swift', 'json to codable', 'swift struct from json'],
    rendererOptions: { 'just-types': 'true' },
  },
];

const topLevelOption = {
  id: 'topLevel',
  label: 'Top-level name',
  type: 'select' as const,
  default: 'Root',
  choices: [
    { value: 'Root', label: 'Root' },
    { value: 'User', label: 'User' },
    { value: 'Response', label: 'Response' },
    { value: 'Item', label: 'Item' },
  ],
};

function build(spec: Spec): Converter {
  return {
    id: spec.id,
    category: 'code',
    title: spec.title,
    blurb: spec.blurb,
    description: `Generate ${spec.toLabel} from JSON. Paste any JSON sample and get production-ready ${spec.toLabel} you can drop straight into your project. Runs entirely in your browser.`,
    keywords: spec.keywords,
    fromLang: 'json',
    toLang: spec.toLang,
    fromLabel: 'JSON',
    toLabel: spec.toLabel,
    options: [topLevelOption],
    examples: [
      { label: 'User object', input: JSON_SAMPLE },
      { label: 'Array of records', input: JSON_ARRAY_SAMPLE },
    ],
    related: [
      'json-to-typescript',
      'json-to-go',
      'json-to-python',
      'json-to-rust',
      'json-to-zod',
    ].filter((id) => id !== spec.id),
    async convert(input, opts) {
      if (!input.trim()) return { output: '' };
      try {
        // Validate JSON early for a clean error message
        JSON.parse(input);
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
      try {
        const topLevel =
          typeof opts.topLevel === 'string' && opts.topLevel ? opts.topLevel : 'Root';
        const jsonInput = jsonInputForTargetLanguage(spec.language);
        await jsonInput.addSource({ name: topLevel, samples: [input] });
        const inputData = new InputData();
        inputData.addInput(jsonInput);
        const result = await quicktype({
          inputData,
          lang: spec.language,
          rendererOptions: spec.rendererOptions ?? {},
        });
        return { output: result.lines.join('\n').trim() };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  };
}

export const codeConverters: Converter[] = SPECS.map(build);

// JSON ↔ JSON Schema
import toJsonSchema from 'to-json-schema';
import jsf from 'json-schema-faker';

export const jsonSchemaConverters: Converter[] = [
  {
    id: 'json-to-json-schema',
    category: 'schema',
    title: 'JSON to JSON Schema Converter',
    blurb: 'Infer a JSON Schema (draft-07) from a JSON sample.',
    description:
      'Generate a JSON Schema from any JSON sample. Useful for validation, OpenAPI specs, and codegen. Runs entirely in your browser.',
    keywords: ['json to json schema', 'json schema from json', 'jsonschema generator'],
    fromLang: 'json',
    toLang: 'json',
    fromLabel: 'JSON',
    toLabel: 'JSON Schema',
    examples: [{ label: 'User object', input: JSON_SAMPLE }],
    related: ['json-schema-to-sample', 'json-to-typescript', 'json-to-zod'],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const data = JSON.parse(input);
        const schema = toJsonSchema(data, { required: true });
        return { output: JSON.stringify(schema, null, 2) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'json-schema-to-sample',
    category: 'schema',
    title: 'JSON Schema to Sample Data Generator',
    blurb: 'Generate plausible sample data from a JSON Schema.',
    description:
      'Paste a JSON Schema, get a realistic sample JSON document. Useful for testing, fixtures, and API mocking. All generation happens in your browser.',
    keywords: ['json schema sample', 'json schema example', 'jsf', 'mock from schema'],
    fromLang: 'json',
    toLang: 'json',
    fromLabel: 'JSON Schema',
    toLabel: 'Sample JSON',
    options: [
      {
        id: 'fillBlanks',
        type: 'boolean',
        label: 'Use placeholder defaults',
        default: true,
      },
    ],
    examples: [
      {
        label: 'User schema',
        input: `{
  "type": "object",
  "required": ["id", "name"],
  "properties": {
    "id": { "type": "integer" },
    "name": { "type": "string", "minLength": 2 },
    "email": { "type": "string", "format": "email" },
    "tags": { "type": "array", "items": { "type": "string" } }
  }
}`,
      },
    ],
    related: ['json-to-json-schema', 'json-to-typescript'],
    convert(input, opts) {
      if (!input.trim()) return { output: '' };
      try {
        const schema = JSON.parse(input);
        jsf.option({ fillProperties: boolOpt(opts, 'fillBlanks', true), useDefaultValue: true });
        const sample = jsf.generate(schema);
        return { output: JSON.stringify(sample, null, 2) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'csv-to-sql',
    category: 'schema',
    title: 'CSV to SQL Converter',
    blurb: 'Generate CREATE TABLE + INSERT statements from CSV.',
    description:
      'Paste a CSV, get a CREATE TABLE statement and INSERT rows you can run on any SQL database. Runs entirely in your browser.',
    keywords: ['csv to sql', 'csv to insert', 'csv to create table', 'csv to mysql'],
    fromLang: 'csv',
    toLang: 'sql',
    fromLabel: 'CSV',
    toLabel: 'SQL',
    options: [
      {
        id: 'tableName',
        type: 'select',
        label: 'Table name',
        default: 'records',
        choices: [
          { value: 'records', label: 'records' },
          { value: 'users', label: 'users' },
          { value: 'rows', label: 'rows' },
          { value: 't', label: 't' },
        ],
      },
      {
        id: 'dialect',
        type: 'select',
        label: 'SQL dialect',
        default: 'postgres',
        choices: [
          { value: 'postgres', label: 'PostgreSQL' },
          { value: 'mysql', label: 'MySQL' },
          { value: 'sqlite', label: 'SQLite' },
        ],
      },
    ],
    examples: [
      {
        label: 'People',
        input: `name,born,city
Ada Lovelace,1815,London
Grace Hopper,1906,New York
Alan Turing,1912,London`,
      },
    ],
    related: ['csv-to-json', 'json-to-csv'],
    async convert(input, opts) {
      if (!input.trim()) return { output: '' };
      try {
        const { default: Papa } = await import('papaparse');
        const parsed = Papa.parse<Record<string, unknown>>(input.trim(), {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
        });
        if (parsed.errors.length) return { output: '', error: { message: parsed.errors[0].message } };
        const rows = parsed.data;
        if (!rows.length) return { output: '', error: { message: 'CSV has no rows' } };
        const headers = parsed.meta.fields ?? Object.keys(rows[0]);
        const tableRaw =
          typeof opts.tableName === 'string' && opts.tableName ? opts.tableName : 'records';
        const table = tableRaw.replace(/[^\w]/g, '_');
        const dialect =
          typeof opts.dialect === 'string' ? (opts.dialect as 'postgres' | 'mysql' | 'sqlite') : 'postgres';

        const inferType = (col: string): string => {
          const samples = rows.map((r) => r[col]).filter((v) => v !== null && v !== '');
          if (!samples.length) return dialect === 'postgres' ? 'TEXT' : 'TEXT';
          const allInt = samples.every((v) => Number.isInteger(v));
          if (allInt) return dialect === 'mysql' ? 'INT' : 'INTEGER';
          const allNum = samples.every((v) => typeof v === 'number');
          if (allNum) return dialect === 'postgres' ? 'NUMERIC' : 'REAL';
          const allBool = samples.every((v) => typeof v === 'boolean');
          if (allBool) return dialect === 'mysql' ? 'TINYINT(1)' : 'BOOLEAN';
          return dialect === 'mysql' ? 'VARCHAR(255)' : 'TEXT';
        };

        const cols = headers.map((h) => `  ${escapeIdent(h, dialect)} ${inferType(h)}`).join(',\n');
        const createSql = `CREATE TABLE ${escapeIdent(table, dialect)} (\n${cols}\n);`;
        const inserts = rows
          .map(
            (r) =>
              `INSERT INTO ${escapeIdent(table, dialect)} (${headers
                .map((h) => escapeIdent(h, dialect))
                .join(', ')}) VALUES (${headers.map((h) => sqlValue(r[h])).join(', ')});`
          )
          .join('\n');
        return { output: `${createSql}\n\n${inserts}` };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
];

function escapeIdent(name: string, dialect: 'postgres' | 'mysql' | 'sqlite'): string {
  if (dialect === 'mysql') return '`' + name.replace(/`/g, '``') + '`';
  return '"' + name.replace(/"/g, '""') + '"';
}

function sqlValue(v: unknown): string {
  if (v === null || v === undefined || v === '') return 'NULL';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return "'" + String(v).replace(/'/g, "''") + "'";
}
