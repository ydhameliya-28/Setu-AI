import { SchemeInfo, UserProfile } from './types';

export interface BenefitContributor {
  schemeId: number;
  schemeName: string;
  bucket: 'recurring_cash' | 'capital_subsidy' | 'insurance' | 'credit';
  estimatedMinInr: number;
  estimatedMaxInr: number;
  maxPercent?: number;
}

export interface BenefitEstimateSummary {
  eligibleCount: number;
  recurringCashCount: number;
  annualCashMinInr: number;
  annualCashMaxInr: number;
  capitalSubsidyCount: number;
  capitalGrantMinInr: number;
  capitalGrantMaxInr: number;
  highestSubsidyPercent: number;
  insuranceCount: number;
  insuranceCoverMaxInr: number;
  creditCount: number;
  topContributors: BenefitContributor[];
}

export interface KccSavingsResult {
  loanAmountInr: number;
  tenureMonths: number;
  kccRatePct: number;
  informalRatePct: number;
  kccInterestInr: number;
  informalInterestInr: number;
  annualSavingsInr: number;
}

const MAX_FARM_SCALE_LAND_HA = 4;
const INDIVIDUAL_CAPITAL_CAP_INR = 500000;
const RECURRING_SINGLE_SCHEME_CAP_INR = 50000;

export function formatInr(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function formatInrRange(minInr: number, maxInr: number): string {
  const lo = Math.max(0, Math.round(minInr));
  const hi = Math.max(lo, Math.round(maxInr));
  if (lo === 0 && hi === 0) return '₹0';
  if (lo === hi || Math.abs(hi - lo) < 100) return formatInr(hi);
  if (lo === 0) return `Up to ${formatInr(hi)}`;
  return `${formatInr(lo)} – ${formatInr(hi)}`;
}

/** Extract all INR monetary values (handles Rs, ₹, Lakh, Crore suffixes). */
export function extractInrValues(text: string): number[] {
  if (!text) return [];
  const matches: number[] = [];
  const pattern = /(?:rs\.?|₹)\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*(lakh|lakhs|crore|crores)?/gi;

  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text)) !== null) {
    const rawNum = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(rawNum) || rawNum <= 0) continue;
    const unit = (m[2] || '').toLowerCase();
    let multiplier = 1;
    if (unit.startsWith('lakh')) multiplier = 100000;
    else if (unit.startsWith('crore')) multiplier = 10000000;

    const val = Math.round(rawNum * multiplier);
    if (val >= 500) {
      matches.push(val);
    }
  }
  return matches;
}

/** Extract percentage subsidy values (ignoring interest rates like 4% loan or 2% crop premium). */
function extractSubsidyPercents(text: string): number[] {
  if (!text) return [];
  const matches: number[] = [];
  const pattern = /(\d{1,3}(?:\.\d+)?)\s*%/g;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text)) !== null) {
    const pct = parseFloat(m[1]);
    if (pct >= 15 && pct <= 100) {
      matches.push(Math.round(pct));
    }
  }
  return matches;
}

