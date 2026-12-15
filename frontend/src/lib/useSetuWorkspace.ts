'use client';

import { useState, useEffect, useCallback } from 'react';
import { EligibilityResponse, UserInfo, UserProfile } from './types';
import {
  checkEligibility,
  getCurrentUser,
  getStoredAuth,
  logoutSession,
  trackEligibilityEvaluation,
} from './api';
import { ensureLanguageLoaded } from './translations';
import { getDefaultLocationForLanguage, resolveValidDistrict } from './regionalLocation';

export interface UseSetuWorkspaceOptions {
  initialState?: string;
  initialDistrict?: string;
  autoMapLangLocation?: boolean;
  onHydratedUser?: (user: UserInfo) => void;
}

export function useSetuWorkspace(options: UseSetuWorkspaceOptions = {}) {
  const { initialState, initialDistrict, autoMapLangLocation = false, onHydratedUser } = options;

  const [currentLang, setCurrentLang] = useState<string>('English');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);
  const [selectedState, setSelectedState] = useState<string>(initialState || 'Gujarat');
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    resolveValidDistrict(initialState || 'Gujarat', initialDistrict || 'Rajkot')
  );
  const [userProfile, setUserProfile] = useState<UserProfile | undefined>(undefined);
  const [eligibilityResults, setEligibilityResults] = useState<EligibilityResponse | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('setu_lang');
    const savedState = localStorage.getItem('setu_state');
    const savedDistrict = localStorage.getItem('setu_district');

    if (savedLang && savedLang !== 'English') {
      ensureLanguageLoaded(savedLang).then(() => setCurrentLang(savedLang));
    } else if (savedLang) {
      setCurrentLang(savedLang);
    }

    if (!initialState) {
      if (savedState) {
        setSelectedState(savedState);
        setSelectedDistrict(resolveValidDistrict(savedState, savedDistrict || undefined));
      } else if (savedLang && savedLang !== 'English') {
        const defLoc = getDefaultLocationForLanguage(savedLang);
        setSelectedState(defLoc.state);
        setSelectedDistrict(resolveValidDistrict(defLoc.state, defLoc.district));
      }
    }

    const savedTheme = localStorage.getItem('setu_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDarkMode(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);

    const { token, user } = getStoredAuth();
    if (user) {
      setCurrentUser(user);
      if (!initialState && !savedState && user.state) {
        setSelectedState(user.state);
        setSelectedDistrict(resolveValidDistrict(user.state, user.district || undefined));
      }
      onHydratedUser?.(user);
      if (token && token.split('.').length === 3) {
        getCurrentUser(token).then((verifiedUser) => {
          if (verifiedUser) {
            setCurrentUser(verifiedUser);
            if (!initialState && !localStorage.getItem('setu_state') && verifiedUser.state) {
              setSelectedState(verifiedUser.state);
              setSelectedDistrict(
                resolveValidDistrict(verifiedUser.state, verifiedUser.district || undefined)
              );
            }
          }
        });
      }
    }
  }, [initialState]);

  const handleLocationChange = useCallback((nextState: string, nextDistrict?: string) => {
    const resolvedDist = resolveValidDistrict(nextState, nextDistrict);
    setSelectedState(nextState);
    setSelectedDistrict(resolvedDist);
    try {
      localStorage.setItem('setu_state', nextState);
      localStorage.setItem('setu_district', resolvedDist);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleLanguageChange = useCallback(
    async (lang: string) => {
      try {
        await ensureLanguageLoaded(lang);
      } finally {
        setCurrentLang(lang);
        try {
          localStorage.setItem('setu_lang', lang);
        } catch {
          // ignore storage errors
        }
        if (autoMapLangLocation && lang !== 'English') {
          const mapped = getDefaultLocationForLanguage(lang);
          handleLocationChange(mapped.state, mapped.district);
        }
      }
    },
    [autoMapLangLocation, handleLocationChange]
  );

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('setu_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const handleEvaluate = useCallback(
    async (profile: UserProfile) => {
      setUserProfile(profile);
      setIsEvaluating(true);
      try {
        const res = await checkEligibility(profile);
        setEligibilityResults(res);
        trackEligibilityEvaluation({
          phone_number: currentUser?.phone_number,
          state: profile.state,
          district: profile.district,
          land_size: profile.land_size,
          eligible_count: res.eligible_count,
        });
      } catch (err) {
        console.error('Evaluation error:', err);
      } finally {
        setIsEvaluating(false);
      }
    },
    [currentUser?.phone_number]
  );

  const handleLogout = useCallback(() => {
    logoutSession();
    try {
      localStorage.removeItem('setu_guest_mode');
      localStorage.removeItem('setu_guest_pass_used');
    } catch {
      // ignore storage errors
    }
    setCurrentUser(null);
  }, []);

  return {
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
    handleLogout,
  };
}
