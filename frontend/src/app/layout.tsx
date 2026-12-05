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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
