import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../../../components/ToolWorkspaceWrapper';
import { getDistrictsForState } from '../../../../lib/stateDistricts';
import { SITE_URL } from '../../../../lib/schemeLinks';
import {
  findDistrictBySlug,
  findStateBySlug,
  getDistrictSlug,
  TOP_MANDI_DISTRICTS,
  toSlug,
} from '../../../../lib/seoSlugs';

export const dynamicParams = true;

export function generateStaticParams() {
  return TOP_MANDI_DISTRICTS.map((entry) => ({
    state: toSlug(entry.state),
    district: getDistrictSlug(entry.district),
  }));
}

export function generateMetadata({
  params,
}: {
  params: { state: string; district: string };
}): Metadata {
  const stateName = findStateBySlug(params.state);
  const districtName = stateName ? findDistrictBySlug(stateName, params.district) : null;
  if (!stateName || !districtName) {
    return { title: 'District Mandi Bhav Not Found' };
  }

  const stateSlug = toSlug(stateName);
  const distSlug = getDistrictSlug(districtName);
  const title = `${districtName} APMC Mandi Bhav Today (${stateName}) & Weather Advisory`;
  const description = `Check today's ${districtName} APMC market yard commodity rates per 20 kg (Mann) and Quintal in ${stateName}, plus PMFBY crop weather alerts.`;

  return {
    title,
    description,
    keywords: [
      `${districtName} mandi bhav today`,
      `${districtName} APMC bhav`,
      `${districtName} market yard rate`,
      `${stateName} mandi prices`,
      `${districtName} હવામાન અને બજાર ભાવ`,
      `${districtName} मंडी भाव आज`,
    ],
    alternates: {
      canonical: `/mandi/${stateSlug}/${distSlug}`,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}/mandi/${stateSlug}/${distSlug}`,
      type: 'website',
    },
  };
}

export default function DistrictMandiPage({
  params,
}: {
  params: { state: string; district: string };
}) {
  const stateName = findStateBySlug(params.state);
  const districtName = stateName ? findDistrictBySlug(stateName, params.district) : null;
  if (!stateName || !districtName) {
    notFound();
  }

  const stateSlug = toSlug(stateName);
  const distSlug = getDistrictSlug(districtName);
  const siblingDistricts = getDistrictsForState(stateName)
    .filter((d) => d !== districtName)
    .slice(0, 16);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Mandi Rates', item: `${SITE_URL}/mandi` },
      { '@type': 'ListItem', position: 3, name: stateName, item: `${SITE_URL}/mandi/${stateSlug}` },
      {
        '@type': 'ListItem',
        position: 4,
        name: `${districtName} APMC`,
        item: `${SITE_URL}/mandi/${stateSlug}/${distSlug}`,
      },
    ],
  };

  return (
    <SeoPageShell
      activeNav="mandi"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Mandi Rates', href: '/mandi' },
        { label: stateName, href: `/mandi/${stateSlug}` },
        { label: `${districtName} APMC` },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {districtName} APMC Mandi Bhav Today ({stateName})
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Daily auction commodity rates per 20 kg (Mann) &amp; Quintal, price trends, and PMFBY weather advisory for {districtName}, {stateName}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href={`/schemes/${stateSlug}`}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
          >
            {stateName} Schemes →
          </Link>
          <Link
            href="/eligibility"
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold transition"
          >
            Check Subsidy Eligibility
          </Link>
        </div>
      </section>

      <ToolWorkspaceWrapper tool="mandi" initialState={stateName} initialDistrict={districtName} />

      {siblingDistricts.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Nearby APMC Mandis in {stateName}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {siblingDistricts.map((d) => (
              <Link
                key={d}
                href={`/mandi/${stateSlug}/${getDistrictSlug(d)}`}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 transition"
              >
                {d} APMC
              </Link>
            ))}
          </div>
        </section>
      )}
    </SeoPageShell>
  );
}
