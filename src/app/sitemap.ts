import type { MetadataRoute } from 'next';
import { allConverters, CATEGORY_META } from '@/lib/converters';

const BASE = 'https://textpreview.io';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/cookies`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
  const categoryPages: MetadataRoute.Sitemap = Object.values(CATEGORY_META).map((m) => ({
    url: `${BASE}${m.href}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));
  const converterPages: MetadataRoute.Sitemap = allConverters().map((c) => ({
    url: `${BASE}/${c.id}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));
  return [...staticPages, ...categoryPages, ...converterPages];
}
