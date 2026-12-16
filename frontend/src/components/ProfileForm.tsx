'use client';

import React, { useState } from 'react';
import { UserProfile, UserInfo } from '../lib/types';
import { INDIAN_STATES } from '../lib/fallbackData';
import { getDistrictsForState } from '../lib/stateDistricts';
import { getText } from '../lib/translations';
import { getStatePortalInfo, resolveValidDistrict } from '../lib/regionalLocation';
import { Sparkles, Calculator, ShieldCheck, ExternalLink, Upload, FileCheck2, Landmark, Sprout } from 'lucide-react';
import { scanDocumentOcr } from '../lib/api';

interface ProfileFormProps {
  currentLang: string;
  onEvaluate: (profile: UserProfile) => void;
  isLoading: boolean;
  currentUser?: UserInfo | null;
  selectedState?: string;
  selectedDistrict?: string;
  initialLandSize?: number;
  onLocationChange?: (state: string, district: string) => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  currentLang,
  onEvaluate,
  isLoading,
  currentUser,
  selectedState,
  selectedDistrict,
  initialLandSize,
  onLocationChange,
}) => {
  const [state, setState] = useState<string>(selectedState || 'Gujarat');
  const [district, setDistrict] = useState<string>(
    resolveValidDistrict(selectedState || 'Gujarat', selectedDistrict || 'Rajkot')
  );
  const [landUnit, setLandUnit] = useState<'hectare' | 'acre' | 'bigha'>('hectare');
  const [landInputValue, setLandInputValue] = useState<number>(
    typeof initialLandSize === 'number' && Number.isFinite(initialLandSize) ? initialLandSize : 1.5
  );
  const [income, setIncome] = useState<number>(95000);
  const [category, setCategory] = useState<'General' | 'OBC' | 'SC' | 'ST'>('OBC');
  const [occupation, setOccupation] = useState<string>('Farmer');
  const [age, setAge] = useState<number>(38);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [farmerName, setFarmerName] = useState<string>('');
  const [isScanningOcr, setIsScanningOcr] = useState<boolean>(false);
  const [ocrStatus, setOcrStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  React.useEffect(() => {
    if (typeof initialLandSize === 'number' && Number.isFinite(initialLandSize) && initialLandSize >= 0) {
      setLandUnit('hectare');
      setLandInputValue(initialLandSize);
    }
  }, [initialLandSize]);

  React.useEffect(() => {
    if (selectedState && INDIAN_STATES.includes(selectedState)) {
      setState(selectedState);
      setDistrict(resolveValidDistrict(selectedState, selectedDistrict));
    }
  }, [selectedState, selectedDistrict]);

  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.full_name) setFarmerName(currentUser.full_name);
      if (currentUser.state && INDIAN_STATES.includes(currentUser.state) && !selectedState) {
        const nextDist = resolveValidDistrict(currentUser.state, currentUser.district || undefined);
        setState(currentUser.state);
        setDistrict(nextDist);
        onLocationChange?.(currentUser.state, nextDist);
      }
    }
  }, [currentUser]);

  const availableDistricts = getDistrictsForState(state);

  const handleStateChange = (nextState: string) => {
    const nextDist = resolveValidDistrict(nextState, district);
    setState(nextState);
    setDistrict(nextDist);
    onLocationChange?.(nextState, nextDist);
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    onLocationChange?.(state, nextDistrict);
  };

  // Calculate canonical hectares
  const calculateHectares = (value: number, unit: string): number => {
    if (unit === 'acre') {
      return parseFloat((value / 2.47105).toFixed(2));
    }
    if (unit === 'bigha') {
      return parseFloat((value / 6.25).toFixed(2));
    }
    return value;
  };

  const canonicalHectares = calculateHectares(landInputValue, landUnit);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEvaluate({
      farmer_name: farmerName || 'Kisan Bandhu',
      state,
      district,
      land_size_unit: landUnit,
      land_size_input: landInputValue,
      land_size: canonicalHectares,
      income,
      category,
      occupation,
      age,
      gender,
    });
  };

  // Demo Persona Quick-Fill (preserves current farmer's synced State & District)
  const applyDemoPersona = (persona: 'small_farmer' | 'cattle_rearer' | 'landless') => {
    if (persona === 'small_farmer') {
      setLandUnit('hectare');
      setLandInputValue(1.2);
      setIncome(85000);
      setCategory('OBC');
      setOccupation('Farmer');
      setAge(42);
      setGender('Male');
    } else if (persona === 'cattle_rearer') {
      setLandUnit('bigha');
      setLandInputValue(3.0);
      setIncome(120000);
      setCategory('General');
      setOccupation('Cattle Rearer');
      setAge(35);
      setGender('Male');
    } else if (persona === 'landless') {
      setLandUnit('hectare');
      setLandInputValue(0.0);
      setIncome(45000);
      setCategory('ST');
      setOccupation('Agricultural Labourer');
      setAge(30);
      setGender('Female');
    }
  };

  const handleOcrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsScanningOcr(true);
    setOcrStatus(null);
    try {
      const scan = await scanDocumentOcr(file);
      if (scan.farmer_name) setFarmerName(scan.farmer_name);
      const targetState = scan.state && INDIAN_STATES.includes(scan.state) ? scan.state : state;
      const resolvedDistrict = resolveValidDistrict(targetState, scan.district || district);
      if (scan.state && INDIAN_STATES.includes(scan.state)) setState(targetState);
      setDistrict(resolvedDistrict);
      if (scan.state || scan.district) {
        onLocationChange?.(targetState, resolvedDistrict);
      }
      if (typeof scan.land_size_ha === 'number' && scan.land_size_ha >= 0) {
        setLandUnit('hectare');
        setLandInputValue(scan.land_size_ha);
      }
      if (scan.category && ['General', 'OBC', 'SC', 'ST'].includes(scan.category)) {
        setCategory(scan.category as 'General' | 'OBC' | 'SC' | 'ST');
      }
      if (typeof scan.age === 'number' && scan.age >= 18 && scan.age <= 95) {
        setAge(scan.age);
      }
      if (scan.gender && ['Male', 'Female', 'Other'].includes(scan.gender)) {
        setGender(scan.gender as 'Male' | 'Female' | 'Other');
      }
      setOcrStatus({
        type: 'success',
        message: scan.extracted_summary || 'Document scanned and profile fields auto-filled.',
      });
    } catch (err: any) {
      setOcrStatus({
        type: 'error',
        message: err?.message || 'Unable to scan document. Please upload a clear JPG/PNG image (under 5 MB).',
      });
    } finally {
      setIsScanningOcr(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] border border-slate-200 dark:border-slate-800 p-6 md:p-8 transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Sprout className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{getText('form_title', currentLang)}</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {getText('form_desc', currentLang)}
          </p>
        </div>

        {/* Quick-Fill Persona Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{getText('sample_profiles', currentLang)}</span>
          </span>
          <button
            type="button"
            onClick={() => applyDemoPersona('small_farmer')}
            className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-800 dark:hover:text-emerald-300 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-medium transition"
          >
            {getText('persona_small', currentLang)}
          </button>
          <button
            type="button"
            onClick={() => applyDemoPersona('cattle_rearer')}
            className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-800 dark:hover:text-emerald-300 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-medium transition"
          >
            {getText('persona_dairy', currentLang)}
          </button>
          <button
            type="button"
            onClick={() => applyDemoPersona('landless')}
            className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-800 dark:hover:text-emerald-300 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-medium transition"
          >
            {getText('persona_landless', currentLang)}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Connected State Portal Banner */}
        {(() => {
          const portal = getStatePortalInfo(state);
          return (
            <div className="bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2.5 text-emerald-900 dark:text-emerald-200">
                <Landmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>
                  {state === 'Gujarat'
                    ? getText('pf_ikhedut_banner', currentLang)
                    : `${state} + All India schemes active (${portal.domain})`}
                </span>
              </div>
              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg shrink-0 flex items-center space-x-1.5 self-start sm:self-auto text-xs"
              >
                <span>{state === 'Gujarat' ? getText('sb_ikhedut_gujarat', currentLang) : portal.name}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          );
        })()}

        {/* 7/12 & Aadhaar AI OCR Auto-Fill Upload */}
        <div className="bg-slate-50 dark:bg-slate-800/70 border border-dashed border-emerald-400/70 dark:border-emerald-700 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-1.5">
              <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{getText('ocr_title', currentLang)}</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {getText('ocr_desc', currentLang)}
            </p>
          </div>
          <label className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{isScanningOcr ? getText('ocr_scanning', currentLang) : getText('ocr_btn', currentLang)}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleOcrUpload}
              disabled={isScanningOcr}
              className="hidden"
            />
          </label>
        </div>

        {ocrStatus && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
              ocrStatus.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            {ocrStatus.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* State Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_state', currentLang)}
            </label>
            <select
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1">
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* District Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_district', currentLang)}
            </label>
            <select
              value={district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              {availableDistricts.map((d) => (
                <option key={d} value={d} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1">
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Social Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_category', currentLang)}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              <option value="General" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_cat_general', currentLang)}</option>
              <option value="OBC" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_cat_obc', currentLang)}</option>
              <option value="SC" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_cat_sc', currentLang)}</option>
              <option value="ST" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_cat_st', currentLang)}</option>
            </select>
          </div>

          {/* Land Size & Unit Converter */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-1">
                <span>{getText('field_land_size', currentLang)}</span>
                <Calculator className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </label>
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                {getText('canonical_label', currentLang)} <strong className="text-emerald-900 dark:text-emerald-300">{canonicalHectares} {getText('hectare_unit_label', currentLang)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="100"
                  value={landInputValue}
                  onChange={(e) => setLandInputValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition"
                  placeholder="e.g. 1.5"
                  required
                />
              </div>

              <div>
                <select
                  value={landUnit}
                  onChange={(e) => setLandUnit(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
                >
                  <option value="hectare" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_unit_ha', currentLang)}</option>
                  <option value="acre" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_unit_acre', currentLang)}</option>
                  <option value="bigha" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_unit_bigha', currentLang)}</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {getText('land_hint', currentLang)}
            </p>
          </div>

          {/* Annual Family Income */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {getText('field_income', currentLang)}
              </label>
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">₹{income.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="number"
              step="5000"
              min="0"
              max="2000000"
              value={income}
              onChange={(e) => setIncome(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition"
              placeholder="e.g. 95000"
              required
            />
          </div>

          {/* Agricultural Occupation */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_occupation', currentLang)}
            </label>
            <select
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              <option value="Farmer" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_farmer', currentLang)}</option>
              <option value="Cattle Rearer" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_cattle', currentLang)}</option>
              <option value="Farmer & Cattle Rearer" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_both', currentLang)}</option>
              <option value="Tenant Farmer" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_tenant', currentLang)}</option>
              <option value="Agricultural Labourer" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_labour', currentLang)}</option>
              <option value="Rural Artisan" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_occ_artisan', currentLang)}</option>
            </select>
          </div>

          {/* Farmer Age */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_age', currentLang)}
            </label>
            <input
              type="number"
              min="18"
              max="95"
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value) || 18)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition"
              required
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              {getText('field_gender', currentLang)}
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              <option value="Male" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_gen_male', currentLang)}</option>
              <option value="Female" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_gen_female', currentLang)}</option>
              <option value="Other" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{getText('pf_gen_other', currentLang)}</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-7 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{getText('btn_evaluating', currentLang)}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>{getText('btn_check_eligibility', currentLang)}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
