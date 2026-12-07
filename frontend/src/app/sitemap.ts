import type { MetadataRoute } from 'next';
import { getAllCatalogSchemes } from '../lib/schemeCatalog';

const BASE_URL = 'https://setu-ai-gold.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const schemes = getAllCatalogSchemes();

  return [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...schemes.map((scheme) => ({
      url: `${BASE_URL}/scheme/${scheme.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
