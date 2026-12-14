'use client';

import React, { useState } from 'react';
import { CenterInfo } from '../lib/types';
import { fetchCenters } from '../lib/api';
import { INDIAN_STATES } from '../lib/fallbackData';
import { getDistrictsForState } from '../lib/stateDistricts';
import { getText } from '../lib/translations';
import { resolveValidDistrict } from '../lib/regionalLocation';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Search, 
  Building
} from 'lucide-react';

interface LocatorViewProps {
  currentLang: string;
  selectedState?: string;
  selectedDistrict?: string;
  onLocationChange?: (state: string, district?: string) => void;
}

export const LocatorView: React.FC<LocatorViewProps> = ({
  currentLang,
  selectedState: syncedStateProp,
  selectedDistrict: syncedDistrictProp,
  onLocationChange,
}) => {
  const [selectedState, setSelectedState] = useState<string>(syncedStateProp || 'Gujarat');
  const [district, setDistrict] = useState<string>(
    resolveValidDistrict(syncedStateProp || 'Gujarat', syncedDistrictProp || 'Rajkot')
  );
  const [pincode, setPincode] = useState<string>('');
  const [centerData, setCenterData] = useState<CenterInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const availableDistricts = getDistrictsForState(selectedState);

  const lastFetchKeyRef = React.useRef<string>('');

  const loadCentersFor = async (
    targetDistrict: string,
    targetPin: string = pincode,
    force: boolean = false
  ) => {
    const fetchKey = `${targetDistrict.toLowerCase()}::${targetPin.trim()}`;
    if (!force && lastFetchKeyRef.current === fetchKey) return;
    lastFetchKeyRef.current = fetchKey;

    setIsLoading(true);
    try {
      const data = await fetchCenters(targetDistrict, targetPin);
      setCenterData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    const nextState = syncedStateProp && INDIAN_STATES.includes(syncedStateProp) ? syncedStateProp : selectedState;
    const nextDist = resolveValidDistrict(nextState, syncedDistrictProp || district);
    if (nextState !== selectedState) setSelectedState(nextState);
    if (nextDist !== district) setDistrict(nextDist);
    loadCentersFor(nextDist, pincode);
  }, [syncedStateProp, syncedDistrictProp]);

  const handleStateChange = (nextState: string) => {
    const nextDist = resolveValidDistrict(nextState, district);
    setSelectedState(nextState);
    setDistrict(nextDist);
    onLocationChange?.(nextState, nextDist);
    loadCentersFor(nextDist, pincode);
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    onLocationChange?.(selectedState, nextDistrict);
    loadCentersFor(nextDistrict, pincode);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await loadCentersFor(district, pincode, true);
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-2xl mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{getText('locator_title', currentLang)}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {getText('locator_desc', currentLang)}
          </p>
        </div>

        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              {getText('loc_state', currentLang)}
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              {getText('loc_district', currentLang)}
            </label>
            <select
              value={district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
            >
              {availableDistricts.map((d) => (
                <option key={d} value={d} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              {getText('loc_pincode', currentLang)}
            </label>
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder={getText('loc_pincode_ph', currentLang)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{getText('locator_search_btn', currentLang)}</span>
            </button>
          </div>
        </form>
      </div>

      {centerData && (
        <div className="space-y-6">
          {/* Krishi Vigyan Kendra (KVK) Card */}
          {centerData.kvk && (
            <div className="bg-gradient-to-tr from-emerald-50/60 via-white to-slate-50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 rounded-2xl p-6 border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
              <div className="flex items-center space-x-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-2">
                <Building className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{getText('kvk_heading', currentLang)}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{centerData.kvk.name}</h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-400 font-semibold mb-3">{centerData.kvk.institution}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-emerald-200/60 dark:border-slate-800">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{centerData.kvk.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <a href={`tel:${centerData.kvk.phone.split('/')[0].trim()}`} className="text-emerald-800 dark:text-emerald-300 font-semibold hover:underline">
                    {centerData.kvk.phone}
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <a href={`mailto:${centerData.kvk.email}`} className="text-emerald-800 dark:text-emerald-300 font-semibold hover:underline">
                    {centerData.kvk.email}
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* CSC / VCE Service Centers */}
          {centerData.csc_centers && centerData.csc_centers.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <span>🏢</span>
                  <span>{getText('csc_heading', currentLang)}</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {centerData.csc_centers.length} {getText('loc_centers_found', currentLang)} {district}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {centerData.csc_centers.map((csc, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                        {csc.type}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-2">{csc.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{csc.address}</p>
                    <p className="text-xs text-emerald-800 dark:text-emerald-400 mt-1 font-medium">{csc.services}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <a
                        href={`tel:${csc.phone}`}
                        className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center space-x-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{csc.phone}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
