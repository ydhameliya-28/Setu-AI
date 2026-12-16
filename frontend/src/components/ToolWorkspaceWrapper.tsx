'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Moon, Sun, UserCheck, LogIn } from 'lucide-react';
import { getText } from '../lib/translations';
import { useSetuWorkspace } from '../lib/useSetuWorkspace';
import { INDIAN_STATES } from '../lib/fallbackData';
import { LanguageSelector } from './LanguageSelector';

const ProfileForm = dynamic(() => import('./ProfileForm').then((m) => m.ProfileForm), { ssr: false });
const ResultsView = dynamic(() => import('./ResultsView').then((m) => m.ResultsView), { ssr: false });
const MandiView = dynamic(() => import('./MandiView').then((m) => m.MandiView), { ssr: false });
const CropDoctorView = dynamic(() => import('./CropDoctorView').then((m) => m.CropDoctorView), { ssr: false });
const LocatorView = dynamic(() => import('./LocatorView').then((m) => m.LocatorView), { ssr: false });
const AuthModal = dynamic(() => import('./AuthModal').then((m) => m.AuthModal), { ssr: false });

interface ToolWorkspaceWrapperProps {
  tool: 'eligibility' | 'mandi' | 'crop_doctor' | 'locator';
  initialState?: string;
  initialDistrict?: string;
}

export const ToolWorkspaceWrapper: React.FC<ToolWorkspaceWrapperProps> = ({
  tool,
  initialState,
  initialDistrict,
}) => {
  const {
    currentLang,
    isDarkMode,
    currentUser,
    setCurrentUser,
    selectedState,
    selectedDistrict,
    userProfile,
    eligibilityResults,
    setEligibilityResults,
    isEvaluating,
    handleLocationChange,
    handleLanguageChange,
    handleToggleDarkMode,
    handleEvaluate,
  } = useSetuWorkspace({ initialState, initialDistrict });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);
  const [initialLandSize, setInitialLandSize] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qState = params.get('state');
    const qLand = params.get('land');
    if (qState && INDIAN_STATES.includes(qState)) {
      handleLocationChange(qState);
    }
    if (qLand !== null) {
      const parsed = parseFloat(qLand);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 100) {
        setInitialLandSize(parsed);
      }
    }
  }, [handleLocationChange]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 shadow-xs">
        <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300">
          {currentUser ? (
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>{currentUser.full_name || 'Verified Farmer'}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthModalPrompt(getText('auth_modal_prompt_kit', currentLang));
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-800 dark:text-slate-200 font-semibold transition"
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{getText('sign_in', currentLang)}</span>
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <LanguageSelector
            currentLang={currentLang}
            onLanguageChange={handleLanguageChange}
            variant="compact"
          />
          <button
            type="button"
            onClick={handleToggleDarkMode}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {tool === 'eligibility' && (
        <div>
          {!eligibilityResults ? (
            <ProfileForm
              currentLang={currentLang}
              onEvaluate={handleEvaluate}
              isLoading={isEvaluating}
              currentUser={currentUser}
              selectedState={selectedState}
              selectedDistrict={selectedDistrict}
              initialLandSize={initialLandSize}
              onLocationChange={handleLocationChange}
            />
          ) : (
            <ResultsView
              results={eligibilityResults}
              currentLang={currentLang}
              userProfile={userProfile}
              selectedState={selectedState}
              onReset={() => setEligibilityResults(null)}
              isAuthenticated={Boolean(currentUser)}
              onRequireAuth={(prompt) => {
                setAuthModalPrompt(prompt);
                setIsAuthModalOpen(true);
              }}
            />
          )}
        </div>
      )}

      {tool === 'mandi' && (
        <MandiView
          currentLang={currentLang}
          selectedState={selectedState}
          selectedDistrict={selectedDistrict}
          onLocationChange={handleLocationChange}
        />
      )}

      {tool === 'crop_doctor' && <CropDoctorView currentLang={currentLang} />}

      {tool === 'locator' && (
        <LocatorView
          currentLang={currentLang}
          selectedState={selectedState}
          selectedDistrict={selectedDistrict}
          onLocationChange={handleLocationChange}
        />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          setIsAuthModalOpen(false);
        }}
        currentLang={currentLang}
        initialTab="register"
        promptMessage={authModalPrompt}
      />
    </div>
  );
};
