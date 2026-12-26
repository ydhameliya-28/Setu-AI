import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeoPageShell } from '../../components/SeoPageShell';
import { ToolWorkspaceWrapper } from '../../components/ToolWorkspaceWrapper';
import { SITE_URL } from '../../lib/schemeLinks';

export const metadata: Metadata = {
  title: 'AI Crop & Soil Doctor — Instant Leaf Disease & Soil Health Scanner',
  description:
    'Upload a photo of your crop leaf or farm soil to diagnose pests, fungal diseases, nutrient deficiencies, organic/chemical remedies, and eligible PMFBY / soil subsidies.',
  keywords: [
    'AI crop disease detector',
    'crop and soil doctor India',
    'leaf pest diagnosis India',
    'soil health photo analysis',
    'PMFBY crop damage support',
    'પાક રોગ નિદાન AI',
    'फसल रोग पहचान ऐप',
  ],
  alternates: {
    canonical: '/crop-soil-doctor',
  },
  openGraph: {
    title: 'AI Crop & Soil Doctor | Setu AI',
    description:
      'Instant AI diagnosis for crop diseases and soil health with actionable remedies and govt scheme links.',
    url: `${SITE_URL}/crop-soil-doctor`,
    type: 'website',
  },
};

const BREADCRUMB_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Crop & Soil Doctor', item: `${SITE_URL}/crop-soil-doctor` },
  ],
};

export default function CropSoilDoctorPage() {
  return (
    <SeoPageShell
      activeNav="crop-doctor"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Crop & Soil Doctor' },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AI Crop &amp; Soil Doctor
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
            Snap or upload a photo of affected crop leaves or farm soil for instant AI diagnosis,
            treatment recommendations, and matching government crop insurance or soil health schemes.
          </p>
        </div>
        <Link
          href="/schemes/pmfby"
          className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold shrink-0 text-center"
        >
          PMFBY Crop Insurance →
        </Link>
      </section>

      <ToolWorkspaceWrapper tool="crop_doctor" />
    </SeoPageShell>
  );
}
