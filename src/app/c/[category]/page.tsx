import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORY_META, convertersByCategory } from '@/lib/converters';
import type { Category } from '@/lib/converters/types';

interface Params {
  category: string;
}

const VALID_CATS: Category[] = ['format', 'code', 'schema', 'api', 'encode', 'time'];

export function generateStaticParams(): Params[] {
  return VALID_CATS.map((category) => ({ category }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  if (!VALID_CATS.includes(params.category as Category)) return {};
  const meta = CATEGORY_META[params.category as Category];
  return {
    title: `${meta.label} converters`,
    description: meta.blurb,
    alternates: { canonical: `https://textpreview.io/${params.category}` },
  };
}

export default function CategoryPage({ params }: { params: Params }) {
  if (!VALID_CATS.includes(params.category as Category)) notFound();
  const cat = params.category as Category;
  const meta = CATEGORY_META[cat];
  const list = convertersByCategory()[cat];
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-8">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">{meta.label} converters</h1>
        <p className="mt-2 text-ink/65 dark:text-ink-dark/65">{meta.blurb}</p>
      </header>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/${c.id}`}
            className="rounded-md border border-line bg-paper px-3 py-3 hover:bg-surface dark:border-line-dark dark:bg-paper-dark dark:hover:bg-surface-dark"
          >
            <div className="text-sm font-medium">{c.title}</div>
            <div className="mt-1 text-xs text-ink/55 dark:text-ink-dark/55">{c.blurb}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
