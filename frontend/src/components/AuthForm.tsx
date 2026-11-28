'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Smartphone, 
  KeyRound, 
  UserPlus, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Clock,
  ArrowRight,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { sendOtp, verifyOtpLogin, loginWithPassword, registerFarmer } from '../lib/api';
import { getText } from '../lib/translations';
import { SecurityCheckpoint } from './SecurityCheckpoint';

export interface AuthFormProps {
  currentLang: string;
  initialTab?: 'otp' | 'pin' | 'register';
  onSuccess: (user: UserInfo) => void;
  promptMessage?: string;
  onContinueAsGuest?: () => void;
  showHeader?: boolean;
}

export const AuthForm: React.FC<AuthFormProps> = ({
  currentLang,
  initialTab = 'otp',
  onSuccess,
  promptMessage,
  onContinueAsGuest,
  showHeader = false,
}) => {
  const [tab, setTab] = useState<'otp' | 'pin' | 'register'>(initialTab);

  // Anti-bot honeypot field (hidden from genuine users, filled by bots)
  const [botTrap, setBotTrap] = useState('');

  // OTP state
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  // PIN state
  const [pinPhone, setPinPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPin, setRegPin] = useState('');
  const [showRegPin, setShowRegPin] = useState(false);
  const [regState, setRegState] = useState('Gujarat');
  const [regDistrict, setRegDistrict] = useState('Rajkot');
  const [regOtpCode, setRegOtpCode] = useState('');
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regDevOtpHint, setRegDevOtpHint] = useState<string | null>(null);
  const [regCountdown, setRegCountdown] = useState<number>(0);
  const [regCaptchaId, setRegCaptchaId] = useState<string>('');
  const [regCaptchaSol, setRegCaptchaSol] = useState<string>('');

  // UI status state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Anti-Bot Checkpoint
  const [isGuestRobotVerified, setIsGuestRobotVerified] = useState<boolean>(false);
  const [isRegisterRobotVerified, setIsRegisterRobotVerified] = useState<boolean>(false);

  // Cooldown timer tick for OTP resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (regCountdown <= 0) return;
    const timer = setInterval(() => {
      setRegCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [regCountdown]);

  const handleRegisterVerify = useCallback((verified: boolean, id?: string, sol?: string) => {
    setIsRegisterRobotVerified(verified);
    setRegCaptchaId(id || '');
    setRegCaptchaSol(sol || '');
  }, []);

  const handleGuestVerify = useCallback((v: boolean) => {
    setIsGuestRobotVerified(v);
  }, []);

  const validatePhoneInput = (p: string) => {
    const clean = p.replace(/\D/g, '');
    if (clean.length !== 10) {
      return "Please enter a valid 10-digit mobile number.";
    }
    if (!/^[6-9]/.test(clean)) {
      return "Indian mobile numbers must start with 6, 7, 8, or 9.";
    }
    if (/^(\d)\1{9}$/.test(clean)) {
      return "Repetitive dummy numbers (e.g. 0000000000 or 9999999999) are not allowed.";
    }
    return null;
  };

  const handleSendOtp = async () => {
    const phoneErr = validatePhoneInput(phone);
    if (phoneErr) {
      setErrorMessage(phoneErr);
      return;
    }
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      const res = await sendOtp(phone, undefined, undefined, undefined, botTrap);
      setOtpSent(true);
      setCountdown(res?.expires_in || 60);
      const code = res?.otp || '';
      if (code) {
        setDevOtpHint(code);
        setOtpCode(code);
      }
      setSuccessMessage(res?.message || getText('auth_otp_sent', currentLang) || "OTP sent successfully!");
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      setErrorMessage("Please enter the 4-digit OTP code.");
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await verifyOtpLogin(phone, otpCode, botTrap);
      setSuccessMessage(`Welcome back, ${res?.user?.full_name || 'Farmer'}!`);
      setTimeout(() => {
        onSuccess(res.user);
      }, 450);
    } catch (err: any) {
      setErrorMessage(err?.message || "Invalid or expired OTP code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const phoneErr = validatePhoneInput(pinPhone);
    if (phoneErr) {
      setErrorMessage(phoneErr);
      return;
    }
    if (!pin || pin.trim().length < 4) {
      setErrorMessage("Please enter your 4+ character Secret PIN.");
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await loginWithPassword(pinPhone, pin.trim(), botTrap);
      setSuccessMessage(`Welcome back, ${res?.user?.full_name || 'Farmer'}!`);
      setTimeout(() => {
        onSuccess(res.user);
      }, 450);
    } catch (err: any) {
      setErrorMessage(err?.message || "Invalid mobile number or secret PIN.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRegOtp = async () => {
    const phoneErr = validatePhoneInput(regPhone);
    if (phoneErr) {
      setErrorMessage(phoneErr);
      return;
    }
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      const res = await sendOtp(regPhone, undefined, regCaptchaId || undefined, regCaptchaSol || undefined, botTrap);
      setRegOtpSent(true);
      setRegCountdown(res?.expires_in || 60);
      const code = res?.otp || '';
      if (code) {
        setRegDevOtpHint(code);
        setRegOtpCode(code);
      }
      setSuccessMessage(res?.message || getText('auth_otp_sent', currentLang) || "OTP sent successfully!");
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to send OTP. Please check your details and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || regName.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    const phoneErr = validatePhoneInput(regPhone);
    if (phoneErr) {
      setErrorMessage(phoneErr);
      return;
    }
    const cleanRegPin = regPin.trim();
    if (cleanRegPin.length < 4) {
      setErrorMessage("Please create a Secret PIN of at least 4 characters.");
      return;
    }
    if (/^(\d)\1+$/.test(cleanRegPin)) {
      setErrorMessage("Please choose a stronger Secret PIN (avoid all identical digits like 0000 or 1111).");
      return;
    }
    if (!isRegisterRobotVerified || !regCaptchaId || !regCaptchaSol) {
      setErrorMessage("Please solve the Anti-Bot Security Checkpoint first.");
      return;
    }
    if (!regOtpCode || regOtpCode.trim().length < 4) {
      setErrorMessage("Please enter the 4-digit verification OTP.");
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await registerFarmer({
        phone_number: regPhone,
        full_name: regName.trim(),
        password: cleanRegPin,
        state: regState,
        district: regDistrict,
        otp_code: regOtpCode,
        captcha_id: regCaptchaId,
        captcha_solution: regCaptchaSol,
        bot_trap: botTrap
      });
      setSuccessMessage(`Registration successful! Welcome, ${res?.user?.full_name || regName}!`);
      setTimeout(() => {
        onSuccess(res.user);
      }, 450);
    } catch (err: any) {
      setErrorMessage(err?.message || "Registration verification failed. Please check your OTP & Security Checkpoint.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      {showHeader && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 dark:from-slate-900 dark:to-emerald-950 px-6 py-5 text-white border-b border-emerald-700/50 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-300" />
            <div>
              <h2 className="text-base font-bold">
                {getText('auth_modal_title', currentLang)}
              </h2>
              <p className="text-2xs text-emerald-100 dark:text-gray-400">
                Sign in to save your profile, generate PDF kits, and get alerts
              </p>
            </div>
          </div>
        </div>
      )}

      {promptMessage && (
        <div className="mx-6 mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-900 dark:text-amber-300 flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{promptMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/50 p-1">
        <button
          type="button"
          onClick={() => { setTab('otp'); setErrorMessage(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            tab === 'otp'
              ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-2xs'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
          }`}
        >
          {getText('auth_tab_otp', currentLang)}
        </button>
        <button
          type="button"
          onClick={() => { setTab('pin'); setErrorMessage(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            tab === 'pin'
              ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-2xs'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
          }`}
        >
          {getText('auth_tab_pin', currentLang)}
        </button>
        <button
          type="button"
          onClick={() => { setTab('register'); setErrorMessage(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            tab === 'register'
              ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-2xs'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
          }`}
        >
          {getText('auth_tab_register', currentLang)}
        </button>
      </div>

      {/* Error & Success Alerts */}
      <div className="px-6 pt-4">
        {errorMessage && (
          <div className="p-3 mb-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3 mb-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}
      </div>

      {/* Tab 1: OTP Login */}
      {tab === 'otp' && (
        <div className="p-6 pt-2 space-y-4">
          <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
            <input
              type="text"
              name="bot_trap_field"
              tabIndex={-1}
              value={botTrap}
              onChange={(e) => setBotTrap(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {getText('auth_phone', currentLang)}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex flex-1 min-w-0 space-x-2">
                <span className="inline-flex items-center px-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs font-semibold shrink-0">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={getText('auth_phone_placeholder', currentLang)}
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={isLoading || phone.length < 10 || countdown > 0}
                className="w-full sm:w-auto px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition whitespace-nowrap shadow-xs cursor-pointer shrink-0"
              >
                {isLoading && !otpSent ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : countdown > 0 ? (
                  `Wait (${countdown}s)`
                ) : otpSent ? (
                  getText('auth_btn_resend_otp', currentLang)
                ) : (
                  getText('auth_btn_get_otp', currentLang)
                )}
              </button>
            </div>
          </div>

          {otpSent && (
            <div className="p-4 bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
                <span className="font-semibold flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Enter 4-Digit Verification Code</span>
                </span>
                {devOtpHint && (
                  <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-900/80 text-emerald-900 dark:text-emerald-200 font-bold">
                    {getText('auth_otp_demo_hint', currentLang)} {devOtpHint}
                  </span>
                )}
              </div>
              <input
                type="text"
                maxLength={4}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="• • • •"
                className="w-full text-center tracking-widest text-xl font-bold py-2 border border-emerald-300 dark:border-emerald-800 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isLoading || otpCode.length < 4}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 text-white text-xs font-bold rounded-xl transition shadow-md disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : getText('auth_btn_verify_login', currentLang)}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: PIN Login */}
      {tab === 'pin' && (
        <form onSubmit={handlePinLogin} className="p-6 pt-2 space-y-4">
          <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
            <input
              type="text"
              name="bot_trap_field"
              tabIndex={-1}
              value={botTrap}
              onChange={(e) => setBotTrap(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {getText('auth_phone', currentLang)}
            </label>
            <div className="flex space-x-2">
              <span className="inline-flex items-center px-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs font-semibold shrink-0">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                value={pinPhone}
                onChange={(e) => setPinPhone(e.target.value.replace(/\D/g, ''))}
                placeholder={getText('auth_phone_placeholder', currentLang)}
                className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Farmer Secret PIN / Password
            </label>
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                maxLength={32}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter your secret PIN"
                autoComplete="current-password"
                className="w-full px-3 py-2 pr-10 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowPin((p) => !p)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || pinPhone.length < 10 || pin.length < 4}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 text-white text-xs font-bold rounded-xl transition shadow-md disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : getText('auth_btn_login', currentLang)}
          </button>
        </form>
      )}

      {/* Tab 3: Register */}
      {tab === 'register' && (
        <form onSubmit={handleRegister} className="p-6 pt-2 space-y-3.5">
          <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
            <input
              type="text"
              name="bot_trap_field"
              tabIndex={-1}
              value={botTrap}
              onChange={(e) => setBotTrap(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Farmer Full Name (ખેડૂતનું પૂરું નામ) *
            </label>
            <input
              type="text"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="e.g. Rameshbhai Patel"
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Mobile Number (મોબાઈલ નંબર) *
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex flex-1 min-w-0 space-x-2">
                <span className="inline-flex items-center px-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs font-semibold shrink-0">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={getText('auth_phone_placeholder', currentLang)}
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                onClick={handleSendRegOtp}
                disabled={isLoading || regPhone.length < 10 || regCountdown > 0}
                className="w-full sm:w-auto px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition whitespace-nowrap shadow-xs cursor-pointer shrink-0"
              >
                {isLoading && !regOtpSent ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : regCountdown > 0 ? (
                  `Wait (${regCountdown}s)`
                ) : regOtpSent ? (
                  getText('auth_btn_resend_otp', currentLang)
                ) : (
                  getText('auth_btn_get_otp', currentLang)
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                State (રાજ્ય)
              </label>
              <select
                value={regState}
                onChange={(e) => setRegState(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="Gujarat">Gujarat</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Punjab">Punjab</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                District (જિલ્લો)
              </label>
              <input
                type="text"
                value={regDistrict}
                onChange={(e) => setRegDistrict(e.target.value)}
                placeholder="e.g. Rajkot"
                className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Create Secret PIN (Min 4 chars) *
              </label>
              {regPin.length > 0 && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  /^(\d)\1+$/.test(regPin.trim()) || regPin.trim().length < 4
                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    : regPin.trim().length >= 6
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                }`}>
                  {/^(\d)\1+$/.test(regPin.trim()) || regPin.trim().length < 4
                    ? 'Weak PIN'
                    : regPin.trim().length >= 6
                    ? 'Strong PIN'
                    : 'Good PIN'}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showRegPin ? 'text' : 'password'}
                maxLength={32}
                value={regPin}
                onChange={(e) => setRegPin(e.target.value)}
                placeholder="e.g. 4829 or passphrase"
                autoComplete="new-password"
                className="w-full px-3 py-2 pr-10 text-sm border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowRegPin((p) => !p)}
                aria-label={showRegPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showRegPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Security Checkpoint */}
          <div className="pt-1">
            <SecurityCheckpoint
              currentLang={currentLang}
              onVerify={handleRegisterVerify}
            />
          </div>

          {/* OTP Code Input */}
          <div className="pt-1">
            <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300 mb-1">
              <span className="font-semibold">Verification OTP *</span>
              {regDevOtpHint && (
                <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-bold">
                  {getText('auth_otp_demo_hint', currentLang)} {regDevOtpHint}
                </span>
              )}
            </div>
            <input
              type="text"
              maxLength={4}
              value={regOtpCode}
              onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 4-digit OTP sent to mobile"
              className="w-full text-center tracking-widest text-lg font-bold py-2 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !regName.trim() || regPhone.length < 10 || regPin.trim().length < 4 || regOtpCode.length < 4 || !isRegisterRobotVerified}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 text-white text-xs font-bold rounded-xl transition shadow-md disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : getText('auth_btn_register', currentLang)}
          </button>

          <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>Protected by HMAC-SHA256 Signed Tokens &amp; PBKDF2 Encryption</span>
          </div>
        </form>
      )}

      {/* Guest Mode Gate Option */}
      {onContinueAsGuest && (
        <div className="p-4 bg-gray-50/70 dark:bg-slate-900/60 border-t border-gray-100 dark:border-slate-800 text-center space-y-2">
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
          >
            <span>Explore Dashboard Directly 🌾</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <p className="text-[11px] text-slate-500">
            Explore 929+ schemes, i-Khedut Gujarat portal, and live mandi rates without login.
          </p>
        </div>
      )}
    </div>
  );
};

