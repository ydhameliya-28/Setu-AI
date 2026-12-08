'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ScanLine,
  Upload,
  Leaf,
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Volume2,
  Loader2,
  PhoneCall,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { analyzeCropOrSoil } from '../lib/api';
import { CropSoilAnalysisResponse } from '../lib/types';
import { getDirectApplicationFormLink, sanitizeExternalUrl } from '../lib/schemeLinks';
import { getSpeechLocale, getText } from '../lib/translations';

interface CropDoctorViewProps {
  currentLang: string;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const SEVERITY_BADGE_CLASS: Record<string, string> = {
  Healthy: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
  Low: 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-700',
  Moderate: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  High: 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
};

export const CropDoctorView: React.FC<CropDoctorViewProps> = ({ currentLang }) => {
  const [mode, setMode] = useState<'auto' | 'crop_leaf' | 'soil_health_card'>('auto');
  const [cropHint, setCropHint] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropSoilAnalysisResponse | null>(null);
  const lastAnalyzedLangRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!selectedFile || !result || lastAnalyzedLangRef.current === currentLang) return;
    let cancelled = false;
    setIsAnalyzing(true);
    setErrorMsg(null);
    analyzeCropOrSoil(selectedFile, {
      mode,
      language: currentLang,
      crop_hint: cropHint,
    })
      .then((response) => {
        if (!cancelled) {
          lastAnalyzedLangRef.current = currentLang;
          setResult(response);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : getText('cd_err_generic', currentLang));
        }
      })
      .finally(() => {
        if (!cancelled) setIsAnalyzing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentLang, selectedFile, result, mode, cropHint]);

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setErrorMsg(getText('cd_err_type', currentLang));
      return;
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(getText('cd_err_size', currentLang));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    lastAnalyzedLangRef.current = null;
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg(getText('cd_err_nofile', currentLang));
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const response = await analyzeCropOrSoil(selectedFile, {
        mode,
        language: currentLang,
        crop_hint: cropHint,
      });
      lastAnalyzedLangRef.current = currentLang;
      setResult(response);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : getText('cd_err_generic', currentLang));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const speakDiagnosis = () => {
    if (!result || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const text = `${result.crop_or_sample_name}. ${result.condition_detected}. ${result.summary}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLocale(currentLang);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      {/* Header & Upload Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <ScanLine className="w-4 h-4" />
              <span>{getText('cd_vision_tag', currentLang)}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {getText('tab_crop_doctor', currentLang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              {getText('cd_desc', currentLang)}
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="pt-5 space-y-5">
          {/* Scan Mode & Optional Crop Hint */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-7 space-y-1.5">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {getText('cd_mode_label', currentLang)}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'auto' as const,
                    icon: Sparkles,
                    label: getText('cd_mode_auto', currentLang),
                  },
                  {
                    id: 'crop_leaf' as const,
                    icon: Leaf,
                    label: getText('cd_mode_leaf', currentLang),
                  },
                  {
                    id: 'soil_health_card' as const,
                    icon: FlaskConical,
                    label: getText('cd_mode_soil', currentLang),
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 space-y-1.5">
              <label
                htmlFor="crop-hint-input"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
              >
                {getText('cd_crop_label', currentLang)}
              </label>
              <input
                id="crop-hint-input"
                type="text"
                maxLength={60}
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                placeholder={getText('cd_crop_placeholder', currentLang)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Image Upload Box */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <label className="md:col-span-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border-2 border-dashed border-emerald-400/70 dark:border-emerald-700 bg-slate-50/80 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-slate-800/70 cursor-pointer transition">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedFile ? selectedFile.name : getText('cd_upload_prompt', currentLang)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getText('cd_upload_hint', currentLang)}
                  </p>
                </div>
              </div>
              <span className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                {getText('cd_browse', currentLang)}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            <div className="md:col-span-4 flex flex-col gap-3">
              {previewUrl && (
                <div className="relative h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={previewUrl}
                    alt="Selected crop or soil card sample"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isAnalyzing || !selectedFile}
                className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-bold shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{getText('cd_analyzing', currentLang)}</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4" />
                    <span>{getText('cd_run_btn', currentLang)}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center space-x-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>
      </div>

      {/* Diagnostic Output & Linked Schemes */}
      {result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {result.analysis_mode === 'soil_health_card'
                      ? getText('cd_tag_soil', currentLang)
                      : getText('cd_tag_leaf', currentLang)}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      SEVERITY_BADGE_CLASS[result.severity] || SEVERITY_BADGE_CLASS.Moderate
                    }`}
                  >
                    {getText('cd_severity_label', currentLang)}:{' '}
                    {getText(`sev_${result.severity.toLowerCase()}`, currentLang)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {getText('cd_confidence_label', currentLang)}: {Math.round(result.confidence_score * 100)}%
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {result.crop_or_sample_name}: {result.condition_detected}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={speakDiagnosis}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer transition"
              >
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{getText('chat_speak_btn', currentLang)}</span>
              </button>
            </div>

            {/* Soil Health Card Metrics Grid (when applicable) */}
            {result.soil_metrics && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: getText('cd_soil_ph', currentLang), val: result.soil_metrics.ph },
                  { label: getText('cd_soil_oc', currentLang), val: result.soil_metrics.organic_carbon },
                  { label: getText('cd_soil_n', currentLang), val: result.soil_metrics.nitrogen },
                  { label: getText('cd_soil_p', currentLang), val: result.soil_metrics.phosphorus },
                  { label: getText('cd_soil_k', currentLang), val: result.soil_metrics.potassium },
                ]
                  .filter((m) => m.val)
                  .map((m) => (
                    <div
                      key={m.label}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                        {m.label}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                        {m.val}
                      </span>
                    </div>
                  ))}
              </div>
            )}

            {/* Action Steps & Preventive Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {getText('cd_actions_title', currentLang)}
                </h4>
                <ul className="space-y-2">
                  {result.action_steps.map((step, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {getText('cd_preventive_title', currentLang)}
                </h4>
                <ul className="space-y-2">
                  {result.preventive_tips.map((tip, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start space-x-2">
                      <ShieldCheck className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Matched Official Subsidies & Helpline */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {getText('cd_schemes_title', currentLang)}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.recommended_schemes.map((scheme) => {
                  const href = sanitizeExternalUrl(
                    getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link || undefined)
                  );
                  return (
                    <div
                      key={scheme.scheme_name}
                      className="p-4 rounded-xl bg-[#fafaf9] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {scheme.department || getText('cd_default_dept', currentLang)}
                        </p>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                          {scheme.scheme_name}
                        </h5>
                        {scheme.benefit_summary && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {scheme.benefit_summary}
                          </p>
                        )}
                      </div>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        <span>{getText('cd_official_portal', currentLang)}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
              <span>{result.helpline_note}</span>
              <a
                href="tel:18001801551"
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 font-bold shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5 text-amber-600" />
                <span>1800-180-1551</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
