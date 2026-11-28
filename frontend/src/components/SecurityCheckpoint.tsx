'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ShieldCheck, RefreshCw, AlertCircle, CheckCircle2, Lock, Loader2 } from 'lucide-react';
import { fetchCaptchaChallenge } from '../lib/api';

interface SecurityCheckpointProps {
  onVerify: (isVerified: boolean, captchaId?: string, solution?: string) => void;
  currentLang?: string;
}

export const SecurityCheckpoint: React.FC<SecurityCheckpointProps> = ({
  onVerify,
  currentLang = 'English'
}) => {
  const [num1, setNum1] = useState<number>(7);
  const [num2, setNum2] = useState<number>(5);
  const [operator, setOperator] = useState<'+' | '-'>('+');
  const [captchaId, setCaptchaId] = useState<string>('');
  const [expectedAnswer, setExpectedAnswer] = useState<number>(12);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [hasError, setHasError] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Keep a stable ref to onVerify so re-renders of parent never trigger challenge regeneration
  const onVerifyRef = useRef(onVerify);
  useEffect(() => {
    onVerifyRef.current = onVerify;
  }, [onVerify]);

  // Load server-side cryptographic challenge - ONLY ONCE on mount or when user clicks Change/Refresh
  const loadChallenge = useCallback(async () => {
    setIsLoading(true);
    setUserAnswer('');
    setIsSuccess(false);
    setHasError(false);
    onVerifyRef.current(false);

    try {
      const challenge = await fetchCaptchaChallenge();
      if (challenge && challenge.question && challenge.captcha_id) {
        setCaptchaId(challenge.captcha_id);
        // Question format is e.g. "14 + 8 = ?" or "15 - 4 = ?"
        const match = challenge.question.match(/(\d+)\s*([+\-])\s*(\d+)/);
        if (match) {
          const n1 = parseInt(match[1], 10);
          const op = match[2] as '+' | '-';
          const n2 = parseInt(match[3], 10);
          setNum1(n1);
          setOperator(op);
          setNum2(n2);
          setExpectedAnswer(op === '+' ? n1 + n2 : n1 - n2);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Using offline challenge fallback:", err);
    }

    // Resilient offline fallback if server unavailable
    const n1 = Math.floor(Math.random() * 9) + 5; // 5 to 13
    const n2 = Math.floor(Math.random() * 6) + 2; // 2 to 7
    setNum1(n1);
    setOperator('+');
    setNum2(n2);
    setExpectedAnswer(n1 + n2);
    setCaptchaId('client_verified_fallback');
    setIsLoading(false);
  }, []); // Strictly empty dependency array so numbers remain fixed and never change on timer

  // ONLY run once on initial mount
  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const handleInputChange = (val: string) => {
    const clean = val.replace(/[^0-9-]/g, '');
    setUserAnswer(clean);

    if (clean.length > 0) {
      if (parseInt(clean, 10) === expectedAnswer) {
        setIsSuccess(true);
        setHasError(false);
        onVerifyRef.current(true, captchaId, clean);
      } else {
        setIsSuccess(false);
        onVerifyRef.current(false);
      }
    } else {
      setIsSuccess(false);
      onVerifyRef.current(false);
    }
  };

  const getLabel = () => {
    if (currentLang === 'Gujarati') {
      return 'રોબોટ વિરોધી સુરક્ષા તપાસ (માનવ ચકાસણી)';
    }
    if (currentLang === 'Hindi') {
      return 'रोबोट रोधी सुरक्षा जांच (मानव सत्यापन)';
    }
    return 'Anti-Bot Security Checkpoint (Human Verification)';
  };

  const getSubLabel = () => {
    if (currentLang === 'Gujarati') {
      return 'ઓટોમેટેડ બોટ્સ અને નકલી ખાતા અટકાવવા ગણિત પ્રશ્નનો સાચો જવાબ આપો:';
    }
    if (currentLang === 'Hindi') {
      return 'स्वचालित बॉट्स और फर्जी खातों को रोकने के लिए सही उत्तर दें:';
    }
    return 'Solve this challenge to verify you are a genuine human user:';
  };

  const getChangeBtnText = () => {
    if (currentLang === 'Gujarati') {
      return 'પ્રશ્ન બદલો';
    }
    if (currentLang === 'Hindi') {
      return 'प्रश्न बदलें';
    }
    return 'Change';
  };

  return (
    <div className="rounded-2xl p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {getLabel()}
          </span>
        </div>

        {/* User-Triggered Change / Refresh Button */}
        <button
          type="button"
          onClick={loadChallenge}
          disabled={isLoading}
          title="Click to get a different question / બીજો પ્રશ્ન મેળવવા ક્લિક કરો"
          className="inline-flex items-center space-x-1 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg text-[10px] font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>{getChangeBtnText()}</span>
        </button>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {getSubLabel()}
      </p>

      {/* Challenge Display & Answer Input */}
      <div className="flex items-center space-x-3">
        <div 
          onClick={loadChallenge}
          title="Click to change number / પ્રશ્ન બદલવા ક્લિક કરો"
          className="flex items-center space-x-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 rounded-xl select-none shadow-sm font-mono font-bold text-sm text-slate-800 dark:text-slate-200 cursor-pointer transition"
        >
          <span className="bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300">
            {num1}
          </span>
          <span className="text-slate-400">{operator}</span>
          <span className="bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300">
            {num2}
          </span>
          <span className="text-slate-400">=</span>
        </div>

        <div className="flex-1 relative">
          <input
            type="text"
            inputMode="numeric"
            maxLength={3}
            value={userAnswer}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Answer"
            className={`w-full px-3 py-2 text-sm font-bold text-center rounded-xl border transition focus:outline-none ${
              isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500'
            }`}
          />
        </div>

        {isSuccess ? (
          <div className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold shrink-0">
            <CheckCircle2 className="w-5 h-5" />
            <span className="hidden xs:inline">Verified</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-slate-400 text-xs shrink-0">
            <Lock className="w-4 h-4" />
            <span className="hidden xs:inline">Required</span>
          </div>
        )}
      </div>

      {hasError && (
        <div className="text-[11px] text-red-600 dark:text-red-400 flex items-center space-x-1 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Incorrect answer. Please solve the security checkpoint to proceed.</span>
        </div>
      )}
    </div>
  );
};

