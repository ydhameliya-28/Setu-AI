'use client';

import React, { useState } from 'react';
import {
  IndianRupee,
  Calculator,
  ShieldCheck,
  Tractor,
  Landmark,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { UserProfile } from '../lib/types';
import { getText } from '../lib/translations';
import {
  BenefitEstimateSummary,
  KccSavingsResult,
  buildBenefitSummaryText,
  formatInr,
  formatInrRange,
} from '../lib/benefitEstimator';

interface BenefitEstimatorCardProps {
  estimate: BenefitEstimateSummary;
  kccResult: KccSavingsResult;
  onLoanAmountChange: (amount: number) => void;
  onInformalRateChange: (ratePct: number) => void;
  onTenureMonthsChange: (months: number) => void;
  userProfile?: UserProfile;
  currentLang: string;
}

const INFORMAL_RATE_OPTIONS = [
  { rate: 18, label: '18% (Private)' },
  { rate: 24, label: '24% (Moneylender)' },
  { rate: 36, label: '36% (Informal)' },
] as const;

export const BenefitEstimatorCard: React.FC<BenefitEstimatorCardProps> = ({
  estimate,
  kccResult,
  onLoanAmountChange,
  onInformalRateChange,
  onTenureMonthsChange,
  userProfile,
  currentLang,
}) => {
  const [copied, setCopied] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const handleCopySummary = async () => {
    const text = buildBenefitSummaryText(estimate, kccResult, userProfile);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const kccBarPct =
    kccResult.informalInterestInr > 0
      ? Math.max(8, Math.round((kccResult.kccInterestInr / kccResult.informalInterestInr) * 100))
      : 16;

  return (
    <section
      aria-label="Estimated Subsidy Value and KCC Savings Calculator"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
    >
      {/* Header Bar */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {getText('est_title', currentLang)}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {getText('est_sub_tpl', currentLang)
                .replace('{count}', String(estimate.eligibleCount))
                .replace('{land}', String(userProfile?.land_size ?? 1.5))}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400">
                {getText('est_copied', currentLang)}
              </span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{getText('est_copy', currentLang)}</span>
            </>
          )}
        </button>
      </div>

      {/* Top 3 Subsidy Value Metric Cards */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Annual Recurring DBT */}
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <span>{getText('est_dbt_label', currentLang)}</span>
              <Landmark className="w-4 h-4 shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {estimate.annualCashMaxInr > 0
                ? `${formatInrRange(estimate.annualCashMinInr, estimate.annualCashMaxInr)}`
                : `${estimate.recurringCashCount}`}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {getText('est_dbt_sub_tpl', currentLang).replace('{count}', String(estimate.recurringCashCount))}
            </p>
          </div>

          {/* Card 2: Capital & Equipment Subsidies */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>{getText('est_cap_label', currentLang)}</span>
              <Tractor className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {estimate.capitalGrantMaxInr > 0
                ? formatInr(estimate.capitalGrantMaxInr)
                : `${estimate.capitalSubsidyCount}`}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {getText('est_cap_sub_tpl', currentLang).replace('{count}', String(estimate.capitalSubsidyCount))}
              {estimate.highestSubsidyPercent > 0 ? ` • ${estimate.highestSubsidyPercent}%` : ''}
            </p>
          </div>

          {/* Card 3: Crop Insurance & Institutional Credit */}
          <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-900 dark:text-amber-300">
              <span>{getText('est_ins_label', currentLang)}</span>
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {formatInr(kccResult.annualSavingsInr)} {getText('est_saved_word', currentLang)}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {estimate.insuranceCount} + {estimate.creditCount} {getText('eligible_label', currentLang)}
              {estimate.insuranceCoverMaxInr > 0 ? ` (${formatInr(estimate.insuranceCoverMaxInr)})` : ''}
            </p>
          </div>
        </div>

        {/* Transparent Contributors Toggle */}
        {estimate.topContributors.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowBreakdown((prev) => !prev)}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <span>
                {showBreakdown
                  ? getText('est_breakdown_hide', currentLang)
                  : `${getText('est_breakdown_show', currentLang)} (${estimate.topContributors.length})`}
              </span>
              {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showBreakdown && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {estimate.topContributors.map((item) => (
                  <div
                    key={item.schemeId}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {item.schemeName}
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {item.estimatedMaxInr > 0
                        ? formatInrRange(item.estimatedMinInr, item.estimatedMaxInr)
                        : item.maxPercent
                        ? `${item.maxPercent}% ${getText('est_subsidy_pct', currentLang)}`
                        : getText('eligible_label', currentLang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive KCC 4% Loan Savings Calculator */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {getText('kcc_calc_title', currentLang)}
              </h4>
            </div>

            {/* Loan Amount Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="kcc-loan-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                  {getText('kcc_loan_amt', currentLang)}
                </label>
                <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatInr(kccResult.loanAmountInr)}
                </span>
              </div>
              <input
                id="kcc-loan-slider"
                type="range"
                min={25000}
                max={300000}
                step={5000}
                value={kccResult.loanAmountInr}
                onChange={(e) => onLoanAmountChange(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                <span>₹25,000</span>
                <span>₹1,60,000 ({getText('kcc_limit_note', currentLang)})</span>
                <span>₹3,00,000</span>
              </div>
            </div>

            {/* Informal Interest Rate & Tenure Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                  {getText('kcc_compare_vs', currentLang)}
                </span>
                {[
                  { rate: 18, label: getText('rate_private', currentLang) },
                  { rate: 24, label: getText('rate_moneylender', currentLang) },
                  { rate: 36, label: getText('rate_informal', currentLang) },
                ].map((opt) => {
                  const active = kccResult.informalRatePct === opt.rate;
                  return (
                    <button
                      key={opt.rate}
                      type="button"
                      onClick={() => onInformalRateChange(opt.rate)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] font-semibold">
                {[6, 12].map((mo) => (
                  <button
                    key={mo}
                    type="button"
                    onClick={() => onTenureMonthsChange(mo)}
                    className={`px-2.5 py-1 transition cursor-pointer ${
                      kccResult.tenureMonths === mo
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {mo} {getText('est_mo_word', currentLang)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Comparison Card */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#fafaf9] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                {getText('kcc_bank_label', currentLang)}
              </span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {formatInr(kccResult.kccInterestInr)}
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-200"
                style={{ width: `${kccBarPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-600 dark:text-slate-300">
                {getText('kcc_informal_label', currentLang)} ({kccResult.informalRatePct}% p.a.)
              </span>
              <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {formatInr(kccResult.informalInterestInr)}
              </span>
            </div>
            <div className="h-2.5 w-full bg-rose-500/80 rounded-full" />

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {getText('kcc_net_savings', currentLang)} ({kccResult.tenureMonths} {getText('est_mo_word', currentLang)})
              </span>
              <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                {formatInr(kccResult.annualSavingsInr)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
