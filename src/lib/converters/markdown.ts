import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js/lib/common';
import TurndownService from 'turndown';
import type { Converter } from './types';
import { errFromException } from './util';

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
      try {
        return hljs.highlight(code, { language, ignoreIllegals: true }).value;
      } catch {
        return code;
      }
    },
  })
);
marked.setOptions({ gfm: true, breaks: false });

const MD_EXAMPLE = `# Hello, Markdown

A short demo showcasing **bold**, *italic*, [links](https://example.com), and:

- bullet lists
- with multiple items
- including \`inline code\`

\`\`\`ts
function greet(name: string) {
  return \`Hello, \${name}!\`;
}
\`\`\`

> Blockquotes work too.

| Item | Qty |
| ---- | --: |
| Apple | 3 |
| Pear | 7 |
`;

const HTML_EXAMPLE = `<h1>Hello, Markdown</h1>
<p>A short demo showcasing <strong>bold</strong>, <em>italic</em>, <a href="https://example.com">links</a>, and:</p>
<ul>
  <li>bullet lists</li>
  <li>with multiple items</li>
  <li>including <code>inline code</code></li>
</ul>
<pre><code class="language-ts">function greet(name: string) {
  return \`Hello, \${name}!\`;
}
</code></pre>
<blockquote>
  <p>Blockquotes work too.</p>
</blockquote>
<table>
  <thead>
    <tr><th>Item</th><th>Qty</th></tr>
  </thead>
  <tbody>
    <tr><td>Apple</td><td>3</td></tr>
    <tr><td>Pear</td><td>7</td></tr>
  </tbody>
</table>
`;

export const markdownConverters: Converter[] = [
  {
    id: 'markdown-to-html',
    category: 'format',
    title: 'Markdown to HTML Converter',
    blurb: 'Render any Markdown to clean HTML.',
    description:
      'Convert GitHub-Flavored Markdown into HTML with syntax-highlighted code blocks. Runs entirely in your browser.',
    keywords: ['markdown to html', 'md to html', 'gfm renderer'],
    fromLang: 'markdown',
    toLang: 'html',
    fromLabel: 'Markdown',
    toLabel: 'HTML',
    swapWith: 'html-to-markdown',
    examples: [{ label: 'Sample', input: MD_EXAMPLE }],
    related: ['markdown-formatter', 'html-to-markdown'],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const out = marked.parse(input) as string;
        return { output: out };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'html-to-markdown',
    category: 'format',
    title: 'HTML to Markdown Converter',
    blurb: 'Convert HTML markup into clean GitHub-Flavored Markdown.',
    description:
      'Paste HTML and get GitHub-Flavored Markdown. Supports headings, lists, tables, links, images, code blocks, blockquotes and inline formatting. Runs entirely in your browser.',
    keywords: ['html to markdown', 'html to md', 'convert html to markdown', 'gfm'],
    fromLang: 'html',
    toLang: 'markdown',
    fromLabel: 'HTML',
    toLabel: 'Markdown',
    swapWith: 'markdown-to-html',
    examples: [{ label: 'Sample', input: HTML_EXAMPLE }],
    related: ['markdown-to-html', 'markdown-formatter'],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        return { output: htmlToMarkdown(input) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
];

export function renderMarkdown(input: string): string {
  return marked.parse(input) as string;
}

// ---------------- HTML -> Markdown ----------------

type HtmlNode =
  | { type: 'text'; value: string }
  | { type: 'element'; tag: string; attrs: Record<string, string>; children: HtmlNode[] };

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const RAW_TAGS = new Set(['script', 'style']);

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
  laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’',
  ldquo: '“', rdquo: '”',
};

function decodeEntities(s: string): string {
  return s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, body) => {
    if (body[0] === '#') {
      const n = body[1] === 'x' || body[1] === 'X'
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      if (Number.isFinite(n)) {
        try { return String.fromCodePoint(n); } catch { return m; }
      }
      return m;
    }
    return ENTITIES[body] ?? m;
  });
}