export function estimateEligibleBenefits(
  eligibleSchemes: SchemeInfo[],
  profile?: UserProfile
): BenefitEstimateSummary {
  const effectiveLandHa = Math.min(
    MAX_FARM_SCALE_LAND_HA,
    Math.max(0.5, Number(profile?.land_size ?? 1.5) || 1.5)
  );
  const acres = effectiveLandHa * 2.47;

  let recurringCashCount = 0;
  let annualCashMinInr = 0;
  let annualCashMaxInr = 0;

  let capitalSubsidyCount = 0;
  let capitalGrantMinInr = 0;
  let capitalGrantMaxInr = 0;
  let highestSubsidyPercent = 0;

  let insuranceCount = 0;
  let insuranceCoverMaxInr = 0;
  let creditCount = 0;

  const contributors: BenefitContributor[] = [];

  for (const scheme of eligibleSchemes) {
    const name = (scheme.scheme_name || '').toLowerCase();
    const benefit = scheme.benefit || '';
    const text = `${scheme.scheme_name || ''} ${benefit}`.toLowerCase();
    const amounts = extractInrValues(benefit);
    const percents = extractSubsidyPercents(benefit);
    const maxPct = percents.length > 0 ? Math.max(...percents) : 0;

    // 1. Insurance / Accident / Calamity cover
    if (
      text.includes('insurance') ||
      text.includes('bima') ||
      text.includes('accidental') ||
      text.includes('calamity') ||
      text.includes('crop loss')
    ) {
      insuranceCount += 1;
      const reasonableCover = amounts.filter((a) => a <= 1000000);
      const maxCover = reasonableCover.length > 0 ? Math.max(...reasonableCover) : 0;
      if (maxCover > insuranceCoverMaxInr) insuranceCoverMaxInr = maxCover;
      contributors.push({
        schemeId: scheme.scheme_id,
        schemeName: scheme.scheme_name,
        bucket: 'insurance',
        estimatedMinInr: reasonableCover.length > 0 ? Math.min(...reasonableCover) : 0,
        estimatedMaxInr: maxCover,
        maxPercent: maxPct || undefined,
      });
      continue;
    }

    // 2. Credit / Interest Subvention / KCC
    if (
      text.includes('kisan credit card') ||
      text.includes('(kcc)') ||
      text.includes('interest subvention') ||
      text.includes('credit line') ||
      text.includes('loan')
    ) {
      creditCount += 1;
      const creditAmounts = amounts.filter((a) => a <= 500000);
      contributors.push({
        schemeId: scheme.scheme_id,
        schemeName: scheme.scheme_name,
        bucket: 'credit',
        estimatedMinInr: 0,
        estimatedMaxInr: creditAmounts.length > 0 ? Math.max(...creditAmounts) : 300000,
      });
      continue;
    }

    // Skip pension-at-60 schemes from immediate farm cash totals
    if (text.includes('pension') || name.includes('maan dhan') || name.includes('pm-kmy')) {
      recurringCashCount += 1;
      continue;
    }

    // 3. Direct Annual / Recurring Cash DBT
    const isRecurringCash =
      text.includes('per year') ||
      text.includes('/year') ||
      text.includes('per annum') ||
      text.includes('direct financial transfer') ||
      text.includes('income support') ||
      text.includes('input assistance');

    if (isRecurringCash && !text.includes('capital subsidy')) {
      recurringCashCount += 1;
      // Pick non-installment annual amount cleanly (e.g., 6000/yr rather than 6000 + 2000)
      const plausibleAnnual = amounts.filter((a) => a <= RECURRING_SINGLE_SCHEME_CAP_INR);
      if (plausibleAnnual.length > 0) {
        let minAmt = Math.min(...plausibleAnnual);
        let maxAmt = Math.max(...plausibleAnnual);

        if (text.includes('three equal') && maxAmt >= minAmt * 2) {
          minAmt = maxAmt;
        } else if (text.includes('per acre')) {
          const factor = Math.min(5, Math.max(1, acres));
          minAmt = Math.round(minAmt * factor);
          maxAmt = Math.round(maxAmt * factor);
        } else if (text.includes('per hectare') || text.includes('/ha')) {
          const factor = Math.min(3, Math.max(1, effectiveLandHa));
          minAmt = Math.round(minAmt * factor);
          maxAmt = Math.round(maxAmt * factor);
        }

        annualCashMinInr += minAmt;
        annualCashMaxInr += maxAmt;
        contributors.push({
          schemeId: scheme.scheme_id,
          schemeName: scheme.scheme_name,
          bucket: 'recurring_cash',
          estimatedMinInr: minAmt,
          estimatedMaxInr: maxAmt,
        });
      }
      continue;
    }

    // 4. Equipment, Irrigation, Solar, Storage & Livestock Capital Subsidies
    if (maxPct > 0 || amounts.length > 0 || text.includes('subsidy') || text.includes('grant')) {
      capitalSubsidyCount += 1;
      if (maxPct > highestSubsidyPercent) {
        highestSubsidyPercent = maxPct;
      }
      // Exclude commercial FPO/infrastructure multi-lakh loan caps (> ₹5L) from personal farmer grant sum
      const individualGrants = amounts.filter((a) => a <= INDIVIDUAL_CAPITAL_CAP_INR);
      const minGrant = individualGrants.length > 0 ? Math.min(...individualGrants) : 0;
      const maxGrant = individualGrants.length > 0 ? Math.max(...individualGrants) : 0;

      // Avoid blowing up total across 50+ overlapping state machinery schemes: track capped aggregate
      capitalGrantMinInr += minGrant;
      capitalGrantMaxInr += maxGrant;

      if (maxGrant > 0 || maxPct > 0) {
        contributors.push({
          schemeId: scheme.scheme_id,
          schemeName: scheme.scheme_name,
          bucket: 'capital_subsidy',
          estimatedMinInr: minGrant,
          estimatedMaxInr: maxGrant,
          maxPercent: maxPct || undefined,
        });
      }
    }
  }

  // Sort contributors by highest rupee impact so top schemes surface clearly
  const topContributors = contributors
    .sort((a, b) => b.estimatedMaxInr - a.estimatedMaxInr)
    .slice(0, 6);

  return {
    eligibleCount: eligibleSchemes.length,
    recurringCashCount,
    annualCashMinInr,
    annualCashMaxInr,
    capitalSubsidyCount,
    capitalGrantMinInr,
    capitalGrantMaxInr,
    highestSubsidyPercent,
    insuranceCount,
    insuranceCoverMaxInr,
    creditCount,
    topContributors,
  };
}

