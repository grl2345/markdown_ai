import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allConverters, converterById } from '@/lib/converters';
import { ConverterPage } from '@/components/ConverterPage';
import { JsonLd } from '@/components/JsonLd';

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
          url: `https://textpreview.io/${c.id}`,
        }}
      />
      <ConverterPage converterId={c.id} />
    </>
  );
}
