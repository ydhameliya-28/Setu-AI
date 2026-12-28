'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MandiData, WeatherAdvisory } from '../lib/types';
import { 
  fetchMandiRates, 
  fetchWeatherAdvisory, 
  fetchMandiStates, 
  fetchMandiDistricts 
} from '../lib/api';
import { getText } from '../lib/translations';
import { INDIAN_STATES } from '../lib/fallbackData';
import { SITE_URL, buildWhatsAppShareUrl } from '../lib/schemeLinks';
import { getApmcSlug, toSlug } from '../lib/seoSlugs';
import { 
  TrendingUp, 
  TrendingDown, 
  CloudRain, 
  Thermometer, 
  Droplets, 
  ShieldAlert, 
  RefreshCw,
  Building,
  MapPin,
  Store,
  Clock,
  Share2
} from 'lucide-react';

interface MandiViewProps {
  currentLang: string;
  selectedState?: string;
  selectedDistrict?: string;
  onLocationChange?: (state: string, district?: string) => void;
}

const stripParenState = (cityName: string) =>
  cityName.replace(/\s*\([^)]*\)/g, '').trim();

export const MandiView: React.FC<MandiViewProps> = ({
  currentLang,
  selectedState: syncedStateProp,
  selectedDistrict: syncedDistrictProp,
  onLocationChange,
}) => {
  // Cascading Selection: 1. State -> 2. City / APMC Yard
  const [selectedState, setSelectedState] = useState<string>(syncedStateProp || 'Gujarat');
  const [statesList, setStatesList] = useState<string[]>([...INDIAN_STATES]);
  
  const [selectedCity, setSelectedCity] = useState<string>(syncedDistrictProp || 'Rajkot');
  const [citiesList, setCitiesList] = useState<string[]>([
    'Rajkot', 'Gondal', 'Ahmedabad', 'Surat', 'Vadodara', 'Amreli', 'Bhavnagar',
    'Jamnagar', 'Junagadh', 'Mehsana', 'Unjha', 'Dahod', 'Anand', 'Patan'
  ]);

  const [mandiData, setMandiData] = useState<MandiData | null>(null);
  const [weather, setWeather] = useState<WeatherAdvisory | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingCities, setIsLoadingCities] = useState<boolean>(false);
  const preferredCityRef = React.useRef<string>(syncedDistrictProp || 'Rajkot');

  // 1. Load states & keep synchronized with parent regional State/District props
  useEffect(() => {
    fetchMandiStates().then((res) => {
      if (res && res.length > 0) {
        setStatesList(res);
      }
    });
  }, []);

  useEffect(() => {
    if (syncedDistrictProp) {
      preferredCityRef.current = syncedDistrictProp;
    }
    if (syncedStateProp && syncedStateProp !== selectedState) {
      setSelectedState(syncedStateProp);
    } else if (syncedDistrictProp && citiesList.length > 0) {
      const targetClean = stripParenState(syncedDistrictProp).toLowerCase();
      const matched = citiesList.find(
        (d) =>
          d.toLowerCase() === syncedDistrictProp.toLowerCase() ||
          stripParenState(d).toLowerCase() === targetClean
      );
      if (matched && matched !== selectedCity) {
        setSelectedCity(matched);
        loadMandiAndWeather(matched);
      }
    }
  }, [syncedStateProp, syncedDistrictProp]);

  // 2. When selectedState changes, fetch cities for that State & resolve best matching district
  useEffect(() => {
    let isCancelled = false;
    setIsLoadingCities(true);

    fetchMandiDistricts(selectedState).then((districts) => {
      if (isCancelled) return;
      setIsLoadingCities(false);

      if (districts && districts.length > 0) {
        setCitiesList(districts);
        const pref = preferredCityRef.current || selectedCity;
        const prefClean = stripParenState(pref).toLowerCase();
        const matched = districts.find(
          (d) =>
            d.toLowerCase() === pref.toLowerCase() ||
            stripParenState(d).toLowerCase() === prefClean ||
            d.toLowerCase().startsWith(prefClean)
        );

        const nextCity = matched || districts[0];
        setSelectedCity(nextCity);
        loadMandiAndWeather(nextCity);
      }
    }).catch(() => {
      if (!isCancelled) setIsLoadingCities(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [selectedState]);

  // 3. Load Mandi rates & PMFBY Weather for the active city
  const loadMandiAndWeather = async (targetCity: string, forceRefresh: boolean = false) => {
    setIsLoading(true);
    try {
      const [mandiRes, weatherRes] = await Promise.all([
        fetchMandiRates(targetCity, forceRefresh),
        fetchWeatherAdvisory(targetCity, forceRefresh)
      ]);
      setMandiData(mandiRes);
      setWeather(weatherRes);
    } catch (err) {
      console.error("Error loading mandi/weather data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStateChange = (newState: string) => {
    preferredCityRef.current = '';
    setSelectedState(newState);
    onLocationChange?.(newState);
  };

  const handleCityChange = (newCity: string) => {
    preferredCityRef.current = newCity;
    setSelectedCity(newCity);
    onLocationChange?.(selectedState, stripParenState(newCity));
    loadMandiAndWeather(newCity);
  };

  const handleRefresh = () => {
    loadMandiAndWeather(selectedCity, true);
  };

  // Helper to format clean city display without parentheses
  const formatCityLabel = (cityName: string): string => {
    const cleaned = cityName.replace(/\s*\([^)]*\)/g, '').trim();
    return `${cleaned} ${getText('mandi_yard_word', currentLang)}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card with State & City Selectors */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Title & Description */}
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <Store className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {getText('mandi_title', currentLang)}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              {getText('mandi_desc', currentLang)}
            </p>
          </div>

          {/* Cascading State & City Dropdowns */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Step 1: Select State */}
            <div className="relative min-w-[170px]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                {getText('mandi_step_state', currentLang)}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3 top-3 pointer-events-none" />
                <select
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-8 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer"
                >
                  {statesList.map((st) => (
                    <option 
                      key={st} 
                      value={st}
                      className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1"
                    >
                      {st}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 dark:text-slate-400">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Step 2: Select City / APMC Yard */}
            <div className="relative min-w-[210px]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1 flex items-center justify-between">
                <span>{getText('mandi_step_city', currentLang)}</span>
                {isLoadingCities && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 animate-pulse lowercase font-normal">
                    loading...
                  </span>
                )}
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3 top-3 pointer-events-none" />
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  disabled={isLoadingCities}
                  className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-8 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:outline-none transition cursor-pointer disabled:opacity-60"
                >
                  {citiesList.map((c) => (
                    <option 
                      key={c} 
                      value={c}
                      className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-1"
                    >
                      {formatCityLabel(c)}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 dark:text-slate-400">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Refresh Button */}
            <div className="self-end pt-1 sm:pt-0">
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="w-full sm:w-auto p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-xl border border-slate-200 dark:border-slate-700 transition cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1.5"
                title="Refresh Live Commodity Rates"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="sm:hidden text-xs font-semibold">{getText('mandi_refresh', currentLang)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Yard Indicator Breadcrumb */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <MapPin className="w-3 h-3" />
              <span>{selectedState}</span>
            </span>
            <span className="text-slate-400">›</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {mandiData?.apmc_name || formatCityLabel(selectedCity)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="flex items-center space-x-1 text-[11px]">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{(mandiData?.arrival_date || mandiData?.date) ? `${getText('mandi_updated', currentLang)} ${mandiData.arrival_date || mandiData.date}` : getText('mandi_today', currentLang)}</span>
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px] bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
              {getText('mandi_enam', currentLang)}
            </span>
            <a
              href={buildWhatsAppShareUrl(
                `📊 Check live ${selectedCity} (${selectedState}) APMC Mandi crop prices & PMFBY weather advisory on Setu AI:\n${SITE_URL}/mandi/${getApmcSlug(selectedCity)}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-[11px] font-bold bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-800 dark:text-emerald-300 border border-[#25D366]/40 px-2.5 py-0.5 rounded-full transition"
            >
              <Share2 className="w-3 h-3 text-[#25D366]" />
              <span>{getText('mandi_share', currentLang)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && !weather && !mandiData && (
        <div className="space-y-4 animate-pulse">
          <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
          <div className="h-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
      )}

      {/* Weather Risk Advisory Card */}
      {weather && (
        <div
          id="live-weather-advisory"
          className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md overflow-hidden relative"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold text-blue-200 uppercase tracking-wider mb-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>{getText('weather_title', currentLang)}</span>
                <span>•</span>
                <span>{weather.district} ({selectedState})</span>
              </div>
              <h3 className="text-xl font-bold mb-2">
                {weather.condition} • {getText('mandi_cond_suffix', currentLang)} ({weather.temp_c}°C)
              </h3>
              <p className="text-sm text-blue-100 max-w-2xl leading-relaxed">
                {currentLang === 'Gujarati'
                  ? weather.pmfby_advisory_gu
                  : currentLang === 'Hindi'
                  ? weather.pmfby_advisory_hi
                  : weather.pmfby_advisory_en}
              </p>
            </div>

            {/* Weather Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-2 rounded-xl text-center">
                <Thermometer className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                <span className="block text-base font-bold">{weather.temp_c}°C</span>
                <span className="text-[10px] text-white/70">{getText('mandi_temp', currentLang)}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-2 rounded-xl text-center">
                <Droplets className="w-4 h-4 text-blue-300 mx-auto mb-1" />
                <span className="block text-base font-bold">{weather.humidity_pct}%</span>
                <span className="text-[10px] text-white/70">{getText('mandi_humidity', currentLang)}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-2 rounded-xl text-center">
                <CloudRain className="w-4 h-4 text-teal-300 mx-auto mb-1" />
                <span className="block text-base font-bold">{weather.rain_probability_pct}%</span>
                <span className="text-[10px] text-white/70">{getText('mandi_rain', currentLang)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Commodity Rates Table */}
      {mandiData && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Building className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{mandiData.apmc_name}</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {getText('mandi_showing_tpl', currentLang).replace('{count}', String(mandiData.commodities?.length || 0))}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/40 dark:bg-slate-800/30">
                  <th className="py-3.5 px-4 sm:px-6">{getText('mandi_col_crop', currentLang)}</th>
                  <th className="py-3.5 px-4">{getText('mandi_col_20kg', currentLang)}</th>
                  <th className="py-3.5 px-4">{getText('mandi_col_quintal', currentLang)}</th>
                  <th className="py-3.5 px-4">{getText('mandi_col_trend', currentLang)}</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">{getText('mandi_col_arrivals', currentLang)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {mandiData.commodities.map((item, idx) => {
                  const isUp = item.trend === 'up';
                  const cropName =
                    currentLang === 'Gujarati'
                      ? item.crop_gu
                      : currentLang === 'Hindi' || currentLang === 'Marathi'
                      ? item.crop_hi
                      : item.crop_en;

                  return (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="py-4 px-4 sm:px-6 font-bold text-slate-900 dark:text-white">
                        {cropName}
                        <span className="block text-xs font-normal text-slate-400 dark:text-slate-500">
                          {item.crop_en}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-bold text-emerald-900 dark:text-emerald-300">
                        ₹{item.modal_price_20kg}
                        <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                          {getText('mandi_range', currentLang)}: ₹{item.min_price_20kg} - ₹{item.max_price_20kg}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-semibold text-slate-700 dark:text-slate-300">
                        ₹{item.price_per_quintal.toLocaleString('en-IN')}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            isUp
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                          <span>{item.change}</span>
                        </span>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right font-medium text-slate-600 dark:text-slate-400">
                        {item.arrivals_quintal.toLocaleString('en-IN')} Qtl
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Crawlable APMC Market Yard SEO Links */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          <span className="text-slate-500 dark:text-slate-400">Direct APMC Pages:</span>
          <Link
            href={`/mandi/${getApmcSlug(selectedCity)}`}
            className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:underline"
          >
            {selectedCity} APMC Bhav →
          </Link>
          <Link
            href={`/mandi/${toSlug(selectedState)}`}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700"
          >
            All {selectedState} Mandis
          </Link>
          <Link href="/mandi/rajkot-apmc-bhav" className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Rajkot APMC
          </Link>
          <Link href="/mandi/unjha-jeera-bhav" className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Unjha Jeera Bhav
          </Link>
          <Link href="/mandi/gondal-apmc-bhav" className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Gondal APMC
          </Link>
          <Link href="/mandi/surat-apmc-bhav" className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-700">
            Surat APMC
          </Link>
        </div>
        <Link
          href={`/schemes/${toSlug(selectedState)}`}
          className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          View {selectedState} Schemes →
        </Link>
      </div>
    </div>
  );
};
