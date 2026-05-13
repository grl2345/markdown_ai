import yaml from 'js-yaml';
import * as toml from 'smol-toml';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import Papa from 'papaparse';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#text',
  parseAttributeValue: true,
});
const xmlBuilder = new XMLBuilder({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#text',
  format: true,
  indentBy: '  ',
  suppressEmptyNode: true,
});

export function parseJson(input: string): unknown {
  return JSON.parse(input);
}
export function stringifyJson(value: unknown, indent: number): string {
  return JSON.stringify(value, null, indent);
}

export function parseYaml(input: string): unknown {
  return yaml.load(input);
}
export function stringifyYaml(value: unknown, indent: number): string {
  return yaml.dump(value, { indent, lineWidth: 120, noRefs: true });
}

export function parseToml(input: string): unknown {
  return toml.parse(input);
}
export function stringifyToml(value: unknown): string {
  return toml.stringify(value as Record<string, unknown>);
}

export function parseXml(input: string): unknown {
  return xmlParser.parse(input);
}
export function stringifyXml(value: unknown): string {
  return xmlBuilder.build(value);
}

export function parseCsv(input: string): unknown {
  const out = Papa.parse(input.trim(), { header: true, dynamicTyping: true, skipEmptyLines: true });
  if (out.errors.length) throw new Error(out.errors[0].message);
  return out.data;
}
export function stringifyCsv(value: unknown): string {
  if (!Array.isArray(value)) {
    throw new Error('CSV output requires an array of objects (or arrays).');
  }
  return Papa.unparse(value as Record<string, unknown>[]);
}
