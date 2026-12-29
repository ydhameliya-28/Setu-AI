import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const SITE_URL = 'https://setu-ai-gold.vercel.app';
const SITE_TITLE = 'Setu AI - 990+ Govt Farmer Schemes, i-Khedut Subsidy & Live APMC Mandi Bhav';
const SITE_DESCRIPTION =
  'Check eligibility for 990+ Central & State farmer schemes (PM-KISAN, i-Khedut, MahaDBT, PMFBY) in 1 minute. Scan 7/12 land records, check daily APMC market yard bhav, and apply directly with zero middlemen.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Setu AI',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'kisan subsidy yojana',
    'i-khedut portal',
    'APMC mandi bhav today',
    'PM kisan status',
    'farmer schemes India',
    '7/12 land record',
    'Setu AI',
    'MahaDBT farmer schemes',
    'RajKisan Sathi',
    'PM KUSUM solar pump',
    'PMFBY crop insurance',
    'ખેડૂત યોજના ગુજરાત',
    'આઈ ખેડૂત પોર્ટલ',
    'किसान सरकारी योजना',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'Setu AI',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    other: {
      'msvalidate.01': 'A5975CD4DEA0322CFE37F1D50F4183C3',
    },
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#059669',
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Setu AI',
  alternateName: ['સેતુ AI', 'सेतु AI'],
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: 'UtilityApplication',
  operatingSystem: 'Web',
  inLanguage: ['en', 'gu', 'hi', 'mr', 'bn', 'pa', 'ta', 'te', 'kn', 'ml', 'or'],
  isAccessibleForFree: true,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
  featureList: [
    '990+ Schemes (48+ Central Ministry Schemes & 940+ State-specific Schemes including i-Khedut, MahaDBT, RajKisan)',
    'Deterministic Rule-Based Eligibility Engine',
    'Multilingual RAG AI Voice & Text Assistant across 11 Languages',
    'Live APMC Mandi Commodity Rates & Weather Advisory',
    '7/12 Land Record & Aadhaar Document Scanner',
    'CSC & KVK Agricultural Center Locator',
  ],
  author: {
    '@type': 'Person',
    name: 'ydhameliya-28',
    url: 'https://github.com/ydhameliya-28/Setu-AI',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fafaf9] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 antialiased selection:bg-emerald-100 selection:text-emerald-900 dark:selection:bg-emerald-900/60 dark:selection:text-emerald-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
