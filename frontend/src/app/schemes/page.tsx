import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { SchemeDirectoryClient } from '../../components/SchemeDirectoryClient';
import { getAllCatalogSchemes, CatalogScheme } from '../../lib/schemeCatalog';
import { SITE_URL } from '../../lib/schemeLinks';
import {
  categorizeScheme,
  getAllStateSlugs,
  getSchemePath,
  SCHEME_CATEGORIES,
  SchemeCategoryKey,
  toSlug,
} from '../../lib/seoSlugs';

export const metadata: Metadata = {
  title: 'All 990+ Government Farmer Schemes Directory (48+ Central & 940+ State)',
  description:
    'Complete searchable directory of 990+ Schemes — 48+ Central Ministry Schemes & 940+ State-specific Schemes (including i-Khedut, MahaDBT, RajKisan, PM-KISAN, PMFBY).',
  keywords: [
    'all government farmer schemes India',
    '990+ agricultural subsidies list',
    'kisan subsidy yojana',
    'i-khedut portal',
    'farmer schemes India',
    'state wise farmer scheme directory',
    'ખેડૂત સરકારી યોજનાઓની યાદી',
    'सभी किसान सरकारी योजनाओं की सूची',
  ],
  alternates: {
    canonical: '/schemes',
  },
  openGraph: {
    title: 'All 990+ Government Farmer Schemes Directory | Setu AI',
    description:
      'Browse 48+ Central Ministry Schemes & 940+ State-specific Schemes (including i-Khedut, MahaDBT, RajKisan) organized by state and category.',
    url: `${SITE_URL}/schemes`,
    type: 'website',
  },
};

export default function SchemesDirectoryPage() {
  const schemes = getAllCatalogSchemes();

  // Group schemes by State
  const byState = new Map<string, CatalogScheme[]>();
  const byCategory = new Map<SchemeCategoryKey, CatalogScheme[]>();

  for (const scheme of schemes) {
    const stateName = (scheme.eligibility_rules?.state || 'All India').trim() || 'All India';
    const stateBucket = byState.get(stateName) || [];
    stateBucket.push(scheme);
    byState.set(stateName, stateBucket);

    const cat = categorizeScheme(scheme);
    const catBucket = byCategory.get(cat.key) || [];
    catBucket.push(scheme);
    byCategory.set(cat.key, catBucket);
  }

  const orderedStates = Array.from(byState.keys()).sort((a, b) => {
    if (a === 'All India') return -1;
    if (b === 'All India') return 1;
    return (byState.get(b)?.length || 0) - (byState.get(a)?.length || 0);
  });

  const allStateSlugs = getAllStateSlugs();

  const searchItems = schemes.map((s) => ({
    id: s.id,
    scheme_name: s.scheme_name,
    state: (s.eligibility_rules?.state || 'All India').trim() || 'All India',
    department: s.department,
    benefit: s.benefit || s.description,
    categoryLabel: categorizeScheme(s).label,
    href: getSchemePath(s),
  }));

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Setu AI 990+ Government Farmer Schemes Directory',
    description:
      '48+ Central Ministry Schemes & 940+ State-specific Schemes (including i-Khedut, MahaDBT, RajKisan) organized by state and category.',
    url: `${SITE_URL}/schemes`,
    numberOfItems: schemes.length,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'All 990+ Schemes', item: `${SITE_URL}/schemes` },
    ],
  };

  return (
    <SeoPageShell
      activeNav="schemes"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'All 990+ Schemes' },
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

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
              990+ Schemes (48+ Central &amp; 940+ State) • ખેડૂત યોજનાઓ • किसान योजनाएं
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Complete Directory of Indian Agricultural &amp; Farmer Schemes (990+ Schemes)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Browse <strong>48+ Central Ministry Schemes &amp; 940+ State-specific Schemes (including i-Khedut, MahaDBT, RajKisan)</strong> indexed on Setu AI by State or Category,
              or run an instant eligibility match for your farm profile.
            </p>
          </div>
          <Link
            href="/eligibility-calculator"
            className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-sm transition shrink-0 text-center"
          >
            Check Which Schemes You Qualify For →
          </Link>
        </div>
      </section>

      {/* Instant Client Filter */}
      <SchemeDirectoryClient items={searchItems} />

      {/* Browse by State Landing Pages */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Browse Schemes by State &amp; UT
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {allStateSlugs.map((st) => {
            const count = byState.get(st.name)?.length || 0;
            return (
              <Link
                key={st.slug}
                href={`/schemes/${st.slug}`}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition flex flex-col justify-between"
              >
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {st.name}
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
                  {count > 0 ? `${count} state schemes` : 'Central schemes'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Browse by Category Anchor Strip */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Scheme Categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(SCHEME_CATEGORIES) as SchemeCategoryKey[]).map((catKey) => {
            const meta = SCHEME_CATEGORIES[catKey];
            const count = byCategory.get(catKey)?.length || 0;
            return (
              <a
                key={catKey}
                href={`#state-directory`}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {meta.label}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {count}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{meta.regionalLabel}</p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Full Crawlable HTML Directory of Verified Schemes Grouped by State */}
      <section id="state-directory" className="space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          990+ Schemes Indexed by State ({schemes.length} Full Rulebooks)
        </h2>
        {orderedStates.map((stateName) => {
          const list = byState.get(stateName) || [];
          const stateSlug = toSlug(stateName);
          return (
            <div
              key={stateName}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {stateName} Agricultural Schemes ({list.length})
                </h3>
                <Link
                  href={`/schemes/${stateSlug}`}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Open {stateName} Portal Guide →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {list.map((scheme) => (
                  <Link
                    key={scheme.id}
                    href={getSchemePath(scheme)}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 border border-slate-200/80 dark:border-slate-700/80 transition block"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                      {scheme.scheme_name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {scheme.benefit || scheme.description}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </SeoPageShell>
  );
}
