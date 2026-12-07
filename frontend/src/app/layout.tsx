import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const SITE_URL = 'https://setu-ai-gold.vercel.app';
const SITE_TITLE = 'Setu AI - 929+ Govt Farmer Schemes, Eligibility & Kisan AI Assistant';
const SITE_DESCRIPTION =
  'Free AI-powered government agricultural scheme finder across 929+ Central & State subsidies (PM-KISAN, i-Khedut Gujarat, PM-KUSUM, PMFBY), live APMC Mandi rates, CSC locator & 11-language support.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Setu AI',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'Setu AI',
    'Indian farmer schemes',
    'i-Khedut Gujarat',
    'PM KISAN eligibility',
    'tractor subsidy Gujarat',
    'PM KUSUM solar pump',
    'PMFBY crop insurance',
    'APMC mandi bhav today',
    'government agriculture subsidy India',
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
    '929+ Central and State Government Agricultural Schemes',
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
