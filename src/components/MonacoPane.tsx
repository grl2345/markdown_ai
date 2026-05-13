'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/converters/types';

const Editor = dynamic(() => import('@monaco-editor/react').then((m) => m.default), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-xs text-ink/40">Loading editor…</div>
  ),
});

const LANG_MAP: Partial<Record<Lang, string>> = {
  json: 'json',
  yaml: 'yaml',
  toml: 'ini',
  xml: 'xml',
  csv: 'plaintext',
  ini: 'ini',
  markdown: 'markdown',
  html: 'html',
  sql: 'sql',
  css: 'css',
  typescript: 'typescript',
  go: 'go',
  rust: 'rust',
  python: 'python',
  javascript: 'javascript',
  shell: 'shell',
  plaintext: 'plaintext',
};

export interface MonacoPaneProps {
  value: string;
  onChange?: (v: string) => void;
  language: Lang;
  readOnly?: boolean;
  errorLine?: number;
  errorMessage?: string;
}

export function MonacoPane({ value, onChange, language, readOnly, errorLine, errorMessage }: MonacoPaneProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const update = () => setIsDark(document.documentElement.classList.contains('dark'));
    update();
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language={LANG_MAP[language] ?? 'plaintext'}
        value={value}
        onChange={(v) => onChange?.(v ?? '')}
        theme={isDark ? 'vs-dark' : 'vs'}
        options={{
          readOnly,
          minimap: { enabled: false },
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          fontSize: 13,
          tabSize: 2,
          renderLineHighlight: 'gutter',
          lineNumbersMinChars: 3,
          padding: { top: 12, bottom: 12 },
          fontFamily:
            "ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, Consolas, monospace",
        }}
        onMount={(editor, monaco) => {
          const model = editor.getModel();
          if (!model) return;
          if (errorLine && errorMessage) {
            monaco.editor.setModelMarkers(model, 'tp', [
              {
                startLineNumber: errorLine,
                startColumn: 1,
                endLineNumber: errorLine,
                endColumn: model.getLineMaxColumn(errorLine),
                message: errorMessage,
                severity: monaco.MarkerSeverity.Error,
              },
            ]);
          } else {
            monaco.editor.setModelMarkers(model, 'tp', []);
          }
        }}
      />
    </div>
  );
}
