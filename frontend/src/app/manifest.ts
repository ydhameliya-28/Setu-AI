import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Setu AI - Kisan Scheme & Agritech Assistant',
    short_name: 'Setu AI',
    description:
      'Free AI-powered finder for 990+ Indian government farmer schemes (48+ Central Ministry Schemes & 940+ State-specific Schemes), eligibility checks, live APMC Mandi rates & 7/12 document OCR.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#059669',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
