import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../components/SeoPageShell';
import { getAllCatalogSchemes, CatalogScheme } from '../../../lib/schemeCatalog';
import { getStatePortalInfo } from '../../../lib/regionalLocation';
import {
  buildWhatsAppShareUrl,
  getDirectApplicationFormLink,
  sanitizeExternalUrl,
  SITE_URL,
} from '../../../lib/schemeLinks';
import {
  buildSchemeRichContent,
  categorizeScheme,
  findSchemeBySlugOrId,
  findStateBySlug,
  getAllStateSlugs,
  getSchemePath,
  getSchemeSlugSegment,
  getMultilingualSchemeMeta,
  SCHEME_ALIAS_TO_ID,
  toSlug,
} from '../../../lib/seoSlugs';

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  const stateParams = getAllStateSlugs().map((entry) => ({
    slug: entry.slug,
  }));
  const schemeParams = getAllCatalogSchemes().map((scheme) => ({
    slug: getSchemeSlugSegment(scheme),
  }));
  const aliasParams = Object.keys(SCHEME_ALIAS_TO_ID).map((slug) => ({ slug }));
  const seen = new Set<string>();
  return [...stateParams, ...schemeParams, ...aliasParams].filter((item) => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const stateName = findStateBySlug(params.slug);
  if (stateName) {
    const portal = getStatePortalInfo(stateName);
    const isAllIndia = stateName === 'All India';
    const stateSlug = toSlug(stateName);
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
        'આઈ ખેડૂત પોર્ટલ',
        'किसान सरकारी योजना',
      ],
      alternates: {
        canonical: `/schemes/${stateSlug}`,
      },
      openGraph: {
        title: `${title} | Setu AI`,
        description,
        url: `${SITE_URL}/schemes/${stateSlug}`,
        type: 'website',
      },
    };
  }

  const allSchemes = getAllCatalogSchemes();
  const scheme = findSchemeBySlugOrId(allSchemes, params.slug);
  if (!scheme) {
    return { title: 'Scheme Not Found' };
  }

  const state = (scheme.eligibility_rules?.state || 'All India').trim() || 'All India';
  const canonicalPath = getSchemePath(scheme);
  const { keywords } = getMultilingualSchemeMeta(scheme);
  const title = `${scheme.scheme_name} (${state}) - Eligibility, Documents & Online Apply`;
  const description = `${scheme.benefit || scheme.description} | ખેડૂત યોજના, સબસિડી & किसान योजना (${state}). View documents (7/12, 8-A, Aadhaar), steps & FAQ on Setu AI.`.slice(0, 160);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      type: 'article',
    },
  };
}

