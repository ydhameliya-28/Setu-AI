import type { MetadataRoute } from 'next';
import { getAllCatalogSchemes } from '../lib/schemeCatalog';
import { INDIAN_STATES } from '../lib/fallbackData';
import {
  getAllStateSlugs,
  getDistrictSlug,
  getSchemePath,
  TOP_MANDI_DISTRICTS,
  toSlug,
} from '../lib/seoSlugs';

const BASE_URL = 'https://setu-ai-gold.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const schemes = getAllCatalogSchemes();
  const stateSlugs = getAllStateSlugs();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/eligibility`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/schemes`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/mandi`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/crop-doctor`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/locator`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
  ];

  const stateSchemeRoutes: MetadataRoute.Sitemap = stateSlugs.map((st) => ({
    url: `${BASE_URL}/schemes/${st.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const stateMandiRoutes: MetadataRoute.Sitemap = INDIAN_STATES.map((st) => ({
    url: `${BASE_URL}/mandi/${toSlug(st)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const districtMandiRoutes: MetadataRoute.Sitemap = TOP_MANDI_DISTRICTS.map((entry) => ({
    url: `${BASE_URL}/mandi/${toSlug(entry.state)}/${getDistrictSlug(entry.district)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.75,
  }));

  const schemeDetailRoutes: MetadataRoute.Sitemap = schemes.map((scheme) => ({
    url: `${BASE_URL}${getSchemePath(scheme)}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...stateSchemeRoutes,
    ...stateMandiRoutes,
    ...districtMandiRoutes,
    ...schemeDetailRoutes,
  ];
}
