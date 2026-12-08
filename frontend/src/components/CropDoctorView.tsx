'use client';

import React, { useEffect, useState } from 'react';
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
import { getSpeechLocale, getText, pickLocale } from '../lib/translations';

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

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setErrorMsg('Please select a valid JPG, PNG, or WEBP photo.');
      return;
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg('Image size must be between 1 byte and 5 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please upload a crop leaf or Soil Health Card photo first.');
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
      setResult(response);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze image right now.');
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
              <span>Gemini Multimodal Vision</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {getText('tab_crop_doctor', currentLang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              {pickLocale(currentLang, {
                en: 'Upload a diseased crop leaf photo or Soil Health Card to get AI diagnostics, organic/ICAR action steps, and matching subsidy schemes.',
                gu: 'પાકના રોગગ્રસ્ત પાનનો ફોટો અથવા સોઈલ હેલ્થ કાર્ડ અપલોડ કરો અને AI નિદાન, ઉપાયો અને સરકારી સબસિડી મેળવો.',
                hi: 'फसल की रोगग्रस्त पत्ती या मृदा स्वास्थ्य कार्ड की फोटो अपलोड करें और AI जांच, समाधान और संबंधित सरकारी योजनाएं पाएं।',
                mr: 'पिकाच्या रोगट पानाचा फोटो किंवा मृदा आरोग्य पत्रिका (Soil Health Card) अपलोड करा आणि AI निदान, उपाय व शासकीय योजना मिळवा.',
              })}
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="pt-5 space-y-5">
          {/* Scan Mode & Optional Crop Hint */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-7 space-y-1.5">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {pickLocale(currentLang, {
                  en: 'Scan Mode',
                  gu: 'સ્કેન પ્રકાર',
                  hi: 'स्कैन प्रकार',
                  mr: 'तपासणी प्रकार',
                })}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'auto' as const,
                    icon: Sparkles,
                    label: pickLocale(currentLang, { en: 'Auto Detect', gu: 'ઓટો', hi: 'ऑटो', mr: 'आपोआप' }),
                  },
                  {
                    id: 'crop_leaf' as const,
                    icon: Leaf,
                    label: pickLocale(currentLang, { en: 'Crop Leaf', gu: 'પાકનું પાન', hi: 'फसल पत्ती', mr: 'पिकाचे पान' }),
                  },
                  {
                    id: 'soil_health_card' as const,
                    icon: FlaskConical,
                    label: pickLocale(currentLang, { en: 'Soil Card', gu: 'સોઈલ કાર્ડ', hi: 'मृदा कार्ड', mr: 'माती कार्ड' }),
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
                {pickLocale(currentLang, {
                  en: 'Crop / Sample Name (Optional)',
                  gu: 'પાકનું નામ (વૈકલ્પિક)',
                  hi: 'फसल का नाम (वैकल्पिक)',
                  mr: 'पिकाचे नाव (ऐच्छिक)',
                })}
              </label>
              <input
                id="crop-hint-input"
                type="text"
                maxLength={60}
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                placeholder="e.g. Cotton, Tomato, Wheat, Groundnut"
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
                    {selectedFile ? selectedFile.name : 'Choose a clear photo of leaf or Soil Health Card'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG, or WEBP up to 5 MB • Use natural daylight for best leaf accuracy
                  </p>
                </div>
              </div>
              <span className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                Browse Photo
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
                    <span>Analyzing Photo...</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4" />
                    <span>
                      {pickLocale(currentLang, {
                        en: 'Run AI Diagnosis',
                        gu: 'AI તપાસ શરૂ કરો',
                        hi: 'AI जांच शुरू करें',
                        mr: 'AI तपासणी सुरू करा',
                      })}
                    </span>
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
                    {result.analysis_mode === 'soil_health_card' ? 'Soil Health Card' : 'Crop Foliage Diagnosis'}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      SEVERITY_BADGE_CLASS[result.severity] || SEVERITY_BADGE_CLASS.Moderate
                    }`}
                  >
                    Severity: {result.severity}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Confidence: {Math.round(result.confidence_score * 100)}%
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
                  { label: 'Soil pH', val: result.soil_metrics.ph },
                  { label: 'Organic Carbon', val: result.soil_metrics.organic_carbon },
                  { label: 'Nitrogen (N)', val: result.soil_metrics.nitrogen },
                  { label: 'Phosphorus (P)', val: result.soil_metrics.phosphorus },
                  { label: 'Potassium (K)', val: result.soil_metrics.potassium },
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
                  Recommended Field Actions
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
                  Preventive & Soil Care Tips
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
                {pickLocale(currentLang, {
                  en: 'Matching Government Schemes & Insurance Support',
                  gu: 'સંબંધિત સરકારી સબસિડી અને વીમા યોજનાઓ',
                  hi: 'संबंधित सरकारी सब्सिडी और बीमा योजनाएं',
                  mr: 'संबंधित शासकीय अनुदान व पीक विमा योजना',
                })}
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
                          {scheme.department || 'Ministry of Agriculture'}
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
                        <span>Official Portal</span>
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
