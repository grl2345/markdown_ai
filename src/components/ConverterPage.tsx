'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MonacoPane } from './MonacoPane';
import type { Converter, ConverterOption } from '@/lib/converters/types';
import { converterById, CATEGORY_META } from '@/lib/converters';
import { renderMarkdown } from '@/lib/converters/markdown';
import { getArticle } from '@/content/articles';
import { AdSlot } from './AdSense';

interface Props {
  converterId: string;
}

function defaultOpts(c: Converter): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const o of c.options ?? []) out[o.id] = o.default;
  return out;
}

const PERSIST_KEY = 'tp:persist-input';

export function ConverterPage({ converterId }: Props) {
  const converter = converterById(converterId);
  const router = useRouter();
  const [input, setInput] = useState<string>(() => converter?.examples[0]?.input ?? '');
  const [opts, setOpts] = useState<Record<string, unknown>>(() =>
    converter ? defaultOpts(converter) : {}
  );
  const [output, setOutput] = useState('');
  const [error, setError] = useState<{ message: string; line?: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!converter) return;
    if (typeof window === 'undefined') return;
    const h = window.location.hash;
    if (h.startsWith('#i=')) {
      try {
        const raw = decodeURIComponent(h.slice(3));
        const bin = decodeURIComponent(escape(atob(raw)));
        setInput(bin);
        return;
      } catch {}
    }
    try {
      if (localStorage.getItem(PERSIST_KEY) === '1') {
        const saved = localStorage.getItem(`tp:in:${converter.id}`);
        if (saved) setInput(saved);
      }
    } catch {}
  }, [converter]);

  useEffect(() => {
    if (!converter) return;
    try {
      if (localStorage.getItem(PERSIST_KEY) === '1') {
        localStorage.setItem(`tp:in:${converter.id}`, input);
      }
    } catch {}
  }, [input, converter]);

  useEffect(() => {
    if (!converter) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await converter.convert(input, opts);
        if (cancelled) return;
        setOutput(res.output);
        setError(res.error ? { message: res.error.message, line: res.error.line } : null);
      } catch (e) {
        if (cancelled) return;
        setOutput('');
        setError({ message: e instanceof Error ? e.message : String(e) });
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [input, opts, converter]);

  const swapTarget = converter?.swapWith ? converterById(converter.swapWith) : undefined;

  const onSwap = () => {
    if (!swapTarget) return;
    try {
      sessionStorage.setItem('tp:swap-input', output);
      sessionStorage.setItem('tp:swap-target', swapTarget.id);
    } catch {}
    router.push(`/${swapTarget.id}`);
  };

  useEffect(() => {
    if (!converter) return;
    try {
      const target = sessionStorage.getItem('tp:swap-target');
      const carried = sessionStorage.getItem('tp:swap-input');
      if (target === converter.id && carried) {
        setInput(carried);
        sessionStorage.removeItem('tp:swap-target');
        sessionStorage.removeItem('tp:swap-input');
      }
    } catch {}
  }, [converter]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const onShare = async () => {
    if (!converter) return;
    try {
      const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(input))));
      const url = `${window.location.origin}/${converter.id}#i=${encoded}`;
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1500);
    } catch {}
  };

  const onDownload = async (fmt: NonNullable<Converter['downloadFormats']>[number]) => {
    if (!converter) return;
    setDownloading(fmt.ext);
    try {
      if (fmt.ext === 'pdf') {
        try {
          await fmt.generate(input, opts);
        } catch (e) {
          if (e instanceof Error && e.message === 'USE_PRINT') {
            const printWin = window.open('', '_blank');
            if (printWin) {
              const html = renderMarkdown(input);
              printWin.document.write(`<!DOCTYPE html>
<html><head><title>Print to PDF</title>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
h1, h2, h3 { margin-top: 1.5em; }
code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
pre { background: #f4f4f4; padding: 1rem; border-radius: 6px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { border-left: 4px solid #2563eb; margin: 1rem 0; padding: 0.5rem 1rem; }
table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
th, td { border: 1px solid #ddd; padding: 8px 12px; }
th { background: #f0f4f8; }
</style></head><body>${html}</body></html>`);
              printWin.document.close();
              setTimeout(() => printWin.print(), 300);
            }
            return;
          }
          throw e;
        }
      }
      const blob = await fmt.generate(input, opts);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document.${fmt.ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      setError({ message: `Download failed: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setDownloading(null);
    }
  };

  const onFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!converter?.uploadConvert) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError({ message: `File too big (${(file.size / 1024 / 1024).toFixed(1)} MB). Limit: 10 MB.` });
      return;
    }
    try {
      const result = await converter.uploadConvert(file);
      setInput(result);
    } catch (err) {
      setError({ message: `Upload failed: ${err instanceof Error ? err.message : String(err)}` });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onDrag = (e: DragEvent) => {
      e.preventDefault();
    };
    const onDrop = async (e: DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (!f) return;
      if (converter?.uploadConvert && (f.name.endsWith('.docx') || f.name.endsWith('.doc'))) {
        if (f.size > 10 * 1024 * 1024) {
          setError({ message: `File too big (${(f.size / 1024 / 1024).toFixed(1)} MB). Limit: 10 MB.` });
          return;
        }
        try {
          const result = await converter.uploadConvert(f);
          setInput(result);
        } catch (err) {
          setError({ message: `Upload failed: ${err instanceof Error ? err.message : String(err)}` });
        }
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setError({ message: `File too big (${(f.size / 1024 / 1024).toFixed(1)} MB). Limit: 5 MB.` });
        return;
      }
      const text = await f.text();
      setInput(text);
    };
    el.addEventListener('dragover', onDrag);
    el.addEventListener('drop', onDrop);
    return () => {
      el.removeEventListener('dragover', onDrag);
      el.removeEventListener('drop', onDrop);
    };
  }, [converter]);

  const article = useMemo(() => {
    if (!converter) return null;
    const a = getArticle(converter);
    return {
      bodyHtml: renderMarkdown(a.body),
      faq: a.faq,
      updated: a.updated,
    };
  }, [converter]);

  if (!converter) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p>Converter not found.</p>
      </div>
    );
  }

  const hasDownloads = converter.downloadFormats && converter.downloadFormats.length > 0;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pb-8 pt-4">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{converter.title}</h1>
          <p className="mt-1 text-sm text-ink/65 dark:text-ink-dark/65">{converter.blurb}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {converter.uploadAccept && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept={converter.uploadAccept}
                onChange={onFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="btn"
              >
                <UploadIcon /> Upload {converter.uploadAccept.replace(/\./g, '').toUpperCase()}
              </button>
            </>
          )}
          {swapTarget && (
            <button onClick={onSwap} className="btn" title={`Swap to ${swapTarget.title}`}>
              <SwapIcon /> Swap
            </button>
          )}
          <button onClick={onShare} className="btn">
            {shareCopied ? '✓ URL copied' : 'Share link'}
          </button>
          <button onClick={onCopy} className="btn btn-primary">
            {copied ? '✓ Copied' : 'Copy output'}
          </button>
        </div>
      </div>

      <div ref={dropRef} className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
        <Pane
          label={converter.fromLabel}
          tag="input"
          right={
            <ExampleMenu
              examples={converter.examples}
              onPick={(s) => setInput(s)}
            />
          }
        >
          <MonacoPane value={input} onChange={setInput} language={converter.fromLang} errorLine={error?.line} errorMessage={error?.message} />
        </Pane>
        <Pane label={converter.toLabel} tag="output">
          <MonacoPane value={output} language={converter.toLang} readOnly />
        </Pane>
      </div>

      {hasDownloads && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {converter.downloadFormats!.map((fmt) => (
            <button
              key={fmt.ext}
              onClick={() => onDownload(fmt)}
              disabled={downloading === fmt.ext || !input.trim()}
              className="btn btn-primary"
            >
              <DownloadIcon />
              {downloading === fmt.ext ? 'Generating...' : fmt.label}
            </button>
          ))}
        </div>
      )}

      {(converter.options?.length ?? 0) > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface/50 px-3 py-2 text-sm dark:border-line-dark dark:bg-surface-dark/50">
          {converter.options!.map((opt) => (
            <OptionField
              key={opt.id}
              opt={opt}
              value={opts[opt.id]}
              onChange={(v) => setOpts({ ...opts, [opt.id]: v })}
            />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <strong className="font-semibold">Error:</strong> {error.message}
          {error.line ? <span className="ml-1 opacity-70">(line {error.line})</span> : null}
        </div>
      )}

      <Breadcrumb converter={converter} />

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE} label="Sponsored" minHeight={100} className="mx-auto max-w-3xl" />

      {article && (
        <>
          <article
            className="prose-block mx-auto mt-6 max-w-3xl text-sm"
            dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
          />

          {article.faq.length > 0 && (
            <section className="mx-auto mt-8 max-w-3xl text-sm">
              <h2 className="mb-3 text-lg font-semibold">Frequently asked questions</h2>
              <div className="divide-y divide-line rounded-md border border-line dark:divide-line-dark dark:border-line-dark">
                {article.faq.map((q, i) => (
                  <details key={i} className="group p-4">
                    <summary className="cursor-pointer list-none font-medium">
                      {q.q}
                      <span className="float-right text-ink/40 group-open:rotate-180 dark:text-ink-dark/40">▾</span>
                    </summary>
                    <p className="mt-2 text-ink/75 dark:text-ink-dark/75">{q.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {article.updated && (
            <p className="mx-auto mt-4 max-w-3xl text-xs text-ink/45 dark:text-ink-dark/45">
              Last updated: {article.updated}
            </p>
          )}
        </>
      )}

      <RelatedConverters ids={converter.related ?? []} />
    </div>
  );
}

function Breadcrumb({ converter }: { converter: Converter }) {
  const meta = CATEGORY_META[converter.category];
  return (
    <nav aria-label="Breadcrumb" className="mt-6 text-xs text-ink/55 dark:text-ink-dark/55">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-ink dark:hover:text-ink-dark">
            Home
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li>
          <Link href={meta.href} className="hover:text-ink dark:hover:text-ink-dark">
            {meta.label}
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li className="text-ink dark:text-ink-dark">{converter.title.replace(' Converter', '')}</li>
      </ol>
    </nav>
  );
}

function Pane({
  label,
  tag,
  right,
  children,
}: {
  label: string;
  tag: 'input' | 'output';
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-h-[44vh] flex-col overflow-hidden rounded-lg border border-line bg-paper dark:border-line-dark dark:bg-paper-dark">
      <header className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3 py-1.5 text-xs uppercase tracking-wide text-ink/60 dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark/60">
        <div className="flex items-center gap-2">
          <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[10px] dark:bg-ink-dark/10">{tag}</span>
          <span>{label}</span>
        </div>
        {right}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}

function OptionField({
  opt,
  value,
  onChange,
}: {
  opt: ConverterOption;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  if (opt.type === 'boolean') {
    return (
      <label className="flex cursor-pointer items-center gap-1.5">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>{opt.label}</span>
      </label>
    );
  }
  if (opt.type === 'select') {
    return (
      <label className="flex items-center gap-1.5">
        <span className="text-ink/60 dark:text-ink-dark/60">{opt.label}:</span>
        <select
          className="rounded border border-line bg-paper px-1.5 py-1 dark:border-line-dark dark:bg-paper-dark"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        >
          {opt.choices.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <label className="flex items-center gap-1.5">
      <span className="text-ink/60 dark:text-ink-dark/60">{opt.label}:</span>
      <input
        type="number"
        value={Number(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-16 rounded border border-line bg-paper px-1.5 py-1 dark:border-line-dark dark:bg-paper-dark"
      />
    </label>
  );
}

function ExampleMenu({
  examples,
  onPick,
}: {
  examples: { label: string; input: string }[];
  onPick: (s: string) => void;
}) {
  return (
    <select
      onChange={(e) => {
        const ex = examples[Number(e.target.value)];
        if (ex) onPick(ex.input);
      }}
      defaultValue=""
      className="rounded border border-line bg-paper px-1.5 py-0.5 text-[11px] dark:border-line-dark dark:bg-paper-dark"
    >
      <option value="" disabled>
        Load example…
      </option>
      {examples.map((ex, i) => (
        <option key={i} value={i}>
          {ex.label}
        </option>
      ))}
    </select>
  );
}

function RelatedConverters({ ids }: { ids: string[] }) {
  const items = ids
    .map((id) => converterById(id))
    .filter((x): x is Converter => Boolean(x))
    .slice(0, 6);
  if (items.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-sm font-semibold tracking-tight">Related converters</h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <Link
            key={c.id}
            href={`/${c.id}`}
            className="rounded-md border border-line bg-paper px-3 py-2 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:bg-surface-dark"
          >
            <div className="text-sm font-medium">{c.title}</div>
            <div className="mt-0.5 text-xs text-ink/55 dark:text-ink-dark/55">{c.blurb}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function SwapIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 3h5v5" />
      <path d="M4 20 21 3" />
      <path d="M21 16v5h-5" />
      <path d="m15 15 6 6" />
      <path d="M4 4l5 5" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