function renderStatePage(stateName: string, allSchemes: CatalogScheme[]) {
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
      { '@type': 'ListItem', position: 2, name: 'Schemes', item: `${SITE_URL}/schemes` },
      { '@type': 'ListItem', position: 3, name: stateName, item: `${SITE_URL}/schemes/${stateSlug}` },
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
        { label: 'Schemes', href: '/schemes' },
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
              href={`/eligibility-calculator?state=${encodeURIComponent(stateName === 'All India' ? 'Gujarat' : stateName)}`}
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
                    View Eligibility, Docs &amp; Apply →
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

export default function SchemeOrStatePage({ params }: { params: { slug: string } }) {
  const allSchemes = getAllCatalogSchemes();
  const stateName = findStateBySlug(params.slug);
  if (stateName) {
    return renderStatePage(stateName, allSchemes);
  }

  const scheme = findSchemeBySlugOrId(allSchemes, params.slug);
  if (!scheme) {
    notFound();
  }

  const rules = scheme.eligibility_rules || {};
  const state = (rules.state || 'All India').trim() || 'All India';
  const stateSlug = toSlug(state);
  const portal = getStatePortalInfo(state === 'All India' ? 'Gujarat' : state);
  const canonicalPath = getSchemePath(scheme);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const { category, gujaratiSummary, hindiSummary } = getMultilingualSchemeMeta(scheme);
  const { documents, steps } = buildSchemeRichContent(
    scheme,
    portal.name,
    portal.domain,
    state === 'All India' ? '7/12 & 8-A / Khatauni / Jamabandi / RoR' : portal.docHint
  );

  const safeApplyUrl = sanitizeExternalUrl(
    getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, state)
  );
  const whatsappUrl = buildWhatsAppShareUrl(
    `🌾 Check *${scheme.scheme_name}* (${state}) benefits, documents & eligibility free on Setu AI:\n${canonicalUrl}`
  );

  const relatedSchemes = allSchemes
    .filter((s) => s.id !== scheme.id)
    .sort((a, b) => {
      const aSameState = (a.eligibility_rules?.state || 'All India') === state ? 1 : 0;
      const bSameState = (b.eligibility_rules?.state || 'All India') === state ? 1 : 0;
      return bSameState - aSameState;
    })
    .slice(0, 6);

  const governmentServiceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: scheme.scheme_name,
    description: scheme.description,
    serviceType: category.label,
    areaServed: state,
    inLanguage: ['en', 'gu', 'hi'],
    provider: {
      '@type': 'GovernmentOrganization',
      name: scheme.department,
    },
    url: canonicalUrl,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Schemes', item: `${SITE_URL}/schemes` },
      { '@type': 'ListItem', position: 3, name: state, item: `${SITE_URL}/schemes/${stateSlug}` },
      { '@type': 'ListItem', position: 4, name: scheme.scheme_name, item: canonicalUrl },
    ],
  };

  const faqItems = [
    {
      q: `What subsidy percentage or financial benefit does ${scheme.scheme_name} provide?`,
      a: scheme.benefit || scheme.description,
    },
    {
      q: `Who is eligible for ${scheme.scheme_name} (${state})?`,
      a: `Applicable in ${state} for ${rules.occupation || 'Farmers'} (Category: ${rules.category || 'Any'}, Gender: ${rules.gender || 'Any'}). ${
        typeof rules.land_size_max === 'number' ? `Maximum landholding: ${rules.land_size_max} Hectares. ` : ''
      }${typeof rules.income_max === 'number' ? `Maximum annual income: ₹${rules.income_max.toLocaleString('en-IN')}.` : ''}`.trim(),
    },
    {
      q: `Which documents (7/12, 8-A, Aadhaar) are required to apply for ${scheme.scheme_name}?`,
      a: documents.join('; '),
    },
    {
      q: `How can farmers apply online for ${scheme.scheme_name} (${state})?`,
      a: `Verify your eligibility free on Setu AI (/eligibility-calculator), gather your land extract (7/12, 8-A / RoR), Aadhaar Card, and bank passbook, and submit your form on the official portal (${portal.domain}) or nearest Jan Seva Kendra (CSC).`,
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const ruleRows = [
    { label: 'Applicable State', value: state },
    { label: 'Farmer Category', value: rules.category || 'Any' },
    { label: 'Occupation', value: rules.occupation || 'Farmer' },
    { label: 'Gender', value: rules.gender || 'Any' },
    {
      label: 'Max Landholding',
      value: typeof rules.land_size_max === 'number' ? `Up to ${rules.land_size_max} Hectares` : 'No upper limit specified',
    },
    {
      label: 'Max Annual Income',
      value: typeof rules.income_max === 'number' ? `Up to ₹${rules.income_max.toLocaleString('en-IN')}` : 'No income cap specified',
    },
  ];

  return (
    <SeoPageShell
      activeNav="schemes"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Schemes', href: '/schemes' },
        { label: state, href: `/schemes/${stateSlug}` },
        { label: scheme.scheme_name },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(governmentServiceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-7">
        {/* 1. Scheme Overview */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Link
              href={`/schemes/${stateSlug}`}
              className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:underline"
            >
              📍 {state}
            </Link>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              🏛️ {scheme.department}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
              {category.label}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
            {scheme.scheme_name}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {scheme.description}
          </p>
        </header>

        {/* 2. Subsidy Percentage / Benefits */}
        <section className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            💰 Subsidy Percentage &amp; Financial Benefits
          </h2>
          <p className="text-sm font-medium text-emerald-950 dark:text-emerald-100 leading-relaxed">
            {scheme.benefit}
          </p>
        </section>

        {/* Regional Multilingual SEO Summary (Gujarati & Hindi) */}
        <section className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 p-4 space-y-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300">
            🌐 ગુજરાતી અને હિન્દી માહિતી (Gujarati &amp; Hindi Scheme Summary)
          </h2>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>ગુજરાતી (ખેડૂત યોજના માહિતી):</strong> {gujaratiSummary}
          </p>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>हिन्दी (किसान योजना जानकारी):</strong> {hindiSummary}
          </p>
        </section>

        {/* 3. Eligibility Criteria */}
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            📋 Eligibility Criteria (પાત્રતાના નિયમો)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ruleRows.map((row) => (
              <div
                key={row.label}
                className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3"
              >
                <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {row.label}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {row.value}
                </div>
              </div>
            ))}
          </div>
          {(scheme.raw_eligibility_text || rules.other_conditions) && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              {scheme.raw_eligibility_text || rules.other_conditions}
            </p>
          )}
        </section>

        {/* 4. Required Documents */}
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            📄 Required Documents (જરૂરી દસ્તાવેજો — 7/12, 8-A, Aadhaar)
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {documents.map((doc) => (
              <li
                key={doc}
                className="flex items-start space-x-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3"
              >
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. Step-by-Step Application Guide */}
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            🪜 Step-by-Step Online Application Guide (અરજી કરવાની રીત)
          </h2>
          <ol className="space-y-2.5">
            {steps.map((step) => (
              <li
                key={step.title}
                className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 p-3.5"
              >
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {step.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Official Portal Link & Action Buttons */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <Link
            href={`/eligibility-calculator?state=${encodeURIComponent(state === 'All India' ? 'Gujarat' : state)}`}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm text-center transition"
          >
            Check My Eligibility Free →
          </Link>
          <a
            href={safeApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm text-center transition"
          >
            Official Govt Portal ↗
          </a>
          <Link
            href="/kvk-csc-locator"
            className="px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm text-center transition"
          >
            Find Nearest CSC / KVK →
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-sm text-center transition"
          >
            Share on WhatsApp 📲
          </a>
        </div>
      </article>

      {/* 7. FAQ Section matching FAQPage JSON-LD */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions — {scheme.scheme_name}
        </h2>
        <div className="space-y-3">
          {faqItems.map((item) => (
            <div key={item.q} className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-3 last:pb-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Schemes Internal Linking */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Related {state} &amp; Farmer Welfare Schemes
          </h2>
          <Link href={`/schemes/${stateSlug}`} className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
            View all {state} schemes →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {relatedSchemes.map((rel) => (
            <Link
              key={rel.id}
              href={getSchemePath(rel)}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition block"
            >
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                {rel.eligibility_rules?.state || 'All India'}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                {rel.scheme_name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {rel.benefit || rel.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </SeoPageShell>
  );
}