function parseHtml(input: string): HtmlNode[] {
  const root: HtmlNode = { type: 'element', tag: '#root', attrs: {}, children: [] };
  const stack: HtmlNode[] = [root];
  let i = 0;
  const len = input.length;

  while (i < len) {
    const current = stack[stack.length - 1] as Extract<HtmlNode, { type: 'element' }>;

    // Raw-text elements (script/style): consume until matching close tag.
    if (RAW_TAGS.has(current.tag)) {
      const closeRe = new RegExp(`</${current.tag}\\s*>`, 'i');
      const rest = input.slice(i);
      const m = closeRe.exec(rest);
      const end = m ? i + m.index : len;
      const text = input.slice(i, end);
      if (text) current.children.push({ type: 'text', value: text });
      i = m ? end + m[0].length : len;
      if (m) stack.pop();
      continue;
    }

    const ch = input[i];
    if (ch !== '<') {
      // text run
      const next = input.indexOf('<', i);
      const end = next === -1 ? len : next;
      const text = input.slice(i, end);
      current.children.push({ type: 'text', value: decodeEntities(text) });
      i = end;
      continue;
    }

    // Comment
    if (input.startsWith('<!--', i)) {
      const end = input.indexOf('-->', i + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }
    // Doctype / CDATA / processing instruction — skip
    if (input.startsWith('<!', i) || input.startsWith('<?', i)) {
      const end = input.indexOf('>', i);
      i = end === -1 ? len : end + 1;
      continue;
    }

    // Closing tag
    if (input[i + 1] === '/') {
      const end = input.indexOf('>', i);
      if (end === -1) { i = len; break; }
      const name = input.slice(i + 2, end).trim().toLowerCase();
      // pop to matching tag if present
      for (let j = stack.length - 1; j > 0; j--) {
        const n = stack[j] as Extract<HtmlNode, { type: 'element' }>;
        if (n.tag === name) {
          stack.length = j;
          break;
        }
      }
      i = end + 1;
      continue;
    }

    // Opening tag
    const end = input.indexOf('>', i);
    if (end === -1) { i = len; break; }
    const raw = input.slice(i + 1, end);
    i = end + 1;
    const selfClosing = raw.endsWith('/');
    const body = selfClosing ? raw.slice(0, -1) : raw;
    const tagMatch = /^([a-zA-Z][a-zA-Z0-9:-]*)\s*([\s\S]*)$/.exec(body);
    if (!tagMatch) continue;
    const tag = tagMatch[1].toLowerCase();
    const attrStr = tagMatch[2];
    const attrs: Record<string, string> = {};
    const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(attrStr)) !== null) {
      const k = am[1].toLowerCase();
      const v = am[2] ?? am[3] ?? am[4] ?? '';
      attrs[k] = decodeEntities(v);
    }
    const node: HtmlNode = { type: 'element', tag, attrs, children: [] };
    current.children.push(node);
    if (!VOID_TAGS.has(tag) && !selfClosing) {
      stack.push(node);
    }
  }

  return root.type === 'element' ? root.children : [];
}

const BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'div', 'dl', 'dt', 'dd',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4',
  'h5', 'h6', 'header', 'hr', 'html', 'li', 'main', 'nav', 'ol', 'p', 'pre',
  'section', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'ul',
]);

interface RenderCtx {
  listStack: { kind: 'ul' | 'ol'; index: number }[];
  inPre: boolean;
}

function collapseInlineWhitespace(s: string): string {
  return s.replace(/[\t\n\r ]+/g, ' ');
}

function escapeMd(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/([_*`~\[\]<>])/g, '\\$1');
}

function getText(nodes: HtmlNode[]): string {
  let out = '';
  for (const n of nodes) {
    if (n.type === 'text') out += n.value;
    else out += getText(n.children);
  }
  return out;
}

function renderInline(nodes: HtmlNode[], ctx: RenderCtx): string {
  let out = '';
  for (const n of nodes) {
    if (n.type === 'text') {
      out += ctx.inPre ? n.value : escapeMd(collapseInlineWhitespace(n.value));
      continue;
    }
    const { tag, attrs, children } = n;
    switch (tag) {
      case 'br':
        out += ctx.inPre ? '\n' : '  \n';
        break;
      case 'strong':
      case 'b':
        out += `**${renderInline(children, ctx)}**`;
        break;
      case 'em':
      case 'i':
        out += `*${renderInline(children, ctx)}*`;
        break;
      case 'del':
      case 's':
      case 'strike':
        out += `~~${renderInline(children, ctx)}~~`;
        break;
      case 'code': {
        const text = getText(children);
        const ticks = '`'.repeat(Math.max(1, longestBacktickRun(text) + 1));
        const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
        out += `${ticks}${pad}${text}${pad}${ticks}`;
        break;
      }
      case 'a': {
        const href = attrs.href ?? '';
        const title = attrs.title ? ` "${attrs.title.replace(/"/g, '\\"')}"` : '';
        const label = renderInline(children, ctx) || href;
        out += href ? `[${label}](${href}${title})` : label;
        break;
      }
      case 'img': {
        const src = attrs.src ?? '';
        const alt = attrs.alt ?? '';
        const title = attrs.title ? ` "${attrs.title.replace(/"/g, '\\"')}"` : '';
        out += `![${alt}](${src}${title})`;
        break;
      }
      case 'span':
      case 'font':
      case 'small':
      case 'mark':
      case 'sub':
      case 'sup':
      case 'u':
      case 'abbr':
      case 'cite':
      case 'q':
      case 'kbd':
      case 'samp':
      case 'var':
        out += renderInline(children, ctx);
        break;
      default:
        out += renderInline(children, ctx);
    }
  }
  return out;
}

