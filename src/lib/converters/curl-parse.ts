/**
 * Minimal cURL command parser. Handles the long tail of real-world examples
 * (DevTools "Copy as cURL", Stripe / GitHub / OpenAI docs, etc.) without
 * pulling a native parser dependency.
 */

export interface ParsedCurl {
  url: string;
  method: string;
  headers: [string, string][];
  body?: string;
  auth?: { user: string; pass: string };
  queryFromBody?: boolean;
  warnings: string[];
}

/** Tokenize a shell-ish command, handling quoted strings and backslash-newlines. */
function tokenize(input: string): string[] {
  const src = input.replace(/\\\r?\n/g, ' ').trim();
  const tokens: string[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      const quote = c;
      let buf = '';
      i++;
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\' && quote === '"' && i + 1 < src.length) {
          buf += src[++i];
        } else {
          buf += src[i];
        }
        i++;
      }
      i++; // closing quote
      tokens.push(buf);
      continue;
    }
    // Unquoted token
    let buf = '';
    while (i < src.length && src[i] !== ' ' && src[i] !== '\t') {
      if (src[i] === '\\' && i + 1 < src.length) {
        buf += src[++i];
      } else if (src[i] === '"' || src[i] === "'") {
        const quote = src[i];
        i++;
        while (i < src.length && src[i] !== quote) {
          if (src[i] === '\\' && quote === '"' && i + 1 < src.length) {
            buf += src[++i];
          } else {
            buf += src[i];
          }
          i++;
        }
      } else {
        buf += src[i];
      }
      i++;
    }
    tokens.push(buf);
  }
  return tokens;
}

const FLAGS_WITH_VALUE = new Set([
  '-X',
  '--request',
  '-H',
  '--header',
  '-d',
  '--data',
  '--data-raw',
  '--data-binary',
  '--data-ascii',
  '--data-urlencode',
  '-u',
  '--user',
  '-A',
  '--user-agent',
  '-e',
  '--referer',
  '-b',
  '--cookie',
  '-o',
  '--output',
  '--url',
  '--form',
  '-F',
  '--connect-timeout',
  '--max-time',
  '--retry',
]);

