import type { Converter, Lang } from './types';
import { errFromException } from './util';
import { parseCurl, toFetch, toNode, toPython, toGo, toRust } from './curl-parse';

const CURL_EXAMPLES = [
  {
    label: 'GET with auth',
    input: `curl https://api.github.com/repos/anthropics/anthropic-sdk-typescript \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Accept: application/vnd.github+json"`,
  },
  {
    label: 'POST JSON',
    input: `curl -X POST https://api.example.com/v1/users \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Ada","email":"ada@example.com"}'`,
  },
  {
    label: 'Form-urlencoded',
    input: `curl https://example.com/oauth/token \\
  -d 'grant_type=client_credentials' \\
  -d 'client_id=abc' \\
  -d 'client_secret=xyz'`,
  },
];

interface Spec {
  id: string;
  emit: (p: ReturnType<typeof parseCurl>) => string;
  title: string;
  blurb: string;
  toLang: Lang;
  toLabel: string;
  keywords: string[];
}

const SPECS: Spec[] = [
  {
    id: 'curl-to-fetch',
    emit: toFetch,
    title: 'cURL to fetch Converter',
    blurb: 'Convert any cURL command into a browser fetch() call.',
    toLang: 'javascript',
    toLabel: 'fetch (browser)',
    keywords: ['curl to fetch', 'curl to javascript', 'curl to js fetch'],
  },
  {
    id: 'curl-to-node',
    emit: toNode,
    title: 'cURL to Node.js Converter',
    blurb: 'Convert cURL to Node.js (global fetch) code.',
    toLang: 'javascript',
    toLabel: 'Node.js',
    keywords: ['curl to node', 'curl to nodejs', 'curl to node fetch'],
  },
  {
    id: 'curl-to-python',
    emit: toPython,
    title: 'cURL to Python requests Converter',
    blurb: 'Convert cURL into Python (requests) code.',
    toLang: 'python',
    toLabel: 'Python (requests)',
    keywords: ['curl to python', 'curl to requests', 'curl to python requests'],
  },
  {
    id: 'curl-to-go',
    emit: toGo,
    title: 'cURL to Go net/http Converter',
    blurb: 'Convert cURL to Go net/http code.',
    toLang: 'go',
    toLabel: 'Go',
    keywords: ['curl to go', 'curl to golang', 'curl to net/http'],
  },
  {
    id: 'curl-to-rust',
    emit: toRust,
    title: 'cURL to Rust reqwest Converter',
    blurb: 'Convert cURL to Rust (reqwest) code.',
    toLang: 'rust',
    toLabel: 'Rust',
    keywords: ['curl to rust', 'curl to reqwest'],
  },
];

function build(spec: Spec): Converter {
  return {
    id: spec.id,
    category: 'api',
    title: spec.title,
    blurb: spec.blurb,
    description: `Paste a cURL command, get clean ${spec.toLabel} code. Useful when you have curl from browser DevTools "Copy as cURL" and want to use it in code. Runs entirely in your browser.`,
    keywords: spec.keywords,
    fromLang: 'shell',
    toLang: spec.toLang,
    fromLabel: 'cURL',
    toLabel: spec.toLabel,
    examples: CURL_EXAMPLES,
    related: ['curl-to-fetch', 'curl-to-python', 'curl-to-go', 'curl-to-node'].filter(
      (id) => id !== spec.id
    ),
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const parsed = parseCurl(input);
        return { output: spec.emit(parsed) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  };
}

export const apiConverters: Converter[] = SPECS.map(build);