function longestBacktickRun(s: string): number {
  let max = 0;
  let cur = 0;
  for (const c of s) {
    if (c === '`') { cur++; if (cur > max) max = cur; }
    else cur = 0;
  }
  return max;
}

function indentLines(text: string, prefix: string): string {
  return text.split('\n').map((l) => (l.length ? prefix + l : prefix.trimEnd())).join('\n');
}

function renderTable(node: Extract<HtmlNode, { type: 'element' }>, ctx: RenderCtx): string {
  const rows: HtmlNode[][] = [];
  const collectRows = (n: HtmlNode) => {
    if (n.type !== 'element') return;
    if (n.tag === 'tr') {
      rows.push(n.children);
    } else {
      for (const c of n.children) collectRows(c);
    }
  };
  for (const c of node.children) collectRows(c);
  if (rows.length === 0) return '';

  const cells: string[][] = [];
  let headerIdx = -1;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const out: string[] = [];
    let isHeader = false;
    for (const c of row) {
      if (c.type !== 'element') continue;
      if (c.tag === 'th') isHeader = true;
      if (c.tag === 'th' || c.tag === 'td') {
        const text = renderInline(c.children, ctx).replace(/\n+/g, ' ').trim().replace(/\|/g, '\\|');
        out.push(text);
      }
    }
    if (out.length) {
      cells.push(out);
      if (isHeader && headerIdx === -1) headerIdx = cells.length - 1;
    }
  }
  if (cells.length === 0) return '';

  const colCount = Math.max(...cells.map((r) => r.length));
  for (const r of cells) while (r.length < colCount) r.push('');

  const lines: string[] = [];
  if (headerIdx === -1) headerIdx = 0;
  const headerRow = cells[headerIdx];
  lines.push('| ' + headerRow.join(' | ') + ' |');
  lines.push('| ' + headerRow.map(() => '---').join(' | ') + ' |');
  for (let r = 0; r < cells.length; r++) {
    if (r === headerIdx) continue;
    lines.push('| ' + cells[r].join(' | ') + ' |');
  }
  return lines.join('\n');
}

