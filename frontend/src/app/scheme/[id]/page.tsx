import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllCatalogSchemes, getCatalogSchemeById } from '../../../lib/schemeCatalog';
import {
  buildWhatsAppShareUrl,
  getDirectApplicationFormLink,
  sanitizeExternalUrl,
  SITE_URL,
} from '../../../lib/schemeLinks';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCatalogSchemes().map((scheme) => ({
    id: String(scheme.id),
  }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const id = parseInt(params.id, 10);
  const scheme = Number.isFinite(id) ? getCatalogSchemeById(id) : null;
  if (!scheme) {
    return { title: 'Scheme Not Found' };
  }

  const state = scheme.eligibility_rules?.state || 'All India';
  const title = `${scheme.scheme_name} (${state}) - Eligibility & Benefits`;
  const description = `${scheme.benefit || scheme.description}`.slice(0, 155);

  return {
    title,
    description,
    alternates: {
      canonical: `/scheme/${scheme.id}`,
    },
    openGraph: {
      title: `${title} | Setu AI`,
      description,
      url: `${SITE_URL}/scheme/${scheme.id}`,
      type: 'article',
    },
  };
}

export default function SchemeDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const scheme = Number.isFinite(id) ? getCatalogSchemeById(id) : null;
  if (!scheme) {
    notFound();
  }

  const rules = scheme.eligibility_rules || {};
  const state = rules.state || 'All India';
  const safeApplyUrl = sanitizeExternalUrl(
    getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, state)
  );
  const whatsappUrl = buildWhatsAppShareUrl(
    `🌾 Check *${scheme.scheme_name}* (${state}) benefits & eligibility for free on Setu AI:\n${SITE_URL}/scheme/${scheme.id}`
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: scheme.scheme_name,
    description: scheme.description,
    serviceType: 'Agricultural Subsidy & Farmer Welfare Scheme',
    areaServed: state,
    provider: {
      '@type': 'GovernmentOrganization',
      name: scheme.department,
    },
    url: `${SITE_URL}/scheme/${scheme.id}`,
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center space-x-1"
          >
            <span>← Back to Setu AI</span>
          </Link>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Scheme #{scheme.id}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                📍 {state}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                🏛️ {scheme.department}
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
              💰 Subsidy & Financial Benefits
            </h2>
            <p className="text-sm font-medium text-emerald-950 dark:text-emerald-100 leading-relaxed">
              {scheme.benefit}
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
              href="/"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm text-center transition"
            >
              Check My Eligibility on Setu AI →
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
      </main>
    </div>
  );
}
