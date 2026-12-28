import type { MetadataRoute } from 'next';
import { getAllCatalogSchemes } from '../lib/schemeCatalog';
import { INDIAN_STATES } from '../lib/fallbackData';
import {
  COMMODITY_APMC_SLUGS,
  getAllStateSlugs,
  getApmcSlug,
  getSchemePath,
  SCHEME_ALIAS_TO_ID,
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
      url: `${BASE_URL}/eligibility-calculator`,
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
      url: `${BASE_URL}/crop-soil-doctor`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/kvk-csc-locator`,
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

  const apmcYardRoutes: MetadataRoute.Sitemap = TOP_MANDI_DISTRICTS.map((entry) => ({
    url: `${BASE_URL}/mandi/${getApmcSlug(entry.district)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const commodityMandiRoutes: MetadataRoute.Sitemap = Object.keys(COMMODITY_APMC_SLUGS).map(
    (slug) => ({
      url: `${BASE_URL}/mandi/${slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    })
  );

  const seenSchemeUrls = new Set<string>();
  const schemeDetailRoutes: MetadataRoute.Sitemap = [];
  for (const scheme of schemes) {
    const url = `${BASE_URL}${getSchemePath(scheme)}`;
    if (!seenSchemeUrls.has(url)) {
      seenSchemeUrls.add(url);
      schemeDetailRoutes.push({
        url,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  for (const aliasSlug of Object.keys(SCHEME_ALIAS_TO_ID)) {
    const url = `${BASE_URL}/schemes/${aliasSlug}`;
    if (!seenSchemeUrls.has(url)) {
      seenSchemeUrls.add(url);
      schemeDetailRoutes.push({
        url,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.9,
      });
    }
  }

  return [
    ...staticRoutes,
    ...stateSchemeRoutes,
    ...stateMandiRoutes,
    ...apmcYardRoutes,
    ...commodityMandiRoutes,
    ...schemeDetailRoutes,
  ];
}
