import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allConverters, converterById, CATEGORY_META } from '@/lib/converters';
import { ConverterPage } from '@/components/ConverterPage';
import { JsonLd } from '@/components/JsonLd';
import { getArticle } from '@/content/articles';

interface Params {
  slug: string;
}

export function generateStaticParams(): Params[] {
  return allConverters().map((c) => ({ slug: c.id }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const c = converterById(params.slug);
  if (!c) return {};
  const url = `https://textpreview.io/${c.id}`;
  return {
    title: c.title,
    description: c.description,
    keywords: c.keywords,
    alternates: { canonical: url },
    openGraph: {
      url,
      title: c.title,
      description: c.description,
    },
  };
}

export default function Page({ params }: { params: Params }) {
  const c = converterById(params.slug);
  if (!c) notFound();
  const article = getArticle(c);
  const url = `https://textpreview.io/${c.id}`;
  const catMeta = CATEGORY_META[c.category];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: c.title,
          description: c.description,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          url,
          ...(article.updated ? { dateModified: article.updated } : {}),
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://textpreview.io/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: catMeta.label,
              item: `https://textpreview.io${catMeta.href}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: c.title,
              item: url,
            },
          ],
        }}
      />
      {article.faq.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: article.faq.map((q) => ({
              '@type': 'Question',
              name: q.q,
              acceptedAnswer: { '@type': 'Answer', text: q.a },
            })),
          }}
        />
      )}
      <ConverterPage converterId={c.id} />
    </>
  );
}
