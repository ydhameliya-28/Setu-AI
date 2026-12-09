'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ScanLine,
  Upload,
  Camera,
  RefreshCw,
  X,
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
const MAX_CAPTURE_DIM = 1600;

async function optimizeImageForUpload(file: File): Promise<File> {
  // Fast-path small supported files directly; re-encode oversized mobile camera photos cleanly
  if (file.size > 0 && file.size <= 3_500_000 && ALLOWED_MIME_TYPES.has(file.type)) {
    return file;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image'));
      el.src = objectUrl;
    });
    const scale = Math.min(1, MAX_CAPTURE_DIM / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.86)
    );
    if (!blob) return file;
    const baseName = (file.name || 'crop_photo').replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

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
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropSoilAnalysisResponse | null>(null);
  const lastAnalyzedLangRef = useRef<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isCameraOpen || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    videoRef.current.play().catch(() => {
      // autoplay handled by muted + playsInline attributes
    });
  }, [isCameraOpen, facingMode]);

  const runDiagnosisForFile = async (file: File) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const response = await analyzeCropOrSoil(file, {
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

  const handleFilePick = async (file: File | null, autoRun: boolean = false) => {
    setErrorMsg(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg(getText('cd_err_type', currentLang));
      return;
    }

    setIsOptimizing(true);
    let readyFile = file;
    try {
      readyFile = await optimizeImageForUpload(file);
    } finally {
      setIsOptimizing(false);
    }

    if (!ALLOWED_MIME_TYPES.has(readyFile.type)) {
      setErrorMsg(getText('cd_err_type', currentLang));
      return;
    }
    if (readyFile.size === 0 || readyFile.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(getText('cd_err_size', currentLang));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(readyFile);
    setPreviewUrl(URL.createObjectURL(readyFile));
    setResult(null);
    lastAnalyzedLangRef.current = null;

    if (autoRun) {
      await runDiagnosisForFile(readyFile);
    }
  };

  const openLiveCamera = async (targetFacing: 'environment' | 'user' = facingMode) => {
    setErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(getText('cd_cam_err', currentLang));
      return;
    }
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setFacingMode(targetFacing);
      setIsCameraOpen(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setIsCameraOpen(false);
      setErrorMsg(getText('cd_cam_err', currentLang));
    }
  };

  const handleFlipCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    openLiveCamera(next);
  };

  const captureFromLiveCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const scale = Math.min(1, MAX_CAPTURE_DIM / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      async (blob) => {
        stopCameraStream();
        if (!blob) return;
        const capturedFile = new File([blob], `crop_live_${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        await handleFilePick(capturedFile, true);
      },
      'image/jpeg',
      0.88
    );
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg(getText('cd_err_nofile', currentLang));
      return;
    }
    await runDiagnosisForFile(selectedFile);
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

          {/* Live Camera Viewfinder (Mobile & Desktop WebRTC) */}
          {isCameraOpen && (
            <div className="rounded-2xl overflow-hidden border-2 border-emerald-500/80 bg-slate-950 shadow-lg">
              <div className="relative bg-black flex items-center justify-center max-h-[380px] overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-[380px] object-cover"
                />
                <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-medium backdrop-blur-sm border border-white/15">
                    {getText('cd_cam_guide', currentLang)}
                  </span>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    aria-label={getText('cd_cam_cancel', currentLang)}
                    className="pointer-events-auto p-2 rounded-full bg-slate-950/80 hover:bg-rose-600 text-white border border-white/20 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3 sm:p-4 bg-slate-900 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center space-x-1.5 border border-slate-700 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{getText('cd_flip_cam', currentLang)}</span>
                </button>

                <button
                  type="button"
                  onClick={captureFromLiveCamera}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-md shadow-emerald-600/30 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{getText('cd_capture_btn', currentLang)}</span>
                </button>
              </div>
            </div>
          )}

          {/* Image Capture & Upload Box */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 flex flex-col gap-3 p-4 sm:p-5 rounded-2xl border-2 border-dashed border-emerald-400/70 dark:border-emerald-700 bg-slate-50/80 dark:bg-slate-800/40 transition">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  {isOptimizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {isOptimizing
                      ? getText('cd_compressing', currentLang)
                      : selectedFile
                      ? selectedFile.name
                      : getText('cd_upload_prompt', currentLang)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getText('cd_upload_hint', currentLang)}
                  </p>
                </div>
              </div>

              {/* Mobile-First Action Buttons: Live Camera, Phone Camera (capture=environment), Browse Photo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openLiveCamera('environment')}
                  disabled={isAnalyzing || isOptimizing}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>{getText('cd_take_photo', currentLang)}</span>
                </button>

                <label className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-center space-x-2 cursor-pointer transition">
                  <ScanLine className="w-4 h-4 shrink-0" />
                  <span>{getText('cd_native_cam', currentLang)}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      e.target.value = '';
                      handleFilePick(f, true);
                    }}
                    className="hidden"
                  />
                </label>

                <label className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center space-x-2 cursor-pointer transition">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>{getText('cd_browse', currentLang)}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      e.target.value = '';
                      handleFilePick(f, false);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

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
