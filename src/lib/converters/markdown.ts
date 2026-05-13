import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js/lib/common';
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
    examples: [{ label: 'Sample', input: MD_EXAMPLE }],
    related: ['markdown-formatter'],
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
];

export function renderMarkdown(input: string): string {
  return marked.parse(input) as string;
}
