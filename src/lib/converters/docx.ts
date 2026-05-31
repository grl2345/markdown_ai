import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ExternalHyperlink,
  ImageRun,
  Packer,
} from 'docx';
import type { Converter, DownloadFormat } from './types';
import { errFromException } from './util';
import { renderMarkdown } from './markdown';

interface MdToken {
  type: string;
  text?: string;
  depth?: number;
  tokens?: MdToken[];
  items?: MdToken[];
  ordered?: boolean;
  start?: number;
  header?: MdToken[];
  rows?: MdToken[][];
  cells?: MdToken[][];
  align?: (string | null)[];
  lang?: string;
  raw?: string;
  href?: string;
  title?: string;
}

function parseInlineRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const regex = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|~~(.+?)~~|\[([^\]]+)\]\(([^)]+)\)|([^*`~\[]+))/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    if (m[2]) {
      runs.push(new TextRun({ text: m[2], bold: true, italics: true }));
    } else if (m[3]) {
      runs.push(new TextRun({ text: m[3], bold: true }));
    } else if (m[4]) {
      runs.push(new TextRun({ text: m[4], italics: true }));
    } else if (m[5]) {
      runs.push(new TextRun({ text: m[5], font: 'Consolas', size: 20, shading: { fill: 'f0f0f0' } }));
    } else if (m[6]) {
      runs.push(new TextRun({ text: m[6], strike: true }));
    } else if (m[7] && m[8]) {
      runs.push(new TextRun({ text: m[7], color: '2563eb', underline: { type: 'single' } }));
    } else if (m[9]) {
      runs.push(new TextRun({ text: m[9] }));
    }
  }
  if (runs.length === 0 && text) {
    runs.push(new TextRun({ text }));
  }
  return runs;
}

function stripMdInline(text: string): string {
  return text
    .replace(/\*\*\*(.+?)\*\*\*/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

function mdToDocxElements(md: string): (Paragraph | Table)[] {
  const elements: (Paragraph | Table)[] = [];
  const lines = md.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingLevels = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ];
      elements.push(
        new Paragraph({
          heading: headingLevels[level - 1],
          children: parseInlineRuns(headingMatch[2]),
          spacing: { before: 240, after: 120 },
        })
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      elements.push(
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'cccccc' } },
          spacing: { before: 120, after: 120 },
        })
      );
      i++;
      continue;
    }

    // Code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      for (const cl of codeLines) {
        elements.push(
          new Paragraph({
            children: [
              new TextRun({
                text: cl || ' ',
                font: 'Consolas',
                size: 18,
              }),
            ],
            shading: { fill: 'f6f8fa' },
            spacing: { before: 0, after: 0, line: 276 },
            indent: { left: 360 },
          })
        );
      }
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*[-:]+/.test(lines[i + 1])) {
      const tableRows: string[][] = [];
      const parseTableRow = (r: string) =>
        r.split('|').map((c) => c.trim()).filter((c, idx, arr) => !(idx === 0 && !c) && !(idx === arr.length - 1 && !c));

      tableRows.push(parseTableRow(line));
      i += 2; // skip header + separator
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        tableRows.push(parseTableRow(lines[i]));
        i++;
      }

      if (tableRows.length > 0) {
        const colCount = Math.max(...tableRows.map((r) => r.length));
        const rows = tableRows.map(
          (cells, rowIdx) =>
            new TableRow({
              children: Array.from({ length: colCount }, (_, ci) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: parseInlineRuns(cells[ci] || ''),
                      spacing: { before: 40, after: 40 },
                    }),
                  ],
                  shading: rowIdx === 0 ? { fill: 'f0f4f8' } : undefined,
                  width: { size: Math.floor(9000 / colCount), type: WidthType.DXA },
                })
              ),
            })
        );
        elements.push(
          new Table({
            rows,
            width: { size: 9000, type: WidthType.DXA },
          })
        );
      }
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i].startsWith('>') || (lines[i].trim() && quoteLines.length > 0 && !lines[i].startsWith('#')))) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      const quoteText = quoteLines.join(' ').trim();
      elements.push(
        new Paragraph({
          children: parseInlineRuns(quoteText),
          indent: { left: 720 },
          border: { left: { style: BorderStyle.SINGLE, size: 3, color: '2563eb' } },
          spacing: { before: 120, after: 120 },
        })
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(line)) {
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^[-*+]\s+/, '');
        elements.push(
          new Paragraph({
            children: parseInlineRuns(itemText),
            bullet: { level: 0 },
            spacing: { before: 40, after: 40 },
          })
        );
        i++;
      }
      continue;
    }

    // Ordered list
    const olMatch = line.match(/^(\d+)\.\s+(.+)/);
    if (olMatch) {
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\d+\.\s+/, '');
        elements.push(
          new Paragraph({
            children: parseInlineRuns(itemText),
            numbering: { reference: 'default-numbering', level: 0 },
            spacing: { before: 40, after: 40 },
          })
        );
        i++;
      }
      continue;
    }

    // Regular paragraph
    elements.push(
      new Paragraph({
        children: parseInlineRuns(line),
        spacing: { before: 60, after: 60, line: 360 },
      })
    );
    i++;
  }

  return elements;
}

async function generateDocx(input: string): Promise<Blob> {
  const elements = mdToDocxElements(input);
  const doc = new Document({
    numbering: {
      config: [
        {
          reference: 'default-numbering',
          levels: [
            {
              level: 0,
              format: 'decimal',
              text: '%1.',
              alignment: AlignmentType.START,
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: elements,
      },
    ],
  });
  return Packer.toBlob(doc);
}

const MD_WORD_EXAMPLE = `# Project Report

## Summary

This document demonstrates **Markdown to Word** conversion with support for:

- **Bold** and *italic* text
- [Hyperlinks](https://example.com)
- Inline \`code\` formatting

## Data Overview

| Metric | Q1 | Q2 | Q3 |
| ------ | -- | -- | -- |
| Revenue | $1.2M | $1.5M | $1.8M |
| Users | 12K | 18K | 25K |

## Code Example

\`\`\`python
def hello(name):
    return f"Hello, {name}!"
\`\`\`

> This is a blockquote that will be styled with a left border in the Word document.

## Next Steps

1. Review the conversion output
2. Download the DOCX file
3. Share with your team
`;

const CHATGPT_EXAMPLE = `# ChatGPT Response: How to Learn Programming

## Getting Started

Learning programming can seem **overwhelming** at first, but with the right approach, anyone can do it. Here are my recommendations:

### 1. Choose a Language

Start with one of these beginner-friendly languages:

- **Python** — Great for beginners, data science, and automation
- **JavaScript** — Essential for web development
- **TypeScript** — JavaScript with type safety

### 2. Practice Daily

Consistency is more important than intensity. Aim for:

| Time | Activity |
| ---- | -------- |
| 30 min | Read tutorials |
| 30 min | Write code |
| 15 min | Review and reflect |

### 3. Build Projects

> The best way to learn is by doing. Start with small projects and gradually increase complexity.

\`\`\`python
# Your first project: a simple calculator
def calculator(a, b, op):
    if op == "+": return a + b
    if op == "-": return a - b
    if op == "*": return a * b
    if op == "/": return a / b
\`\`\`

Remember: *every expert was once a beginner*.
`;

const docxDownload: DownloadFormat = {
  label: 'Download DOCX',
  ext: 'docx',
  mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  generate: async (input) => generateDocx(input),
};

const htmlDownload: DownloadFormat = {
  label: 'Download HTML',
  ext: 'html',
  mime: 'text/html',
  generate: async (input) => {
    const html = renderMarkdown(input);
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Document</title>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; color: #1a1a1a; }
h1, h2, h3 { margin-top: 1.5em; margin-bottom: 0.5em; }
code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; font-size: 0.9em; }
pre { background: #f4f4f4; padding: 1rem; border-radius: 6px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { border-left: 4px solid #2563eb; margin: 1rem 0; padding: 0.5rem 1rem; color: #555; }
table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
th { background: #f0f4f8; font-weight: 600; }
img { max-width: 100%; }
a { color: #2563eb; }
</style>
</head>
<body>
${html}
</body>
</html>`;
    return new Blob([fullHtml], { type: 'text/html' });
  },
};

const mdDownload: DownloadFormat = {
  label: 'Download MD',
  ext: 'md',
  mime: 'text/markdown',
  generate: async (input) => new Blob([input], { type: 'text/markdown' }),
};

export const docxConverters: Converter[] = [
  {
    id: 'markdown-to-word',
    category: 'format',
    title: 'Markdown to Word Converter',
    blurb: 'Convert .md files into clean .docx documents.',
    description:
      'Convert Markdown to Word (DOCX) online for free. Supports headings, bold, italic, tables, code blocks, lists, blockquotes, and links. Private and browser-based.',
    keywords: [
      'markdown to word',
      'markdown to docx',
      'md to docx',
      'md to word',
      'convert markdown to word',
      'markdown docx converter',
    ],
    fromLang: 'markdown',
    toLang: 'html',
    fromLabel: 'Markdown',
    toLabel: 'Preview (HTML)',
    examples: [{ label: 'Project Report', input: MD_WORD_EXAMPLE }],
    related: ['html-to-markdown', 'markdown-to-html', 'docx-to-markdown', 'markdown-to-pdf', 'chatgpt-to-word'],
    downloadFormats: [docxDownload, htmlDownload, mdDownload],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const out = renderMarkdown(input);
        return { output: out };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'chatgpt-to-word',
    category: 'format',
    title: 'ChatGPT to Word Converter',
    blurb: 'Paste ChatGPT Markdown and download a shareable Word document.',
    description:
      'Convert ChatGPT output to Word (DOCX). Paste the Markdown response from ChatGPT, Claude, or any AI assistant and download a clean, formatted Word document. Free and private.',
    keywords: [
      'chatgpt to word',
      'chatgpt to docx',
      'ai output to word',
      'claude to word',
      'gpt to word',
      'convert chatgpt to document',
    ],
    fromLang: 'markdown',
    toLang: 'html',
    fromLabel: 'ChatGPT / AI Output (Markdown)',
    toLabel: 'Preview (HTML)',
    examples: [{ label: 'ChatGPT Response', input: CHATGPT_EXAMPLE }],
    related: ['markdown-to-word', 'markdown-to-html', 'markdown-to-pdf'],
    downloadFormats: [docxDownload, htmlDownload, mdDownload],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const out = renderMarkdown(input);
        return { output: out };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'markdown-to-pdf',
    category: 'format',
    title: 'Markdown to PDF Converter',
    blurb: 'Export Markdown as polished PDF reports.',
    description:
      'Convert Markdown to PDF online for free. Renders your Markdown with clean typography and exports as a print-ready PDF. Runs in your browser — files are never uploaded.',
    keywords: [
      'markdown to pdf',
      'md to pdf',
      'convert markdown to pdf',
      'markdown pdf export',
    ],
    fromLang: 'markdown',
    toLang: 'html',
    fromLabel: 'Markdown',
    toLabel: 'Preview (HTML)',
    examples: [{ label: 'Project Report', input: MD_WORD_EXAMPLE }],
    related: ['markdown-to-word', 'markdown-to-html', 'chatgpt-to-word'],
    downloadFormats: [
      {
        label: 'Print / Save as PDF',
        ext: 'pdf',
        mime: 'application/pdf',
        generate: async () => {
          throw new Error('USE_PRINT');
        },
      },
      htmlDownload,
      mdDownload,
    ],
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const out = renderMarkdown(input);
        return { output: out };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
  {
    id: 'docx-to-markdown',
    category: 'format',
    title: 'DOCX to Markdown Converter',
    blurb: 'Turn Word documents into clean Markdown for docs, CMS, or AI workflows.',
    description:
      'Convert Word (DOCX) to Markdown online for free. Upload a .docx file and get clean GitHub-Flavored Markdown. Perfect for RAG pipelines, knowledge bases, and technical documentation.',
    keywords: [
      'docx to markdown',
      'word to markdown',
      'word to md',
      'convert word to markdown',
      'docx to md',
    ],
    fromLang: 'html',
    toLang: 'markdown',
    fromLabel: 'DOCX Content',
    toLabel: 'Markdown',
    examples: [
      {
        label: 'Sample',
        input: '<h1>Upload a .docx file</h1>\n<p>Click the <strong>Upload .docx</strong> button or drag and drop a Word document to convert it to Markdown.</p>',
      },
    ],
    related: ['markdown-to-word', 'html-to-markdown', 'markdown-to-html'],
    uploadAccept: '.docx,.doc',
    async uploadConvert(file: File) {
      const mammoth = await import('mammoth');
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      return result.value;
    },
    convert(input) {
      if (!input.trim()) return { output: '' };
      try {
        const { htmlToMarkdown } = require('./markdown');
        return { output: htmlToMarkdown(input) };
      } catch (e) {
        return { output: '', error: errFromException(e) };
      }
    },
  },
];
