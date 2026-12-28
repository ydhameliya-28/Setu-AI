import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../../components/ToolWorkspaceWrapper';
import { INDIAN_STATES } from '../../../lib/fallbackData';
import { getMandiSnapshotForDistrict } from '../../../lib/mandiCatalog';
import { getDistrictsForState } from '../../../lib/stateDistricts';
import { SITE_URL, buildWhatsAppShareUrl } from '../../../lib/schemeLinks';
import {
  COMMODITY_APMC_SLUGS,
  findDistrictByApmcSlug,
  findStateBySlug,
  getApmcSlug,
  TOP_MANDI_DISTRICTS,
  toSlug,
} from '../../../lib/seoSlugs';

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  const stateParams = INDIAN_STATES.map((st) => ({
    slug: toSlug(st),
  }));
  const apmcParams = TOP_MANDI_DISTRICTS.map((entry) => ({
    slug: getApmcSlug(entry.district),
  }));
  const commodityParams = Object.keys(COMMODITY_APMC_SLUGS).map((slug) => ({ slug }));
  return [...stateParams, ...apmcParams, ...commodityParams];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const stateName = findStateBySlug(params.slug);
  if (stateName && stateName !== 'All India') {
    const stateSlug = toSlug(stateName);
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
        canonical: `/mandi/${stateSlug}`,
      },
      openGraph: {
        title: `${title} | Setu AI`,
        description,
        url: `${SITE_URL}/mandi/${stateSlug}`,
        type: 'website',
      },
    };
  }

  const apmcMatch = findDistrictByApmcSlug(params.slug);
  if (!apmcMatch) {
    return { title: 'APMC Mandi Rates Not Found' };
  }

  const cleanDist = apmcMatch.district.replace(/\s*\([^)]*\)/g, '').trim();
  const isCommodityPage = Boolean(apmcMatch.commodityFocus && COMMODITY_APMC_SLUGS[params.slug]);
  const apmcSlug = isCommodityPage ? params.slug : getApmcSlug(apmcMatch.district);
  const snapshot = getMandiSnapshotForDistrict(apmcMatch.district, apmcMatch.state);
  const topCrops = snapshot.commodities
    .slice(0, 3)
    .map((c) => c.crop_en.split('(')[0].trim())
    .join(', ');
  const currentYear = new Date().getFullYear();

  const title = apmcMatch.commodityFocus
    ? `Today's ${cleanDist} ${apmcMatch.commodityFocus} APMC Market Yard Rates & Bhav (${currentYear})`
    : `Today's ${cleanDist} APMC Market Yard Rates & Bhav (${apmcMatch.state}, ${currentYear})`;
  const description = `Today's ${snapshot.apmcName} crop prices (${topCrops}) — Min, Max & Modal price per 20 kg Mann & Quintal, market trends & PMFBY weather advisory (${currentYear}).`.slice(0, 160);

  return {
    title,
    description,
    keywords: [
      `${cleanDist} APMC bhav today`,
      `${cleanDist} mandi rate`,
      `${cleanDist} market yard bhav`,
      `${cleanDist} બજાર ભાવ`,
      `આજના ${cleanDist} યાર્ડ ભાવ`,
      `${cleanDist} मंडी भाव आज`,
    ],
    alternates: {
      canonical: `/mandi/${apmcSlug}`,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}/mandi/${apmcSlug}`,
      type: 'website',
    },
  };
}

function renderStateMandiPage(stateName: string) {
  const stateSlug = toSlug(stateName);
  const districts = getDistrictsForState(stateName);
  const defaultDistrict = districts[0] || 'Rajkot';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Mandi Rates', item: `${SITE_URL}/mandi` },
      { '@type': 'ListItem', position: 3, name: `${stateName} APMC`, item: `${SITE_URL}/mandi/${stateSlug}` },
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
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href={`/schemes/${stateSlug}`}
            className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold text-center"
          >
            View {stateName} Subsidy Schemes →
          </Link>
          <Link
            href={`/eligibility-calculator?state=${encodeURIComponent(stateName)}`}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold text-center"
          >
            Check Eligibility →
          </Link>
        </div>
      </section>

      <ToolWorkspaceWrapper tool="mandi" initialState={stateName} initialDistrict={defaultDistrict} />

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          APMC Market Yards in {stateName} ({districts.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 text-xs font-semibold">
          {districts.map((dist) => (
            <Link
              key={dist}
              href={`/mandi/${getApmcSlug(dist)}`}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 truncate transition"
            >
              {dist} APMC Bhav
            </Link>
          ))}
        </div>
      </section>
    </SeoPageShell>
  );
}

export default function MandiSlugPage({ params }: { params: { slug: string } }) {
  const stateName = findStateBySlug(params.slug);
  if (stateName && stateName !== 'All India') {
    return renderStateMandiPage(stateName);
  }

  const apmcMatch = findDistrictByApmcSlug(params.slug);
  if (!apmcMatch) {
    notFound();
  }

  const state = apmcMatch.state;
  const districtName = apmcMatch.district;
  const cleanDist = districtName.replace(/\s*\([^)]*\)/g, '').trim();
  const stateSlug = toSlug(state);
  const isCommodityPage = Boolean(apmcMatch.commodityFocus && COMMODITY_APMC_SLUGS[params.slug]);
  const apmcSlug = isCommodityPage ? params.slug : getApmcSlug(districtName);
  const snapshot = getMandiSnapshotForDistrict(districtName, state);
  const siblingDistricts = getDistrictsForState(state)
    .filter((d) => d !== districtName)
    .slice(0, 16);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Mandi Rates', item: `${SITE_URL}/mandi` },
      { '@type': 'ListItem', position: 3, name: state, item: `${SITE_URL}/mandi/${stateSlug}` },
      { '@type': 'ListItem', position: 4, name: `${cleanDist} APMC Bhav`, item: `${SITE_URL}/mandi/${apmcSlug}` },
    ],
  };

  const datasetJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${snapshot.apmcName} Daily Crop Prices (APMC Bhav)`,
    description: `Daily minimum, maximum, and modal commodity auction prices per 20 kg Mann and Quintal at ${snapshot.apmcName}, ${state}.`,
    url: `${SITE_URL}/mandi/${apmcSlug}`,
    spatialCoverage: `${cleanDist}, ${state}, India`,
  };

  return (
    <SeoPageShell
      activeNav="mandi"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Mandi Rates', href: '/mandi' },
        { label: state, href: `/mandi/${stateSlug}` },
        { label: `${cleanDist} APMC Bhav` },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />

      {/* SSR Header + Quick Scheme & WhatsApp CTA */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
              {snapshot.apmcName} • {state}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {cleanDist} APMC Bhav Today ({cleanDist} બજાર ભાવ)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Today&apos;s {cleanDist} market yard commodity prices (Min, Max &amp; Modal rates per 20 kg Mann &amp; Quintal),
              price trends, and PMFBY crop weather advisory.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="#live-weather-advisory"
              className="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200 text-xs font-bold transition"
            >
              Check PMFBY Weather Advisory ↓
            </a>
            <Link
              href={`/eligibility-calculator?state=${encodeURIComponent(state)}`}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
            >
              Check Eligible {state} Schemes →
            </Link>
            <Link
              href={`/schemes/${stateSlug}`}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold transition"
            >
              {state} Schemes
            </Link>
            <a
              href={buildWhatsAppShareUrl(
                `📊 Today's *${snapshot.apmcName}* (${cleanDist}, ${state}) Crop Bhav & Weather Advisory on Setu AI:\n${SITE_URL}/mandi/${apmcSlug}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 text-xs font-bold transition"
            >
              Share Bhav on WhatsApp
            </a>
          </div>
        </div>

        {/* SSR Crawlable Crop Prices Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-4 font-bold">Commodity (પાક / फसल)</th>
                <th className="py-3 px-4 font-bold text-right">Min (₹/20kg)</th>
                <th className="py-3 px-4 font-bold text-right">Max (₹/20kg)</th>
                <th className="py-3 px-4 font-bold text-right">Modal (₹/20kg)</th>
                <th className="py-3 px-4 font-bold text-right">Quintal (₹/100kg)</th>
                <th className="py-3 px-4 font-bold text-right">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {snapshot.commodities.map((crop) => (
                <tr key={crop.crop_en} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{crop.crop_en}</div>
                    {crop.crop_gu && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{crop.crop_gu}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700 dark:text-slate-300">
                    ₹{crop.min_price_20kg.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700 dark:text-slate-300">
                    ₹{crop.max_price_20kg.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                    ₹{crop.modal_price_20kg.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-slate-800 dark:text-slate-200">
                    ₹{crop.price_per_quintal.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-bold">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] ${
                        crop.trend === 'up'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : crop.trend === 'down'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {crop.trend === 'up' ? '▲' : crop.trend === 'down' ? '▼' : '•'} {crop.change}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Interactive Mandi & Weather Workspace */}
      <ToolWorkspaceWrapper tool="mandi" initialState={state} initialDistrict={districtName} />

      {siblingDistricts.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Nearby APMC Market Yards in {state}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {siblingDistricts.map((d) => (
              <Link
                key={d}
                href={`/mandi/${getApmcSlug(d)}`}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 transition"
              >
                {d} APMC Bhav
              </Link>
            ))}
          </div>
        </section>
      )}
    </SeoPageShell>
  );
}
