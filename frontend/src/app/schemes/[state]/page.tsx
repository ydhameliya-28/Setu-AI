import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../components/SeoPageShell';
import { getAllCatalogSchemes } from '../../../lib/schemeCatalog';
import { getStatePortalInfo } from '../../../lib/regionalLocation';
import { SITE_URL, sanitizeExternalUrl } from '../../../lib/schemeLinks';
import {
  categorizeScheme,
  findStateBySlug,
  getAllStateSlugs,
  getSchemePath,
  toSlug,
} from '../../../lib/seoSlugs';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllStateSlugs().map((entry) => ({
    state: entry.slug,
  }));
}

export function generateMetadata({ params }: { params: { state: string } }): Metadata {
  const stateName = findStateBySlug(params.state);
  if (!stateName) {
    return { title: 'State Schemes Not Found' };
  }
  const portal = getStatePortalInfo(stateName);
  const isAllIndia = stateName === 'All India';
  const title = isAllIndia
    ? 'All India Central Government Farmer Schemes (PM-KISAN, PMFBY, KCC, PM-KUSUM)'
    : `${stateName} Farmer Subsidy Schemes (${portal.shortLabel}) - Eligibility & Online Apply`;
  const description = isAllIndia
    ? 'Complete list of Pan-India Central Government agricultural subsidies, crop insurance, solar pump grants, and KCC schemes for Indian farmers.'
    : `Discover ${stateName} state and Central farmer subsidy schemes, ${portal.name} portal links, required land documents (${portal.docHint}), and instant eligibility check.`;

  return {
    title,
    description,
    keywords: [
      `${stateName} farmer schemes`,
      `${stateName} agriculture subsidy`,
      portal.shortLabel,
      `${stateName} kisan yojana`,
      'ખેડૂત યોજના',
      'किसान सरकारी योजना',
    ],
    alternates: {
      canonical: `/schemes/${toSlug(stateName)}`,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}/schemes/${toSlug(stateName)}`,
      type: 'website',
    },
  };
}

export default function StateSchemesPage({ params }: { params: { state: string } }) {
  const stateName = findStateBySlug(params.state);
  if (!stateName) {
    notFound();
  }

  const allSchemes = getAllCatalogSchemes();
  const stateSpecific = allSchemes.filter(
    (s) => (s.eligibility_rules?.state || 'All India').toLowerCase() === stateName.toLowerCase()
  );
  const centralSchemes =
    stateName === 'All India'
      ? []
      : allSchemes.filter(
          (s) => (s.eligibility_rules?.state || 'All India').toLowerCase() === 'all india'
        );

  const portal = getStatePortalInfo(stateName);
  const stateSlug = toSlug(stateName);

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${stateName} Farmer Subsidy Schemes`,
    description: `Eligible Central and ${stateName} agricultural welfare schemes on Setu AI.`,
    url: `${SITE_URL}/schemes/${stateSlug}`,
    numberOfItems: stateSpecific.length + centralSchemes.length,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'All Schemes', item: `${SITE_URL}/schemes` },
      { '@type': 'ListItem', position: 3, name: `${stateName} Schemes`, item: `${SITE_URL}/schemes/${stateSlug}` },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `How do farmers in ${stateName} apply for agriculture subsidies online?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Farmers in ${stateName} can apply through ${portal.name} (${portal.domain}) for state schemes and national portals like PM-KISAN and PMFBY, or check eligibility first on Setu AI.`,
        },
      },
      {
        '@type': 'Question',
        name: `Which land documents are needed for farmer schemes in ${stateName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Most schemes in ${stateName} require ${portal.docHint}, Aadhaar Card, Aadhaar-seeded bank passbook, and caste certificate (if applicable).`,
        },
      },
    ],
  };

  return (
    <SeoPageShell
      activeNav="schemes"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'All 929+ Schemes', href: '/schemes' },
        { label: stateName },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
              {stateName} • {portal.shortLabel}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stateName === 'All India'
                ? 'Central Government Farmer Schemes (All India)'
                : `${stateName} Farmer Subsidy & Welfare Schemes`}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {portal.description} Required primary land document: <strong>{portal.docHint}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link
              href="/eligibility"
              className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold text-center transition"
            >
              Check Eligibility for {stateName} →
            </Link>
            <a
              href={sanitizeExternalUrl(portal.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold text-center transition"
            >
              Open {portal.shortLabel} Official Portal ↗
            </a>
            {stateName !== 'All India' && (
              <Link
                href={`/mandi/${stateSlug}`}
                className="px-5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs font-bold text-center transition"
              >
                View {stateName} APMC Mandi Rates →
              </Link>
            )}
          </div>
        </div>
      </section>

      {stateSpecific.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {stateName} Specific Schemes ({stateSpecific.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {stateSpecific.map((scheme) => {
              const cat = categorizeScheme(scheme);
              return (
                <Link
                  key={scheme.id}
                  href={getSchemePath(scheme)}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <span>{cat.label}</span>
                      <span>#{scheme.id}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                      {scheme.scheme_name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {scheme.benefit || scheme.description}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    View Rules & Apply →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {centralSchemes.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Central Government Schemes Available in {stateName} ({centralSchemes.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {centralSchemes.slice(0, 30).map((scheme) => (
              <Link
                key={scheme.id}
                href={getSchemePath(scheme)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                    All India Central Scheme
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {scheme.scheme_name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                    {scheme.benefit || scheme.description}
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  View Eligibility →
                </span>
              </Link>
            ))}
          </div>
          {centralSchemes.length > 30 && (
            <div>
              <Link
                href="/schemes/all-india"
                className="inline-block text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                View all {centralSchemes.length} Central Government schemes →
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Visible FAQ matching FAQPage JSON-LD */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions — {stateName} Schemes
        </h2>
        <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              How do farmers in {stateName} apply for agriculture subsidies online?
            </h3>
            <p className="mt-1">
              Farmers in {stateName} can apply through {portal.name} ({portal.domain}) for state schemes and national portals like PM-KISAN and PMFBY, or check eligibility first on Setu AI.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              Which land documents are needed for farmer schemes in {stateName}?
            </h3>
            <p className="mt-1">
              Most schemes in {stateName} require {portal.docHint}, Aadhaar Card, Aadhaar-seeded bank passbook, and caste certificate (if applicable).
            </p>
          </div>
        </div>
      </section>
    </SeoPageShell>
  );
}