export function getSuggestedLoanAmount(landSizeHa?: number): number {
  const land = Number(landSizeHa ?? 1.5);
  if (!Number.isFinite(land) || land <= 0) return 50000;
  const raw = Math.round((land * 60000) / 5000) * 5000;
  return Math.min(300000, Math.max(25000, raw));
}

export function calculateKccSavings(
  loanAmountInr: number,
  informalRatePct: number = 24,
  tenureMonths: number = 12
): KccSavingsResult {
  const safeAmount = Math.max(0, loanAmountInr);
  const safeTenure = Math.max(1, Math.min(24, tenureMonths));
  const safeInformalRate = Math.max(4, Math.min(60, informalRatePct));
  const kccRatePct = 4;

  const yearFraction = safeTenure / 12;
  const kccInterestInr = Math.round(safeAmount * (kccRatePct / 100) * yearFraction);
  const informalInterestInr = Math.round(safeAmount * (safeInformalRate / 100) * yearFraction);
  const annualSavingsInr = Math.max(0, informalInterestInr - kccInterestInr);

  return {
    loanAmountInr: safeAmount,
    tenureMonths: safeTenure,
    kccRatePct,
    informalRatePct: safeInformalRate,
    kccInterestInr,
    informalInterestInr,
    annualSavingsInr,
  };
}

export function buildBenefitSummaryText(
  estimate: BenefitEstimateSummary,
  kcc: KccSavingsResult,
  profile?: UserProfile
): string {
  const lines = [
    'Setu AI - Farmer Benefit & KCC Savings Summary',
    profile
      ? `Profile: ${profile.state}${profile.district ? ` (${profile.district})` : ''}, Land: ${profile.land_size} Ha, Category: ${profile.category}`
      : 'Profile: Farmer Eligibility Summary',
    `Total Eligible Schemes Matched: ${estimate.eligibleCount}`,
    `Estimated Recurring Cash / Income Support: ${
      estimate.annualCashMaxInr > 0
        ? `${formatInrRange(estimate.annualCashMinInr, estimate.annualCashMaxInr)} / year`
        : `${estimate.recurringCashCount} scheme(s)`
    }`,
    `Farm Equipment & Capital Subsidies: ${estimate.capitalSubsidyCount} schemes${
      estimate.highestSubsidyPercent > 0 ? ` (up to ${estimate.highestSubsidyPercent}% subsidy)` : ''
    }${
      estimate.capitalGrantMaxInr > 0
        ? ` | Combined stated grants up to ${formatInr(estimate.capitalGrantMaxInr)}`
        : ''
    }`,
    `KCC Loan Savings (${formatInr(kcc.loanAmountInr)} for ${kcc.tenureMonths} mo): KCC 4% (${formatInr(kcc.kccInterestInr)}) vs ${kcc.informalRatePct}% (${formatInr(kcc.informalInterestInr)}) -> Save ${formatInr(kcc.annualSavingsInr)}`,
    'Check free at: https://setu-ai-gold.vercel.app',
  ];
  return lines.join('\n');
}
