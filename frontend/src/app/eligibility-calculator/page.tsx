import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../components/ToolWorkspaceWrapper';
import { SITE_URL } from '../../lib/schemeLinks';

export const metadata: Metadata = {
  title: 'Farmer Scheme Eligibility Calculator (990+ Govt Schemes)',
  description:
    'Check which 48+ Central Ministry Schemes & 940+ State-specific Schemes (PM-KISAN, i-Khedut, MahaDBT, RajKisan, PMFBY) you qualify for in 1 minute with 7/12 OCR auto-fill.',
  keywords: [
    'farmer scheme eligibility calculator',
    'kisan subsidy yojana',
    'i-khedut portal',
    'PM kisan status',
    'farmer schemes India',
    '7/12 land record',
    'ખેડૂત યોજના પાત્રતા',
    'किसान योजना पात्रता जांच',
  ],
  alternates: {
    canonical: '/eligibility-calculator',
  },
  openGraph: {
    title: 'Farmer Scheme Eligibility Calculator (990+ Schemes) | Setu AI',
    description:
      'Instant deterministic eligibility check across 990+ Schemes (48+ Central Ministry Schemes & 940+ State-specific Schemes) — 100% free.',
    url: `${SITE_URL}/eligibility-calculator`,
    type: 'website',
  },
};

const BREADCRUMB_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Eligibility Calculator', item: `${SITE_URL}/eligibility-calculator` },
  ],
};

const FAQ_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Do I need to sign up to check my government scheme eligibility on Setu AI?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Enter your state, landholding, income, and category to view all matched government schemes immediately without signing up.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I auto-fill landholding using my 7/12 land record or Aadhaar photo?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Upload a photo of your 7/12 land extract or Aadhaar card inside the eligibility form to auto-fill land size in hectares, district, and farmer details via AI OCR.',
      },
    },
  ],
};

export default function EligibilityCalculatorPage() {
  return (
    <SeoPageShell
      activeNav="eligibility"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Eligibility Calculator' },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSONLD) }}
      />

      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Government Farmer Scheme Eligibility Calculator
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Match your landholding (Acres / Bighas / Hectares), state, annual income, and social category against{' '}
          <strong>990+ Schemes (48+ Central Ministry Schemes &amp; 940+ State-specific Schemes including i-Khedut, MahaDBT, RajKisan)</strong> instantly — no sign-up wall, zero middleman fees.
        </p>
      </section>

      <ToolWorkspaceWrapper tool="eligibility" />

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Flagship Schemes &amp; State Directories
        </h2>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <Link href="/schemes/pm-kisan" className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            PM-KISAN Samman Nidhi
          </Link>
          <Link href="/schemes/pmfby" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            PMFBY Crop Insurance
          </Link>
          <Link href="/schemes/gujarat-ikhedut-yojana" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Gujarat i-Khedut Yojana
          </Link>
          <Link href="/schemes/mahadbt" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Maharashtra MahaDBT
          </Link>
          <Link href="/schemes/kisan-credit-card" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Kisan Credit Card (KCC)
          </Link>
          <Link href="/schemes" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Browse All 990+ Schemes →
          </Link>
        </div>
      </section>
    </SeoPageShell>
  );
}
