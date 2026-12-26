'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { EligibilityResponse, SchemeInfo, UserProfile, AlertSubscribeResponse } from '../lib/types';
import { getText, speakWithBrowserTts } from '../lib/translations';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { getSchemePath } from '../lib/seoSlugs';
import {
  IKHEDUT_PORTAL_URL,
  SITE_URL,
  buildWhatsAppShareUrl,
  getDirectApplicationFormLink,
  getSchemePortalBadge,
  isGujaratIkhedutScheme,
  sanitizeExternalUrl,
} from '../lib/schemeLinks';
import { subscribeSchemeAlert, getStoredAuth } from '../lib/api';
import {
  calculateKccSavings,
  estimateEligibleBenefits,
  formatInr,
  formatInrRange,
  getSuggestedLoanAmount,
} from '../lib/benefitEstimator';
import { BenefitEstimatorCard } from './BenefitEstimatorCard';
import { 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  Volume2, 
  Bell, 
  Calendar, 
  Download,
  Building2,
  MessageCircle,
  Search,
  X,
  BookmarkCheck,
} from 'lucide-react';

interface ResultsViewProps {
  results: EligibilityResponse;
  currentLang: string;
  userProfile?: UserProfile;
  selectedState?: string;
  onReset?: () => void;
  isAuthenticated?: boolean;
  onRequireAuth?: (promptMessage: string) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  results,
  currentLang,
  userProfile,
  selectedState,
  onReset,
  isAuthenticated = true,
  onRequireAuth,
}) => {
  const PAGE_SIZE = 20;
  const targetStateName = userProfile?.state || selectedState || 'Gujarat';
  const [activeFilter, setActiveFilter] = useState<'all' | 'central' | 'state' | 'ineligible'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [alertModalScheme, setAlertModalScheme] = useState<SchemeInfo | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [alertResult, setAlertResult] = useState<AlertSubscribeResponse | null>(null);
  const [kccLoanAmount, setKccLoanAmount] = useState<number>(() =>
    getSuggestedLoanAmount(userProfile?.land_size)
  );
  const [informalRatePct, setInformalRatePct] = useState<number>(24);
  const [kccTenureMonths, setKccTenureMonths] = useState<number>(12);

  const benefitEstimate = useMemo(
    () => estimateEligibleBenefits(results.eligible_schemes || [], userProfile),
    [results.eligible_schemes, userProfile]
  );

  const kccResult = useMemo(
    () => calculateKccSavings(kccLoanAmount, informalRatePct, kccTenureMonths),
    [kccLoanAmount, informalRatePct, kccTenureMonths]
  );

  // Auto-fill phone from logged-in user if available
  useEffect(() => {
    const auth = getStoredAuth();
    if (auth.user?.phone_number) {
      setPhoneNumber((prev) => prev || auth.user?.phone_number || '');
    }
  }, []);

  const openAlertModal = (scheme: SchemeInfo) => {
    if (!isAuthenticated && onRequireAuth) {
      onRequireAuth(
        'Create a free farmer account or sign in to subscribe to WhatsApp & SMS deadline alerts for your matched schemes.'
      );
      return;
    }
    setAlertModalScheme(scheme);
    setAlertSuccess(false);
    setAlertError(null);
    setAlertResult(null);
    const auth = getStoredAuth();
    if (auth.user?.phone_number) {
      setPhoneNumber(auth.user.phone_number);
    }
  };

  // Filter schemes cleanly with search and incremental pagination
  const displayedSchemes = useMemo(() => {
    let base: SchemeInfo[];
    if (activeFilter === 'ineligible') {
      base = results.ineligible_schemes;
    } else {
      const eligible = results.eligible_schemes;
      if (activeFilter === 'central') {
        base = eligible.filter(s => (s.state || 'All India') === 'All India' || (s.state || '').toLowerCase().includes('india'));
      } else if (activeFilter === 'state') {
        base = eligible.filter(s => (s.state || '').toLowerCase() === targetStateName.toLowerCase());
      } else {
        base = eligible;
      }
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((s) =>
      s.scheme_name.toLowerCase().includes(q) ||
      (s.benefit && s.benefit.toLowerCase().includes(q)) ||
      (s.department && s.department.toLowerCase().includes(q)) ||
      (s.state && s.state.toLowerCase().includes(q))
    );
  }, [activeFilter, results.eligible_schemes, results.ineligible_schemes, searchQuery, targetStateName]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeFilter, searchQuery, results]);

  const visibleSchemes = useMemo(
    () => displayedSchemes.slice(0, visibleCount),
    [displayedSchemes, visibleCount]
  );

  const centralEligibleCount = useMemo(
    () =>
      (results.eligible_schemes || []).filter(
        (s) => (s.state || 'All India') === 'All India' || (s.state || '').toLowerCase().includes('india')
      ).length,
    [results.eligible_schemes]
  );

  const stateEligibleCount = useMemo(
    () =>
      (results.eligible_schemes || []).filter(
        (s) => (s.state || '').toLowerCase() === targetStateName.toLowerCase()
      ).length,
    [results.eligible_schemes, targetStateName]
  );

  const isGujaratRelevant = targetStateName === 'Gujarat';
  const activeStatePortal = getStatePortalInfo(targetStateName);

  // Voice narration helper using browser Web Speech API
  const speakText = (text: string) => {
    speakWithBrowserTts(text, currentLang, {
      onUnsupported: () => alert('Text-to-Speech is not supported in your browser.'),
    });
  };

  // Escape user/scheme strings before injecting into printable HTML
  const escapeHtml = (value: unknown): string =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // 1-Click Printable Application Kit generator
  const printApplicationKit = (scheme: SchemeInfo) => {
    if (!isAuthenticated && onRequireAuth) {
      onRequireAuth(getText('auth_modal_prompt_kit', currentLang));
      return;
    }
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.opener = null;
    }

    const safeFormUrl = sanitizeExternalUrl(
      getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, scheme.state)
    );
    const safeFormUrlHtml = escapeHtml(safeFormUrl);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Setu AI - ${escapeHtml(scheme.scheme_name)} Application Kit</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #1e293b; line-height: 1.6; }
          .header { border-bottom: 2px solid #16a34a; padding-bottom: 16px; margin-bottom: 24px; }
          .badge { background: #dcfce7; color: #166534; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-size: 13px; }
          .box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin-bottom: 20px; }
          h1 { color: #14532d; font-size: 24px; margin: 0 0 8px 0; }
          h2 { color: #166534; font-size: 18px; margin-top: 24px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
          ul { padding-left: 20px; }
          li { margin-bottom: 6px; }
          .btn { background: #16a34a; color: white; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin-top: 12px; }
          .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 12px; color: #64748b; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="float: right;">
            <button class="btn no-print" onclick="window.print()">Print This Kit (Ctrl+P)</button>
          </div>
          <h1>🌾 Setu AI - Official Application Kit</h1>
          <p>Government Scheme Discovery &amp; Farmer Document Checklist</p>
        </div>

        <div class="box">
          <span class="badge">OFFICIAL SCHEME PROFILE</span>
          <h2 style="border:none; margin-top:8px;">${escapeHtml(scheme.scheme_name)}</h2>
          <p><strong>Department:</strong> ${escapeHtml(scheme.department || 'Government Agricultural Department')}</p>
          <p><strong>Region / State:</strong> ${escapeHtml(scheme.state)}</p>
          <p><strong>Financial Subsidy / Benefit:</strong> <span style="color:#166534; font-weight:bold;">${escapeHtml(scheme.benefit || 'Direct government assistance')}</span></p>
          <p><strong>Direct Online Application Form:</strong> <a href="${safeFormUrlHtml}" target="_blank" rel="noopener noreferrer">${safeFormUrlHtml}</a></p>
        </div>

        ${userProfile ? `
          <div class="box">
            <h3 style="margin:0 0 8px 0; color:#0f172a;">Farmer Verified Data</h3>
            <p><strong>Farmer Name:</strong> ${escapeHtml(userProfile.farmer_name || 'Registered Applicant')}</p>
            <p><strong>Landholding:</strong> ${escapeHtml(userProfile.land_size)} Hectares (${escapeHtml((userProfile.land_size * 2.47).toFixed(2))} Acres)</p>
            <p><strong>State &amp; District:</strong> ${escapeHtml(userProfile.state)} - ${escapeHtml(userProfile.district || 'All Districts')}</p>
            <p><strong>Social Category:</strong> ${escapeHtml(userProfile.category)} | <strong>Occupation:</strong> ${escapeHtml(userProfile.occupation)}</p>
          </div>
        ` : ''}

        <div class="box">
          <h3 style="margin:0 0 8px 0; color:#14532d;">Estimated Benefit &amp; KCC Credit Summary</h3>
          <p><strong>Matched Schemes:</strong> ${escapeHtml(benefitEstimate.eligibleCount)} total (${escapeHtml(benefitEstimate.recurringCashCount)} recurring DBT, ${escapeHtml(benefitEstimate.capitalSubsidyCount)} capital/equipment)</p>
          <p><strong>Estimated Recurring Support:</strong> ${escapeHtml(benefitEstimate.annualCashMaxInr > 0 ? `${formatInrRange(benefitEstimate.annualCashMinInr, benefitEstimate.annualCashMaxInr)} / year` : `${benefitEstimate.recurringCashCount} scheme(s)`)}</p>
          <p><strong>KCC 4% Interest Savings (${escapeHtml(formatInr(kccResult.loanAmountInr))} / ${escapeHtml(kccResult.tenureMonths)} mo):</strong> Save <strong>${escapeHtml(formatInr(kccResult.annualSavingsInr))}</strong> vs ${escapeHtml(kccResult.informalRatePct)}% informal loan</p>
        </div>

        <h2>📋 Required Documents Checklist for Application</h2>
        <ul>
          ${(scheme.documents_needed || [
            'Aadhaar Card (Linked with active Mobile Number)',
            'Land Record RoR (7/12, Khatauni / Jamabandi / Patta revenue record)',
            'Bank Account Passbook (Aadhaar linked for Direct Benefit Transfer)',
            'Passport-size Photograph',
            'Caste Certificate (if claiming OBC/SC/ST benefits)'
          ]).map(d => `<li>[ &nbsp; ] ${escapeHtml(d)}</li>`).join('')}
        </ul>

        <h2>🎯 Steps to Submit Your Application</h2>
        <ol>
          <li>Gather the verified photocopies of the documents checked above.</li>
          <li>Visit the official application form portal: <strong>${safeFormUrlHtml}</strong></li>
          <li>Alternatively, visit your local <strong>Gram Panchayat VCE (Computer Operator)</strong> or nearest <strong>Jan Seva Kendra (CSC)</strong>.</li>
          <li>Submit application before the deadline and collect the acknowledgment receipt number for tracking.</li>
        </ol>

        <div class="footer">
          <p>Setu AI (સેતુ / सेतु) - Empowering Farmers with Grounded Agritech Intelligence.</p>
          <p>Kisan Call Center Toll-Free Assistance Helpline: <strong>1800-180-1551</strong></p>
        </div>
      </body>
      </html>
    `;

    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      return;
    }

    // Fallback when browser blocks popups: print cleanly via hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.srcdoc = html;
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => iframe.remove(), 1500);
      }
    };
    document.body.appendChild(iframe);
  };

  const handleRegisterAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertModalScheme || !phoneNumber.trim()) return;
    setIsSubscribing(true);
    setAlertError(null);
    try {
      const res = await subscribeSchemeAlert(phoneNumber, alertModalScheme.scheme_name);
      setAlertResult(res);
      setAlertSuccess(true);
    } catch (err: any) {
      setAlertError(err?.message || 'Unable to activate WhatsApp alert right now. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white rounded-2xl p-6 shadow-md shadow-agri-900/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
              {getText('eval_badge', currentLang)}
            </span>
            <h2 className="text-2xl font-bold">
              {results.eligible_count > 0 ? (
                <span>
                  {getText('eval_found_tpl', currentLang).replace('{count}', String(results.eligible_count))}
                </span>
              ) : (
                <>{getText('eval_none', currentLang)}</>
              )}
            </h2>
            <p className="text-agri-100 text-sm mt-1">
              {getText('eval_evaluated_tpl', currentLang).replace('{total}', String(results.total_schemes_evaluated))}
            </p>
          </div>

          {/* Quick Stats Pills & Reset */}
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-xl text-center">
              <span className="block text-2xl font-black text-emerald-300">{results.eligible_count}</span>
              <span className="text-[11px] text-white/80 font-medium">{getText('eligible_label', currentLang)}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-xl text-center">
              <span className="block text-2xl font-black text-amber-300">{results.ineligible_count}</span>
              <span className="text-[11px] text-white/80 font-medium">{getText('ineligible_label', currentLang)}</span>
            </div>
            {onReset && (
              <button
                onClick={onReset}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white transition"
                title="Change Profile Details"
              >
                ← {getText('edit_profile', currentLang)}
              </button>
            )}
            {!isAuthenticated && onRequireAuth && (
              <button
                type="button"
                onClick={() => onRequireAuth(getText('auth_modal_prompt_kit', currentLang))}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2.5 rounded-xl text-xs font-bold transition shadow-md flex items-center space-x-1.5 shrink-0"
                title="Create a free account to save profile, download PDF kits, and enable alerts"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Save Profile & PDF</span>
              </button>
            )}
            <a
              href={buildWhatsAppShareUrl(
                getText('rv_whatsapp_tpl', currentLang)
                  .replace('{count}', String(results.eligible_count))
                  .replace('{url}', `${SITE_URL}/eligibility-calculator`)
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 px-3.5 py-2.5 rounded-xl text-xs font-bold transition shadow-md flex items-center space-x-1.5 shrink-0"
              title="Share with farmer friends on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{getText('share_btn', currentLang)}</span>
            </a>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/10">
          {[
            { id: 'all', label: `${getText('filter_all', currentLang)} (${results.eligible_count})` },
            { id: 'central', label: `${getText('filter_central', currentLang)} (${centralEligibleCount})` },
            {
              id: 'state',
              label: `${isGujaratRelevant ? getText('filter_gujarat', currentLang) : targetStateName} (${stateEligibleCount})`,
            },
            { id: 'ineligible', label: `${getText('filter_disqualified', currentLang)} (${results.ineligible_count})` },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeFilter === f.id
                  ? 'bg-white text-agri-900 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Deterministic Total Subsidy Estimator & KCC Loan Savings Calculator */}
      {results.eligible_count > 0 && (
        <BenefitEstimatorCard
          estimate={benefitEstimate}
          kccResult={kccResult}
          onLoanAmountChange={setKccLoanAmount}
          onInformalRateChange={setInformalRatePct}
          onTenureMonthsChange={setKccTenureMonths}
          userProfile={userProfile}
          currentLang={currentLang}
        />
      )}

      {/* Active State Agriculture Portal Dedicated Hub Card */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-2 border-emerald-500/50 text-white rounded-2xl p-6 shadow-xl shadow-emerald-950/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-emerald-500/30 text-emerald-300 border border-emerald-400/50 rounded-full text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5">
                <span>🚜</span>
                <span>{isGujaratRelevant ? getText('rv_ikhedut_badge', currentLang) : `${targetStateName} Portal`}</span>
              </span>
              <span className="px-2.5 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-md text-[11px] font-semibold">
                {activeStatePortal.domain}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center space-x-2">
              <span>{isGujaratRelevant ? getText('rv_ikhedut_title', currentLang) : activeStatePortal.name}</span>
            </h3>

            <p className="text-emerald-100/90 text-xs sm:text-sm max-w-2xl leading-relaxed">
              {isGujaratRelevant ? getText('rv_ikhedut_desc', currentLang) : activeStatePortal.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-emerald-200">
              <span className="bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-1 rounded-lg">
                ✅ {isGujaratRelevant ? getText('doc_satbara_title', currentLang) : activeStatePortal.docHint}
              </span>
              <span className="bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-1 rounded-lg">✅ {getText('doc_aadhaar_title', currentLang)}</span>
              <span className="bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-1 rounded-lg">✅ {getText('doc_passbook_title', currentLang)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <a
              href={isGujaratRelevant ? IKHEDUT_PORTAL_URL : activeStatePortal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/30 transition transform hover:-translate-y-0.5 flex items-center justify-center space-x-2 text-center"
            >
              <span>
                {isGujaratRelevant
                  ? getText('rv_ikhedut_cta', currentLang)
                  : `${activeStatePortal.shortLabel} Portal`}
              </span>
              <ExternalLink className="w-4 h-4 text-slate-950" />
            </a>
            <span className="text-[11px] text-emerald-300 text-center font-medium">
              {getText('rv_ikhedut_official', currentLang)}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Search Inside Results */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={getText('exp_search_ph', currentLang)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {getText('exp_showing_tpl', currentLang).replace('{count}', `${visibleSchemes.length} / ${displayedSchemes.length}`)}
        </span>
      </div>

      {/* Scheme Cards Grid */}
      <div className="space-y-4">
        {visibleSchemes.map((scheme) => {
          const isEligible = scheme.is_eligible !== false && activeFilter !== 'ineligible';
          const isIkhedutScheme = isGujaratIkhedutScheme(scheme);
          const portalBadge = getSchemePortalBadge(scheme);

          return (
            <div
              key={scheme.scheme_id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md ${
                isEligible ? 'border-agri-200 dark:border-slate-800 hover:border-agri-400 dark:hover:border-slate-700' : 'border-gray-200 dark:border-slate-800 opacity-80'
              }`}
            >
              <div className="p-6">
                {/* Top Row: Department & Status Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-slate-400 font-medium">
                    <Building2 className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                    <span>{scheme.department || 'Department of Agriculture'}</span>
                    <span>•</span>
                    <span className="font-semibold text-agri-800 dark:text-emerald-400">{scheme.state || 'All India'}</span>
                    {portalBadge && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-[10px] font-bold">
                        {portalBadge.shortLabel} Verified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Deadline Badge */}
                    <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      <span>
                        {scheme.deadline_status === 'closing_soon' 
                          ? `${getText('status_closing', currentLang)} (${scheme.days_left || 14})` 
                          : scheme.deadline_status === 'year_round'
                          ? getText('status_year_round', currentLang)
                          : getText('status_portal_open', currentLang)}
                      </span>
                    </span>

                    {/* Eligibility Badge */}
                    <span
                      className={`px-3 py-1 text-xs font-bold rounded-full flex items-center space-x-1 ${
                        isEligible
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                          : 'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700'
                      }`}
                    >
                      {isEligible ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{getText('eligible_label', currentLang)}</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                          <span>{getText('ineligible_label', currentLang)}</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Scheme Title */}
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  <Link
                    href={getSchemePath({ id: scheme.scheme_id, scheme_name: scheme.scheme_name })}
                    className="hover:text-emerald-700 dark:hover:text-emerald-400 transition"
                  >
                    {scheme.scheme_name}
                  </Link>
                </h3>

                {/* Benefit Highlight Box */}
                {scheme.benefit && (
                  <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-3 mb-4">
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-0.5">
                      {getText('benefits_title', currentLang)}
                    </div>
                    <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                      {scheme.benefit}
                    </div>
                  </div>
                )}

                {/* Reasons Why You Qualify */}
                {isEligible && scheme.reasons && scheme.reasons.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      {getText('reasons_title', currentLang)}
                    </div>
                    <ul className="space-y-1">
                      {scheme.reasons.map((r, i) => (
                        <li key={i} className="text-xs text-gray-700 dark:text-slate-300 flex items-start space-x-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-agri-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Disqualification Reason */}
                {!isEligible && (
                  <div className="mb-4 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-300">
                    <strong>{getText('disqual_prefix', currentLang)}</strong> {scheme.disqualification_reasons?.[0] || 'Criteria not met for land size or regional requirement.'}
                  </div>
                )}

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Direct Official Government Portal Link */}
                    <a
                      href={sanitizeExternalUrl(getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, scheme.state))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-agri-700 hover:bg-agri-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center space-x-1.5 cursor-pointer active:scale-[0.98]"
                      title={`Apply on Official Government Portal for ${scheme.scheme_name}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>
                        {isIkhedutScheme
                          ? getText('ikhedut_apply', currentLang)
                          : portalBadge
                          ? `${getText('exp_apply_short', currentLang)} • ${portalBadge.shortLabel}`
                          : getText('btn_apply', currentLang)}
                      </span>
                    </a>

                    {/* 1-Click PDF Kit Download */}
                    <button
                      onClick={() => printApplicationKit(scheme)}
                      className="px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-200 text-xs font-bold rounded-lg transition flex items-center space-x-1.5 border border-gray-300 dark:border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5 text-agri-700 dark:text-emerald-400" />
                      <span>{getText('btn_pdf_kit', currentLang)}</span>
                    </button>

                    {/* SMS / WhatsApp Alert Modal Trigger */}
                    <button
                      onClick={() => openAlertModal(scheme)}
                      className="px-3 py-2 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 text-xs font-bold rounded-lg transition flex items-center space-x-1.5 border border-amber-200 dark:border-amber-800/60"
                    >
                      <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{getText('btn_alert', currentLang)}</span>
                    </button>
                  </div>

                  {/* Share Scheme, Full Details & Audio Speech Narration */}
                  <div className="flex items-center space-x-1">
                    <Link
                      href={getSchemePath({ id: scheme.scheme_id, scheme_name: scheme.scheme_name })}
                      className="px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-lg transition"
                    >
                      Details &amp; FAQ
                    </Link>
                    <a
                      href={buildWhatsAppShareUrl(
                        `🌾 *${scheme.scheme_name}* (${scheme.state || 'All India'}): ${scheme.benefit || ''}\n\nCheck eligibility free on Setu AI:\n${SITE_URL}${getSchemePath({ id: scheme.scheme_id, scheme_name: scheme.scheme_name })}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-lg transition"
                      title={`Share ${scheme.scheme_name} on WhatsApp`}
                      aria-label={`Share ${scheme.scheme_name} on WhatsApp`}
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    </a>
                    <button
                      onClick={() => speakText(`${scheme.scheme_name}. Benefit: ${scheme.benefit || ''}`)}
                      className="p-2 text-agri-700 dark:text-emerald-400 hover:text-agri-900 dark:hover:text-emerald-300 hover:bg-agri-50 dark:hover:bg-slate-800 rounded-lg transition"
                      title="Narrate Scheme Audio"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {visibleCount < displayedSchemes.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 shadow-sm transition cursor-pointer"
          >
            {getText('exp_show_all', currentLang)} (+{Math.min(PAGE_SIZE, displayedSchemes.length - visibleCount)} / {displayedSchemes.length - visibleCount})
          </button>
        </div>
      )}

      {/* Alert Subscription Modal with Instant WhatsApp Greeting */}
      {alertModalScheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-slate-800 animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                <span className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <MessageCircle className="w-5 h-5 text-[#25D366]" />
                </span>
                <span>{getText('rv_alert_title', currentLang)}</span>
              </h3>
              <button
                onClick={() => {
                  setAlertModalScheme(null);
                  setAlertSuccess(false);
                  setAlertResult(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-bold p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-600 dark:text-slate-400 mb-4">
              {getText('rv_alert_desc_tpl', currentLang).replace('{scheme}', alertModalScheme.scheme_name)}
            </p>

            {alertSuccess && alertResult ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center space-x-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span>{getText('rv_alert_active_title', currentLang)}</span>
                  </div>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300">
                    {getText('rv_alert_active_desc_tpl', currentLang).replace('{phone}', alertResult.phone_number)}
                  </p>
                </div>

                {/* WhatsApp Chat Preview */}
                <div className="bg-[#EFEAE2] dark:bg-slate-950/90 p-3.5 rounded-xl border border-emerald-300/60 dark:border-emerald-900/60 shadow-inner">
                  <div className="flex items-center space-x-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-400 mb-1.5 uppercase tracking-wider">
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>Instant WhatsApp Message Sent:</span>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-emerald-200/50 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 font-sans whitespace-pre-line leading-relaxed shadow-sm">
                    {alertResult.greeting_preview}
                  </div>
                </div>

                {/* WhatsApp Action Buttons */}
                <div className="space-y-2 pt-1">
                  {alertResult.direct_whatsapp_url && (
                    <a
                      href={alertResult.direct_whatsapp_url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold rounded-xl flex items-center justify-center space-x-2 transition shadow-md shadow-[#25D366]/20 text-sm"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>{getText('rv_alert_open_wa', currentLang)}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAlertModalScheme(null);
                      setAlertSuccess(false);
                      setAlertResult(null);
                    }}
                    className="w-full py-2 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition"
                  >
                    {getText('rv_alert_done', currentLang)}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterAlert} className="space-y-4">
                {alertError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    {alertError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 uppercase mb-1">
                    {getText('rv_alert_wa_label', currentLang)}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      +91
                    </span>
                    <input
                      type="tel"
                      pattern="[0-9]{10}"
                      value={phoneNumber.replace(/\D/g, '').slice(-10)}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder={getText('auth_phone_placeholder', currentLang)}
                      className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl pl-16 pr-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      required
                      autoFocus
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1.5">
                    {getText('rv_alert_wa_hint', currentLang)}
                  </p>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAlertModalScheme(null)}
                    className="px-4 py-2 text-xs font-bold text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    {getText('rv_alert_cancel', currentLang)}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubscribing || phoneNumber.replace(/\D/g, '').length < 10}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center space-x-1.5"
                  >
                    {isSubscribing ? (
                      <span>{getText('rv_alert_sending', currentLang)}</span>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        <span>{getText('rv_alert_send', currentLang)}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

