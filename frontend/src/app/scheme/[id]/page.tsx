import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeoPageShell } from '../../../components/SeoPageShell';
import { getAllCatalogSchemes, getCatalogSchemeById } from '../../../lib/schemeCatalog';
import {
  buildWhatsAppShareUrl,
  getDirectApplicationFormLink,
  sanitizeExternalUrl,
  SITE_URL,
} from '../../../lib/schemeLinks';
import {
  extractSchemeIdFromParam,
  getMultilingualSchemeMeta,
  getSchemePath,
  getSchemeSlugSegment,
  toSlug,
} from '../../../lib/seoSlugs';

export const dynamicParams = true;

export function generateStaticParams() {
  return getAllCatalogSchemes().map((scheme) => ({
    id: getSchemeSlugSegment(scheme),
  }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const id = extractSchemeIdFromParam(params.id);
  const scheme = id ? getCatalogSchemeById(id) : null;
  if (!scheme) {
    return { title: 'Scheme Not Found' };
  }

  const state = scheme.eligibility_rules?.state || 'All India';
  const slugPath = getSchemePath(scheme);
  const { keywords, category } = getMultilingualSchemeMeta(scheme);
  const title = `${scheme.scheme_name} (${state}) - Eligibility, Benefits & Apply`;
  const description = `${scheme.benefit || scheme.description} | ખેડૂત યોજના & किसान योजना (${state}). Check eligibility & apply online on Setu AI.`.slice(0, 160);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: slugPath,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}${slugPath}`,
      type: 'article',
    },
  };
}

export default function SchemeDetailPage({ params }: { params: { id: string } }) {
  const id = extractSchemeIdFromParam(params.id);
  const scheme = id ? getCatalogSchemeById(id) : null;
  if (!scheme) {
    notFound();
  }

  const rules = scheme.eligibility_rules || {};
  const state = (rules.state || 'All India').trim() || 'All India';
  const stateSlug = toSlug(state);
  const slugPath = getSchemePath(scheme);
  const canonicalUrl = `${SITE_URL}${slugPath}`;
  const { category, gujaratiSummary, hindiSummary } = getMultilingualSchemeMeta(scheme);

  const safeApplyUrl = sanitizeExternalUrl(
    getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, state)
  );
  const whatsappUrl = buildWhatsAppShareUrl(
    `🌾 Check *${scheme.scheme_name}* (${state}) benefits & eligibility for free on Setu AI:\n${canonicalUrl}`
  );

  const allSchemes = getAllCatalogSchemes();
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
      { '@type': 'ListItem', position: 2, name: 'All Schemes', item: `${SITE_URL}/schemes` },
      { '@type': 'ListItem', position: 3, name: state, item: `${SITE_URL}/schemes/${stateSlug}` },
      { '@type': 'ListItem', position: 4, name: scheme.scheme_name, item: canonicalUrl },
    ],
  };

  const faqItems = [
    {
      q: `What benefit or subsidy does ${scheme.scheme_name} provide?`,
      a: scheme.benefit || scheme.description,
    },
    {
      q: `Who is eligible for ${scheme.scheme_name} (${state})?`,
      a: `Applicable in ${state} for ${rules.occupation || 'Farmers'} (Category: ${rules.category || 'Any'}, Gender: ${rules.gender || 'Any'}). ${
        typeof rules.land_size_max === 'number' ? `Maximum landholding: ${rules.land_size_max} Hectares. ` : ''
      }${typeof rules.income_max === 'number' ? `Maximum annual income: ₹${rules.income_max.toLocaleString('en-IN')}.` : ''}`.trim(),
    },
    {
      q: `How can I apply online and check my eligibility for ${scheme.scheme_name}?`,
      a: `You can check your instant eligibility on Setu AI (/eligibility) without signing up, prepare your 7/12 land record, Aadhaar Card, and Bank Passbook, and apply on the official ${scheme.department} portal.`,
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
        { label: 'All 929+ Schemes', href: '/schemes' },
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

      <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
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
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              #{scheme.id}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
            {scheme.scheme_name}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {scheme.description}
          </p>
        </div>

        <section className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            💰 Subsidy &amp; Financial Benefits
          </h2>
          <p className="text-sm font-medium text-emerald-950 dark:text-emerald-100 leading-relaxed">
            {scheme.benefit}
          </p>
        </section>

        {/* Regional Multilingual SEO Summary (Gujarati & Hindi) */}
        <section className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 p-4 space-y-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300">
            🌐 પ્રાદેશિક માહિતી / क्षेत्रीय सारांश (Gujarati &amp; Hindi)
          </h2>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>ગુજરાતી:</strong> {gujaratiSummary}
          </p>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>हिन्दी:</strong> {hindiSummary}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            📋 Eligibility Criteria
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

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <Link
            href="/eligibility"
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

      {/* Visible FAQ section matching FAQPage JSON-LD */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions about {scheme.scheme_name}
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
