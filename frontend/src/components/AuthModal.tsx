'use client';

import React from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { UserInfo } from '../lib/types';
import { getText } from '../lib/translations';
import { AuthForm } from './AuthForm';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserInfo) => void;
  currentLang: string;
  initialTab?: 'otp' | 'pin' | 'register';
  promptMessage?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  currentLang,
  initialTab = 'otp',
  promptMessage,
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-agri-100 dark:border-slate-800 overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-agri-800 to-agri-600 dark:from-slate-900 dark:to-agri-950 px-6 py-4 flex items-center justify-between text-white border-b border-agri-700/50 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-300" />
            <div>
              <h2 className="text-base font-bold tracking-tight">
                {getText('auth_modal_title', currentLang)}
              </h2>
              <p className="text-[10px] text-agri-100 dark:text-gray-400">
                સેતુ સુરક્ષિત ખેડૂત પ્રવેશ / सेतु सुरक्षित किसान लॉगिन
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-agri-200 hover:text-white hover:bg-white/10 dark:text-gray-400 dark:hover:text-white transition cursor-pointer"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Form with scrolling if needed on small screens */}
        <div className="max-h-[85vh] overflow-y-auto">
          <AuthForm
            currentLang={currentLang}
            initialTab={initialTab}
            promptMessage={promptMessage}
            onSuccess={(user) => {
              onSuccess(user);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
