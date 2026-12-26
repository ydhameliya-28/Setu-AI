import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../components/ToolWorkspaceWrapper';
import { SITE_URL } from '../../lib/schemeLinks';

export const metadata: Metadata = {
  title: 'KVK, CSC (Jan Seva Kendra) & Tractor Dealer Locator',
  description:
    'Find your nearest Krishi Vigyan Kendra (KVK), Common Service Center (CSC / Jan Seva Kendra / VCE), and authorized agricultural equipment dealers by state, district, or 6-digit PIN code.',
  keywords: [
    'KVK CSC locator India',
    'nearest CSC center agriculture',
    'Jan Seva Kendra farmer scheme help',
    'Gram Panchayat VCE center',
    'નજીકનું જન સેવા કેન્દ્ર',
    'नजदीकी सीएससी केंद्र',
  ],
  alternates: {
    canonical: '/kvk-csc-locator',
  },
  openGraph: {
    title: 'KVK & CSC Agricultural Center Locator | Setu AI',
    description:
      'Locate nearby Krishi Vigyan Kendras, CSC kiosks, and authorized equipment dealers across all 36 Indian States & UTs.',
    url: `${SITE_URL}/kvk-csc-locator`,
    type: 'website',
  },
};

const BREADCRUMB_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'KVK & CSC Locator', item: `${SITE_URL}/kvk-csc-locator` },
  ],
};

export default function KvkCscLocatorPage() {
  return (
    <SeoPageShell
      activeNav="locator"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'KVK & CSC Locator' },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            KVK, CSC &amp; Equipment Dealer Locator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
            Find your nearest Krishi Vigyan Kendra (KVK), Common Service Center (CSC / Jan Seva Kendra),
            and authorized farm equipment dealers by district or 6-digit PIN code.
          </p>
        </div>
        <Link
          href="/eligibility-calculator"
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 text-center"
        >
          Check Eligibility First →
        </Link>
      </section>

      <ToolWorkspaceWrapper tool="locator" />
    </SeoPageShell>
  );
}
