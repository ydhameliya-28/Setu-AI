import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../../components/ToolWorkspaceWrapper';
import { INDIAN_STATES } from '../../../lib/fallbackData';
import { getDistrictsForState } from '../../../lib/stateDistricts';
import { SITE_URL } from '../../../lib/schemeLinks';
import { findStateBySlug, getDistrictSlug, toSlug } from '../../../lib/seoSlugs';

export const dynamicParams = false;

export function generateStaticParams() {
  return INDIAN_STATES.map((st) => ({
    state: toSlug(st),
  }));
}

export function generateMetadata({ params }: { params: { state: string } }): Metadata {
  const stateName = findStateBySlug(params.state);
  if (!stateName || stateName === 'All India') {
    return { title: 'State Mandi Rates Not Found' };
  }
  const title = `${stateName} APMC Mandi Bhav Today & Crop Weather Advisory`;
  const description = `Live APMC Mandi commodity rates, market yard prices per Quintal & 20 kg Mann, and PMFBY weather alerts across districts in ${stateName}.`;

  return {
    title,
    description,
    keywords: [
      `${stateName} mandi bhav today`,
      `${stateName} APMC rates`,
      `${stateName} crop prices`,
      'આજના મંડી ભાવ',
      'आज का मंडी भाव',
    ],
    alternates: {
      canonical: `/mandi/${toSlug(stateName)}`,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}/mandi/${toSlug(stateName)}`,
      type: 'website',
    },
  };
}

export default function StateMandiPage({ params }: { params: { state: string } }) {
  const stateName = findStateBySlug(params.state);
  if (!stateName || stateName === 'All India') {
    notFound();
  }

  const stateSlug = toSlug(stateName);
  const districts = getDistrictsForState(stateName);
  const defaultDistrict = districts[0] || 'Rajkot';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Mandi Rates', item: `${SITE_URL}/mandi` },
      { '@type': 'ListItem', position: 3, name: `${stateName} Mandi Bhav`, item: `${SITE_URL}/mandi/${stateSlug}` },
    ],
  };

  return (
    <SeoPageShell
      activeNav="mandi"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Mandi Rates', href: '/mandi' },
        { label: stateName },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {stateName} APMC Mandi Rates &amp; Weather Advisory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Select any district APMC yard in {stateName} to view live commodity prices and PMFBY weather alerts.
          </p>
        </div>
        <Link
          href={`/schemes/${stateSlug}`}
          className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold shrink-0 text-center"
        >
          View {stateName} Subsidy Schemes →
        </Link>
      </section>

      <ToolWorkspaceWrapper tool="mandi" initialState={stateName} initialDistrict={defaultDistrict} />

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          District APMC Yards in {stateName} ({districts.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 text-xs font-semibold">
          {districts.map((dist) => (
            <Link
              key={dist}
              href={`/mandi/${stateSlug}/${getDistrictSlug(dist)}`}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 truncate transition"
            >
              {dist} APMC
            </Link>
          ))}
        </div>
      </section>
    </SeoPageShell>
  );
}
