import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../components/ToolWorkspaceWrapper';
import { SITE_URL } from '../../lib/schemeLinks';

export const metadata: Metadata = {
  title: 'Farmer Scheme Eligibility Calculator (929+ Govt Schemes)',
  description:
    'Check which Central and State government farmer subsidies you qualify for in 30 seconds — PM-KISAN, i-Khedut Gujarat, MahaDBT, PM-KUSUM, tractor & drip subsidies with 7/12 OCR auto-fill.',
  keywords: [
    'farmer scheme eligibility check',
    'agricultural subsidy calculator India',
    'i-Khedut eligibility check',
    'PM KISAN eligibility check',
    'ખેડૂત યોજના પાત્રતા',
    'किसान योजना पात्रता जांच',
  ],
  alternates: {
    canonical: '/eligibility',
  },
  openGraph: {
    title: 'Farmer Scheme Eligibility Calculator | Setu AI',
    description:
      'Instant deterministic eligibility check across 929+ Indian Central & State agricultural schemes — 100% free.',
    url: `${SITE_URL}/eligibility`,
    type: 'website',
  },
};

const BREADCRUMB_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Eligibility Calculator', item: `${SITE_URL}/eligibility` },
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
        text: 'No. You can enter your state, landholding, income, and category to view all matched government schemes immediately without signing up. Creating a free account is only needed if you want to save your profile, download PDF kits, or subscribe to deadline alerts.',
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

export default function EligibilityPage() {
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
          Match your landholding, state, annual income, and social category against{' '}
          <strong>929+ Central &amp; State agricultural schemes</strong> instantly — no sign-up wall, zero middleman fees.
        </p>
      </section>

      <ToolWorkspaceWrapper tool="eligibility" />

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Popular State &amp; Central Scheme Directories
        </h2>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <Link href="/schemes" className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Browse All 929+ Schemes →
          </Link>
          <Link href="/schemes/gujarat" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Gujarat (i-Khedut) Schemes
          </Link>
          <Link href="/schemes/maharashtra" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Maharashtra (MahaDBT) Schemes
          </Link>
          <Link href="/schemes/rajasthan" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Rajasthan (RajKisan) Schemes
          </Link>
          <Link href="/schemes/all-india" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            All India Central Schemes
          </Link>
        </div>
      </section>
    </SeoPageShell>
  );
}
