import React from 'react';
import Link from 'next/link';
import { Sprout, PhoneCall, Share2 } from 'lucide-react';
import { buildWhatsAppShareUrl } from '../lib/schemeLinks';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SeoPageShellProps {
  activeNav?: 'eligibility' | 'schemes' | 'mandi' | 'crop-doctor' | 'locator';
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}

const TOP_NAV_ITEMS: Array<{
  id: 'eligibility' | 'schemes' | 'mandi' | 'crop-doctor' | 'locator';
  label: string;
  href: string;
}> = [
  { id: 'eligibility', label: 'Eligibility Calculator', href: '/eligibility-calculator' },
  { id: 'schemes', label: 'All 990+ Schemes', href: '/schemes' },
  { id: 'mandi', label: 'Mandi & Weather', href: '/mandi' },
  { id: 'crop-doctor', label: 'Crop & Soil Doctor', href: '/crop-soil-doctor' },
  { id: 'locator', label: 'KVK & CSC Locator', href: '/kvk-csc-locator' },
];

export function SeoPageShell({ activeNav, breadcrumbs, children }: SeoPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf9] dark:bg-[#090d16] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center space-x-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-700 dark:bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-none">
                  Setu AI
                </span>
                <span className="hidden sm:inline text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  સેતુ • सेतु
                </span>
              </div>
              <span className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                990+ Govt Farmer Schemes & Agritech
              </span>
            </div>
          </Link>

          <nav aria-label="Primary tool navigation" className="hidden lg:flex items-center space-x-1 text-xs font-semibold">
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg transition ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center space-x-2 shrink-0">
            <Link
              href="/eligibility-calculator"
              className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition whitespace-nowrap"
            >
              Check Eligibility →
            </Link>
          </div>
        </div>

        {/* Mobile quick links */}
        <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800/80 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`px-2.5 py-1 rounded-md whitespace-nowrap transition ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-emerald-700 dark:hover:text-emerald-400 font-medium transition">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {children}
      </main>

      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-8 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-bold text-slate-700 dark:text-slate-200">Explore Tools:</span>
              <Link href="/eligibility-calculator" className="hover:text-emerald-700 dark:hover:text-emerald-400">Eligibility Calculator</Link>
              <Link href="/schemes" className="hover:text-emerald-700 dark:hover:text-emerald-400">All 990+ Schemes</Link>
              <Link href="/mandi" className="hover:text-emerald-700 dark:hover:text-emerald-400">APMC Mandi Rates</Link>
              <Link href="/crop-soil-doctor" className="hover:text-emerald-700 dark:hover:text-emerald-400">Crop &amp; Soil Doctor</Link>
              <Link href="/kvk-csc-locator" className="hover:text-emerald-700 dark:hover:text-emerald-400">KVK &amp; CSC Locator</Link>
            </div>
            <div className="flex items-center gap-2.5">
              <a
                href={buildWhatsAppShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold flex items-center space-x-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share on WhatsApp</span>
              </a>
              <a
                href="tel:1551"
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 flex items-center space-x-1.5 font-medium"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Kisan Helpline: 1800-180-1551</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">Popular Schemes &amp; APMC Mandis:</span>
            <Link href="/schemes/pm-kisan" className="hover:text-emerald-700 dark:hover:text-emerald-400">PM-KISAN</Link>
            <Link href="/schemes/pmfby" className="hover:text-emerald-700 dark:hover:text-emerald-400">PMFBY</Link>
            <Link href="/schemes/gujarat-ikhedut-yojana" className="hover:text-emerald-700 dark:hover:text-emerald-400">Gujarat i-Khedut</Link>
            <Link href="/schemes/mahadbt" className="hover:text-emerald-700 dark:hover:text-emerald-400">Maharashtra MahaDBT</Link>
            <Link href="/schemes/kisan-credit-card" className="hover:text-emerald-700 dark:hover:text-emerald-400">Kisan Credit Card</Link>
            <Link href="/schemes/gujarat" className="hover:text-emerald-700 dark:hover:text-emerald-400">Gujarat Schemes</Link>
            <Link href="/mandi/rajkot-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400">Rajkot APMC Bhav</Link>
            <Link href="/mandi/unjha-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400">Unjha APMC Bhav</Link>
            <Link href="/mandi/gondal-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400">Gondal APMC Bhav</Link>
            <Link href="/mandi/surat-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400">Surat APMC Bhav</Link>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            © 2026 Setu AI (સેતુ • सेतु). Free public agricultural scheme discovery platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