export function parseCurl(input: string): ParsedCurl {
  const tokens = tokenize(input.trim());
  if (tokens.length === 0 || !/^curl$/i.test(tokens[0])) {
    throw new Error('Not a curl command (expected `curl` as first token).');
  }
  const result: ParsedCurl = {
    url: '',
    method: '',
    headers: [],
    warnings: [],
  };

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === '-X' || tok === '--request') {
      result.method = tokens[++i] ?? '';
      continue;
    }
    if (tok === '-H' || tok === '--header') {
      const raw = tokens[++i] ?? '';
      const idx = raw.indexOf(':');
      if (idx > -1) {
        result.headers.push([raw.slice(0, idx).trim(), raw.slice(idx + 1).trim()]);
      }
      continue;
    }
    if (
      tok === '-d' ||
      tok === '--data' ||
      tok === '--data-raw' ||
      tok === '--data-binary' ||
      tok === '--data-ascii'
    ) {
      result.body = (result.body ?? '') + (tokens[++i] ?? '');
      if (!result.method) result.method = 'POST';
      continue;
    }
    if (tok === '--data-urlencode') {
      const v = tokens[++i] ?? '';
      const eq = v.indexOf('=');
      const piece = eq > -1 ? `${v.slice(0, eq)}=${encodeURIComponent(v.slice(eq + 1))}` : encodeURIComponent(v);
      result.body = result.body ? `${result.body}&${piece}` : piece;
      if (!result.method) result.method = 'POST';
      continue;
    }
    if (tok === '-u' || tok === '--user') {
      const v = tokens[++i] ?? '';
      const colon = v.indexOf(':');
      result.auth =
        colon > -1
          ? { user: v.slice(0, colon), pass: v.slice(colon + 1) }
          : { user: v, pass: '' };
      continue;
    }
    if (tok === '-A' || tok === '--user-agent') {
      result.headers.push(['User-Agent', tokens[++i] ?? '']);
      continue;
    }
    if (tok === '-e' || tok === '--referer') {
      result.headers.push(['Referer', tokens[++i] ?? '']);
      continue;
    }
    if (tok === '-b' || tok === '--cookie') {
      result.headers.push(['Cookie', tokens[++i] ?? '']);
      continue;
    }
    if (tok === '--url') {
      result.url = tokens[++i] ?? '';
      continue;
    }
    if (tok === '-F' || tok === '--form') {
      result.warnings.push('multipart/form-data (-F) is partially supported');
      const v = tokens[++i] ?? '';
      result.body = result.body ? `${result.body}&${v}` : v;
      result.headers.push(['Content-Type', 'multipart/form-data']);
      if (!result.method) result.method = 'POST';
      continue;
    }
    if (FLAGS_WITH_VALUE.has(tok)) {
      i++;
      continue; // swallow value, ignore option
    }
    if (tok.startsWith('-')) {
      // boolean flags we don't translate
      continue;
    }
    // Positional URL
    if (!result.url) result.url = tok;
  }

  if (!result.method) result.method = result.body ? 'POST' : 'GET';
  if (
    result.body &&
    !result.headers.some(([h]) => h.toLowerCase() === 'content-type')
  ) {
    // Heuristic: looks like JSON body → set JSON content-type
    if (/^\s*[\[{]/.test(result.body)) {
      result.headers.push(['Content-Type', 'application/json']);
    } else {
      result.headers.push(['Content-Type', 'application/x-www-form-urlencoded']);
    }
  }
  if (!result.url) throw new Error('No URL found in the curl command.');
  return result;
}

/* -----------------  Code emitters  ----------------- */

function jsStr(s: string): string {
  return JSON.stringify(s);
}

export function toFetch(p: ParsedCurl): string {
  const opts: string[] = [`method: ${jsStr(p.method)}`];
  if (p.headers.length || p.auth) {
    const hs: string[] = p.headers.map(([k, v]) => `  ${jsStr(k)}: ${jsStr(v)}`);
    if (p.auth) {
      const enc = typeof window === 'undefined'
        ? Buffer.from(`${p.auth.user}:${p.auth.pass}`).toString('base64')
        : btoa(`${p.auth.user}:${p.auth.pass}`);
      hs.push(`  "Authorization": ${jsStr('Basic ' + enc)}`);
    }
    opts.push(`headers: {\n${hs.join(',\n')}\n}`);
  }
  if (p.body !== undefined) {
    opts.push(`body: ${jsStr(p.body)}`);
  }
  return `const res = await fetch(${jsStr(p.url)}, {\n  ${opts.join(',\n  ')}\n});\nconst data = await res.json();`;
}

export function toNode(p: ParsedCurl): string {
  // Node 18+ has global fetch.
  return `// Requires Node 18+ (global fetch).\n${toFetch(p)}`;
}

export function toPython(p: ParsedCurl): string {
  const headerLines = p.headers.map(([k, v]) => `    ${pyStr(k)}: ${pyStr(v)}`);
  const headers = headerLines.length ? `headers = {\n${headerLines.join(',\n')},\n}\n` : '';
  const auth = p.auth ? `auth = (${pyStr(p.auth.user)}, ${pyStr(p.auth.pass)})\n` : '';
  const body = p.body !== undefined ? `data = ${pyStr(p.body)}\n` : '';
  const args: string[] = [pyStr(p.url)];
  if (headers) args.push('headers=headers');
  if (auth) args.push('auth=auth');
  if (body) args.push('data=data');
  const method = p.method.toLowerCase();
  return `import requests\n\n${headers}${auth}${body}response = requests.${method}(${args.join(', ')})\nprint(response.json())`;
}

function pyStr(s: string): string {
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
}

export function toGo(p: ParsedCurl): string {
  const lines: string[] = [
    'package main',
    '',
    'import (',
    '\t"fmt"',
    '\t"io"',
    '\t"net/http"',
    p.body !== undefined ? '\t"strings"' : '',
    ')',
    '',
    'func main() {',
  ];
  if (p.body !== undefined) {
    lines.push(`\tbody := strings.NewReader(${goStr(p.body)})`);
    lines.push(`\treq, _ := http.NewRequest(${goStr(p.method)}, ${goStr(p.url)}, body)`);
  } else {
    lines.push(`\treq, _ := http.NewRequest(${goStr(p.method)}, ${goStr(p.url)}, nil)`);
  }
  for (const [k, v] of p.headers) {
    lines.push(`\treq.Header.Set(${goStr(k)}, ${goStr(v)})`);
  }
  if (p.auth) lines.push(`\treq.SetBasicAuth(${goStr(p.auth.user)}, ${goStr(p.auth.pass)})`);
  lines.push('\tres, err := http.DefaultClient.Do(req)');
  lines.push('\tif err != nil { panic(err) }');
  lines.push('\tdefer res.Body.Close()');
  lines.push('\tdata, _ := io.ReadAll(res.Body)');
  lines.push('\tfmt.Println(string(data))');
  lines.push('}');
  return lines.filter((l) => l !== '').join('\n').replace(/^$/gm, '');
}

function goStr(s: string): string {
  // Go double-quoted strings (we keep it simple)
  return JSON.stringify(s);
}

export function toRust(p: ParsedCurl): string {
  const lines: string[] = [
    '// Cargo.toml: reqwest = { version = "0.12", features = ["json", "blocking"] }',
    'use reqwest::blocking::Client;',
    'use reqwest::header::{HeaderMap, HeaderName, HeaderValue};',
    '',
    'fn main() -> Result<(), Box<dyn std::error::Error>> {',
    `    let mut headers = HeaderMap::new();`,
  ];
  for (const [k, v] of p.headers) {
    lines.push(
      `    headers.insert(HeaderName::from_static(${rustStr(k.toLowerCase())}), HeaderValue::from_static(${rustStr(v)}));`
    );
  }
  const method = p.method.toLowerCase();
  const reqVar = 'req';
  lines.push(`    let client = Client::new();`);
  lines.push(`    let mut ${reqVar} = client.${method}(${rustStr(p.url)}).headers(headers);`);
  if (p.auth) {
    lines.push(`    ${reqVar} = ${reqVar}.basic_auth(${rustStr(p.auth.user)}, Some(${rustStr(p.auth.pass)}));`);
  }
  if (p.body !== undefined) {
    lines.push(`    ${reqVar} = ${reqVar}.body(${rustStr(p.body)});`);
  }
  lines.push(`    let body = ${reqVar}.send()?.text()?;`);
  lines.push(`    println!("{}", body);`);
  lines.push('    Ok(())');
  lines.push('}');
  return lines.join('\n');
}

function rustStr(s: string): string {
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}
