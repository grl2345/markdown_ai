import type { ConvertError } from './types';

export function errFromException(e: unknown): ConvertError {
  if (e instanceof Error) {
    const m = e.message;
    const lineMatch = m.match(/line\s+(\d+)/i);
    const colMatch = m.match(/column\s+(\d+)/i);
    return {
      message: m,
      line: lineMatch ? Number(lineMatch[1]) : undefined,
      column: colMatch ? Number(colMatch[1]) : undefined,
    };
  }
  return { message: String(e) };
}

export function indentForOpt(opts: Record<string, unknown>, fallback = 2): number {
  const v = opts.indent;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}

export function boolOpt(opts: Record<string, unknown>, key: string, fallback = false): boolean {
  const v = opts[key];
  if (typeof v === 'boolean') return v;
  if (v === 'true') return true;
  if (v === 'false') return false;
  return fallback;
}

export function strOpt(opts: Record<string, unknown>, key: string, fallback = ''): string {
  const v = opts[key];
  return typeof v === 'string' ? v : fallback;
}
