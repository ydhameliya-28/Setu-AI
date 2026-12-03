import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/auth/', '/api/', '/profile/', '/docs', '/openapi.json'],
      },
    ],
    sitemap: 'https://setu-ai-gold.vercel.app/sitemap.xml',
    host: 'https://setu-ai-gold.vercel.app',
  };
}
