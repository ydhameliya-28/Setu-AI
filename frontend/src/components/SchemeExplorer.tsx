'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { SchemeInfo } from '../lib/types';
import { fetchAllSchemes } from '../lib/api';
import { FALLBACK_SCHEMES, INDIAN_STATES } from '../lib/fallbackData';
import { getSchemePath } from '../lib/seoSlugs';
import {
  getDirectApplicationFormLink,
  getSchemePortalBadge,
  isGujaratIkhedutScheme,
  sanitizeExternalUrl,
} from '../lib/schemeLinks';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { getText } from '../lib/translations';
import { 
  Search, 
  ExternalLink, 
  Building2, 
  FileText, 
  Sparkles,
  MapPin,
  X
} from 'lucide-react';

interface SchemeExplorerProps {
  currentLang: string;
  activeState?: string;
}

export const SchemeExplorer: React.FC<SchemeExplorerProps> = ({
  currentLang,
  activeState = 'Gujarat',
}) => {
  const PAGE_SIZE = 24;
  const [schemes, setSchemes] = useState<SchemeInfo[]>(FALLBACK_SCHEMES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedScheme, setSelectedScheme] = useState<SchemeInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAllSchemes().then(res => {
      if (res && res.length > 0) setSchemes(res);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, []);

  // Compute available states and their counts from loaded schemes
  const availableStates = useMemo(() => {
    const counts: Record<string, number> = {};
    schemes.forEach(s => {
      const st = s.state || 'All India';
      counts[st] = (counts[st] || 0) + 1;
    });

    // Merge with INDIAN_STATES to ensure all 36 Indian states/UTs are represented
    const uniqueStates = new Set<string>(['All India', ...INDIAN_STATES, ...Object.keys(counts)]);
    return Array.from(uniqueStates).sort((a, b) => {
      if (a === 'All India') return -1;
      if (b === 'All India') return 1;
      return a.localeCompare(b);
    }).map(st => ({
      name: st,
      count: counts[st] || 0
    }));
  }, [schemes]);

  // Filter schemes by search term and state
  const filteredSchemes = useMemo(() => {
    return schemes.filter(s => {
      const schemeState = s.state || 'All India';
      const matchesSearch = 
        s.scheme_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.benefit && s.benefit.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.department && s.department.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesState = 
        selectedState === 'All' ||
        schemeState.toLowerCase() === selectedState.toLowerCase() ||
        schemeState.toLowerCase().includes('all india');

      return matchesSearch && matchesState;
    });
  }, [schemes, searchTerm, selectedState]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchTerm, selectedState]);

  const visibleSchemes = useMemo(
    () => filteredSchemes.slice(0, visibleCount),
    [filteredSchemes, visibleCount]
  );

  const activeStatePortal = useMemo(() => getStatePortalInfo(activeState), [activeState]);

  const effectivePortalState = useMemo(() => {
    const q = searchTerm.toLowerCase();
    if (selectedState !== 'All' && selectedState !== 'All India') {
      return selectedState;
    }
    if (q.includes('mahadbt') || q.includes('maharashtra')) return 'Maharashtra';
    if (q.includes('rajkisan') || q.includes('rajasthan')) return 'Rajasthan';
    if (q.includes('khedut') || q.includes('gujarat')) return 'Gujarat';
    if (q.includes('tnagrisnet') || q.includes('uzhavan') || q.includes('tamil')) return 'Tamil Nadu';
    if (q.includes('upagriculture') || q.includes('uttar pradesh')) return 'Uttar Pradesh';
    return activeState;
  }, [selectedState, searchTerm, activeState]);

  const effectivePortal = useMemo(
    () => getStatePortalInfo(effectivePortalState),
    [effectivePortalState]
  );
  const isEffectiveGujarat = effectivePortalState === 'Gujarat';

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <Building2 className="w-5 h-5" />
              </span>
              <span>{getText('nav_browse_schemes', currentLang)}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {getText('exp_desc_tpl', currentLang).replace('{count}', String(schemes.length))}
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
            <span className={`w-2 h-2 rounded-full bg-emerald-500 ${isLoading ? 'animate-ping' : 'animate-pulse'}`} />
            <span>{getText('exp_showing_tpl', currentLang).replace('{count}', String(filteredSchemes.length))}</span>
          </div>
        </div>

        {/* Search Bar + Indian States Dropdown */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={getText('exp_search_ph', currentLang)}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Indian States Selector (Dark Mode Optimized) */}
          <div className="sm:col-span-5 relative">
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer shadow-sm"
              >
                <option 
                  value="All" 
                  className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1"
                >
                  🌐 {getText('exp_all_regions', currentLang)}
                </option>
                <option 
                  value="All India" 
                  className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1 font-semibold"
                >
                  🇮🇳 {getText('exp_all_india', currentLang)}
                </option>
                <optgroup 
                  label="── Indian States & UTs ──" 
                  className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-bold"
                >
                  {availableStates.filter(s => s.name !== 'All India').map((state) => (
                    <option
                      key={state.name}
                      value={state.name}
                      className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1"
                    >
                      {state.name} {state.count > 0 ? `(${state.count} schemes)` : ''}
                    </option>
                  ))}
                </optgroup>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 dark:text-slate-400">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Popular Tags Quick Filters */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{getText('exp_popular', currentLang)}</span>
          </span>
          <button
            onClick={() => {
              setSelectedState((prev) => (prev === activeState && !searchTerm ? 'All' : activeState));
              setSearchTerm('');
            }}
            className={`text-xs px-3 py-1 rounded-full border transition font-bold ${
              selectedState === activeState && !searchTerm
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
            }`}
          >
            🚜 {activeState === 'Gujarat' ? 'i-Khedut Gujarat' : `${activeStatePortal.shortLabel} (${activeState})`}
          </button>
          {['Tractor', 'Solar', 'Kisan Credit', 'Insurance', 'Fertilizer', 'Dairy', 'Subsidy', 'Pumpset'].map(tag => (
            <button
              key={tag}
              onClick={() => setSearchTerm(tag)}
              className={`text-xs px-3 py-1 rounded-full border transition font-medium ${
                searchTerm.toLowerCase() === tag.toLowerCase()
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {tag}
            </button>
          ))}
          {(searchTerm || selectedState !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedState('All');
              }}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold ml-auto"
            >
              {getText('exp_reset', currentLang)}
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Official State Agriculture Portal Highlight Banner */}
      {selectedState !== 'All India' && (
        <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-2xl p-5 border-2 border-emerald-500/50 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 rounded-full text-xs font-bold">
                🚜 {effectivePortal.name}
              </span>
              <span className="text-xs text-emerald-300">{effectivePortal.domain}</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {isEffectiveGujarat
                ? getText('exp_guj_banner_title', currentLang)
                : `All ${effectivePortalState} Agricultural Subsidy Schemes`}
            </h3>
            <p className="text-xs text-emerald-100/90 max-w-xl">
              {isEffectiveGujarat
                ? getText('exp_guj_banner_desc', currentLang)
                : effectivePortal.description}
            </p>
          </div>
          <a
            href={effectivePortal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-2 shrink-0 self-start sm:self-auto"
          >
            <span>
              {isEffectiveGujarat
                ? getText('exp_guj_banner_btn', currentLang)
                : `Open ${effectivePortal.shortLabel} 🚜`}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Schemes Grid */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
          <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{getText('exp_none_title', currentLang)}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {getText('exp_none_desc_tpl', currentLang)
              .replace('{term}', searchTerm)
              .replace('{state}', selectedState)}
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedState('All');
            }}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition"
          >
            {getText('exp_show_all', currentLang)}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleSchemes.map((scheme) => {
            const isIkhedutScheme = isGujaratIkhedutScheme(scheme);
            const portalBadge = getSchemePortalBadge(scheme);
            const directLink = getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, scheme.state);

            return (
              <div
                key={scheme.scheme_id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-600 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between text-xs gap-1.5 mb-2">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                        📍 {scheme.state || 'All India'}
                      </span>
                      {portalBadge && (
                        <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700">
                          🚜 {portalBadge.shortLabel} Portal
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[180px]">
                      {scheme.department || 'Govt Department'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug">
                    {scheme.scheme_name}
                  </h3>

                  {scheme.benefit && (
                    <p className="text-xs text-emerald-950 dark:text-emerald-200 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3 rounded-xl font-medium mb-3">
                      <strong className="text-emerald-700 dark:text-emerald-400">{getText('exp_benefit_label', currentLang)}</strong> {scheme.benefit}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 mt-2 gap-2">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setSelectedScheme(scheme)}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center space-x-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{getText('exp_view_details', currentLang)}</span>
                    </button>
                    <Link
                      href={getSchemePath({ id: scheme.scheme_id, scheme_name: scheme.scheme_name })}
                      className="text-xs font-semibold text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
                    >
                      Page ↗
                    </Link>
                  </div>

                  {directLink && (
                    <a
                      href={sanitizeExternalUrl(directLink)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-xl flex items-center space-x-1.5 shadow-sm transition"
                    >
                      <span>
                        {isIkhedutScheme
                          ? getText('ikhedut_apply', currentLang)
                          : portalBadge
                          ? `${getText('exp_apply_short', currentLang)} • ${portalBadge.shortLabel}`
                          : getText('exp_apply_short', currentLang)}
                      </span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {visibleCount < filteredSchemes.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 shadow-sm transition cursor-pointer"
          >
            {getText('exp_show_all', currentLang)} (+{Math.min(PAGE_SIZE, filteredSchemes.length - visibleCount)} / {filteredSchemes.length - visibleCount})
          </button>
        </div>
      )}

      {/* Guidelines Modal */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                  {selectedScheme.state}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">
                  {selectedScheme.scheme_name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedScheme(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 uppercase text-[11px] mb-1">{getText('exp_dept_heading', currentLang)}</h4>
                <p>{selectedScheme.department || 'Ministry of Agriculture & Farmers Welfare'}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 uppercase text-[11px] mb-1">{getText('exp_fin_heading', currentLang)}</h4>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 font-medium">
                  {selectedScheme.benefit || 'Direct government grant/subsidy assistance.'}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 uppercase text-[11px] mb-1">{getText('exp_docs_heading', currentLang)}</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {(selectedScheme.documents_needed || [
                    'Aadhaar Card of Applicant',
                    'Land Record RoR (7/12, Khatauni / Jamabandi / Patta)',
                    'Aadhaar linked Bank Passbook',
                    'Passport size photograph'
                  ]).map((doc, idx) => (
                    <li key={idx}>{doc}</li>
                  ))}
                </ul>
              </div>

              {selectedScheme.application_link && (
                <div className="pt-2">
                  <a
                    href={sanitizeExternalUrl(getDirectApplicationFormLink(selectedScheme.scheme_name, selectedScheme.application_link, selectedScheme.state))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center space-x-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    <span>{getText('btn_apply', currentLang)}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