function renderBlock(nodes: HtmlNode[], ctx: RenderCtx): string {
  const blocks: string[] = [];
  let inlineBuf = '';
  const flushInline = () => {
    const t = inlineBuf.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (t) blocks.push(t);
    inlineBuf = '';
  };

  for (const n of nodes) {
    if (n.type === 'text') {
      const piece = collapseInlineWhitespace(n.value);
      if (piece.trim() || inlineBuf) inlineBuf += escapeMd(piece);
      continue;
    }
    const { tag, attrs, children } = n;

    if (!BLOCK_TAGS.has(tag) && tag !== 'pre' && tag !== 'table') {
      // Inline element at block level
      inlineBuf += renderInline([n], ctx);
      continue;
    }

    flushInline();

    switch (tag) {
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': {
        const level = Number(tag[1]);
        const text = renderInline(children, ctx).trim();
        blocks.push(`${'#'.repeat(level)} ${text}`);
        break;
      }
      case 'p': {
        const text = renderInline(children, ctx).trim();
        if (text) blocks.push(text);
        break;
      }
      case 'hr':
        blocks.push('---');
        break;
      case 'br':
        blocks.push('');
        break;
      case 'blockquote': {
        const inner = renderBlock(children, ctx).trim();
        if (inner) {
          blocks.push(inner.split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n'));
        }
        break;
      }
      case 'pre': {
        // Look for <code class="language-xxx"> inside
        const codeChild = children.find(
          (c): c is Extract<HtmlNode, { type: 'element' }> =>
            c.type === 'element' && c.tag === 'code'
        );
        const target = codeChild ?? n;
        const lang = (() => {
          if (!codeChild) return '';
          const cls = codeChild.attrs.class || codeChild.attrs.classname || '';
          const m = /(?:^|\s)(?:language-|lang-)([^\s]+)/.exec(cls);
          return m ? m[1] : '';
        })();
        const preCtx = { ...ctx, inPre: true };
        let text = getText(target.children);
        text = text.replace(/^\n/, '').replace(/\n$/, '');
        const fence = '```' + (lang || '');
        blocks.push(`${fence}\n${text}\n\`\`\``);
        break;
      }
      case 'ul':
      case 'ol': {
        const isOrdered = tag === 'ol';
        const startAttr = isOrdered && attrs.start ? parseInt(attrs.start, 10) : 1;
        ctx.listStack.push({ kind: tag, index: Number.isFinite(startAttr) ? startAttr : 1 });
        const items: string[] = [];
        let idx = ctx.listStack[ctx.listStack.length - 1].index;
        for (const c of children) {
          if (c.type !== 'element' || c.tag !== 'li') continue;
          const marker = isOrdered ? `${idx}. ` : '- ';
          const indent = ' '.repeat(marker.length);
          const inner = renderBlock(c.children, ctx).trim();
          if (!inner) {
            items.push(marker.trimEnd());
          } else {
            const lines = inner.split('\n');
            const first = lines.shift() ?? '';
            const rest = lines.map((l) => (l.length ? indent + l : '')).join('\n');
            items.push(marker + first + (rest ? '\n' + rest : ''));
          }
          idx++;
        }
        ctx.listStack.pop();
        if (items.length) blocks.push(items.join('\n'));
        break;
      }
      case 'li': {
        const inner = renderBlock(children, ctx).trim();
        if (inner) blocks.push(`- ${inner}`);
        break;
      }
      case 'table': {
        const md = renderTable(n, ctx);
        if (md) blocks.push(md);
        break;
      }
      case 'thead':
      case 'tbody':
      case 'tfoot':
      case 'tr':
      case 'td':
      case 'th':
        // Should be handled inside table; treat as inline if encountered standalone
        blocks.push(renderInline(children, ctx).trim());
        break;
      case 'dl': {
        const parts: string[] = [];
        for (const c of children) {
          if (c.type !== 'element') continue;
          if (c.tag === 'dt') {
            parts.push(`**${renderInline(c.children, ctx).trim()}**`);
          } else if (c.tag === 'dd') {
            parts.push(`: ${renderInline(c.children, ctx).trim()}`);
          }
        }
        if (parts.length) blocks.push(parts.join('\n'));
        break;
      }
      case 'figure': {
        const inner = renderBlock(children, ctx).trim();
        if (inner) blocks.push(inner);
        break;
      }
      case 'figcaption': {
        const text = renderInline(children, ctx).trim();
        if (text) blocks.push(`*${text}*`);
        break;
      }
      default: {
        const inner = renderBlock(children, ctx).trim();
        if (inner) blocks.push(inner);
      }
    }
  }
  flushInline();
  return blocks.join('\n\n');
}

let _td: TurndownService | null = null;

function getTurndown(): TurndownService {
  if (_td) return _td;
  const td = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    fence: '```',
    emDelimiter: '*',
    strongDelimiter: '**',
    linkStyle: 'inlined',
    preformattedCode: true,
  });

  // Tables support
  td.addRule('tableCell', {
    filter: ['th', 'td'],
    replacement(content, node) {
      return ` ${content.trim().replace(/\n+/g, ' ')} |`;
    },
  });
  td.addRule('tableRow', {
    filter: 'tr',
    replacement(content, node) {
      const el = node as Element;
      const cells = Array.from(el.querySelectorAll('th, td'));
      const isHeader = cells.some((c) => c.tagName.toLowerCase() === 'th');
      const row = `|${content}`;
      if (!isHeader) return `${row}\n`;
      const sep = `| ${cells.map(() => '---').join(' | ')} |`;
      return `${row}\n${sep}\n`;
    },
  });
  td.addRule('table', {
    filter: 'table',
    replacement(content) {
      return `\n\n${content.trim()}\n\n`;
    },
  });
  td.addRule('thead', { filter: 'thead', replacement: (c) => c });
  td.addRule('tbody', { filter: 'tbody', replacement: (c) => c });
  td.addRule('tfoot', { filter: 'tfoot', replacement: (c) => c });

  // Strikethrough
  td.addRule('strikethrough', {
    filter: (node) => ['del', 's', 'strike'].includes(node.nodeName.toLowerCase()),
    replacement: (c) => `~~${c}~~`,
  });

  // Skip script/style/noscript completely
  td.addRule('skipElements', {
    filter: ['script', 'style', 'noscript'],
    replacement: () => '',
  });

  _td = td;
  return td;
}

export function htmlToMarkdown(html: string): string {
  const td = getTurndown();
  const md = td.turndown(html);
  return md.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
