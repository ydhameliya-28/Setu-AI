import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../components/ToolWorkspaceWrapper';
import { INDIAN_STATES } from '../../lib/fallbackData';
import { SITE_URL } from '../../lib/schemeLinks';
import { getDistrictSlug, TOP_MANDI_DISTRICTS, toSlug } from '../../lib/seoSlugs';

export const metadata: Metadata = {
  title: 'Live APMC Mandi Bhav Today & Crop Weather Advisory',
  description:
    'Check daily APMC Mandi commodity prices (per 20 kg Mann & Quintal) and PMFBY weather advisories across Gujarat, Maharashtra, Rajasthan, Punjab, UP, MP & all Indian states.',
  keywords: [
    'APMC mandi bhav today',
    'Rajkot market yard bhav',
    'Unjha APMC jeera rate',
    'today crop price India',
    'આજના મંડી ભાવ',
    'आज का मंडी भाव',
  ],
  alternates: {
    canonical: '/mandi',
  },
  openGraph: {
    title: 'Live APMC Mandi Bhav & Weather Advisory | Setu AI',
    description:
      'Daily APMC market yard rates and proactive PMFBY crop loss weather advisories across 36 Indian States & UTs.',
    url: `${SITE_URL}/mandi`,
    type: 'website',
  },
};

const BREADCRUMB_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'APMC Mandi Rates', item: `${SITE_URL}/mandi` },
  ],
};

export default function MandiPage() {
  return (
    <SeoPageShell
      activeNav="mandi"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Mandi Rates & Weather' },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />

      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Live APMC Mandi Rates &amp; PMFBY Weather Advisory
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Track daily APMC market yard prices per 20 kg (Mann) and Quintal alongside district weather alerts
          to decide the best time to harvest and sell.
        </p>
      </section>

      <ToolWorkspaceWrapper tool="mandi" />

      {/* Crawlable Popular APMC Hubs */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Popular APMC Market Yards
        </h2>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {TOP_MANDI_DISTRICTS.slice(0, 20).map((item) => (
            <Link
              key={`${item.state}-${item.district}`}
              href={`/mandi/${toSlug(item.state)}/${getDistrictSlug(item.district)}`}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 transition"
            >
              {item.district} APMC ({item.state})
            </Link>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Browse Mandi Rates by State
          </h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {INDIAN_STATES.map((st) => (
              <Link
                key={st}
                href={`/mandi/${toSlug(st)}`}
                className="text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline"
              >
                {st}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SeoPageShell>
  );
}
