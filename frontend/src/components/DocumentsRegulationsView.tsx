'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Landmark, 
  CreditCard, 
  FileCheck, 
  Scale, 
  Download,
  Info
} from 'lucide-react';
import { getText } from '../lib/translations';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { sanitizeExternalUrl } from '../lib/schemeLinks';

interface DocumentsRegulationsViewProps {
  currentLang: string;
  selectedState?: string;
}

interface DocumentItem {
  id: string;
  keyPrefix: string;
  portalUrl: string;
  customTitle?: string;
  customPortal?: string;
}

export const DocumentsRegulationsView: React.FC<DocumentsRegulationsViewProps> = ({
  currentLang,
  selectedState = 'Gujarat',
}) => {
  const isGujarat = selectedState === 'Gujarat';
  const activePortal = getStatePortalInfo(selectedState);
  const [activeTab, setActiveTab] = useState<'docs' | 'regulations' | 'checklist'>('docs');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
    ikhedut: false,
    aadhaar: true,
    satbara: true,
    passbook: false,
    caste: false,
    income: false,
    ration: false
  });

  const documentsList: DocumentItem[] = [
    {
      id: 'ikhedut',
      keyPrefix: 'doc_ikhedut',
      portalUrl: activePortal.url,
      customTitle: isGujarat ? undefined : activePortal.name,
      customPortal: isGujarat ? undefined : `${activePortal.shortLabel} (${activePortal.domain})`,
    },
    { id: 'aadhaar', keyPrefix: 'doc_aadhaar', portalUrl: 'https://myaadhaar.uidai.gov.in/' },
    {
      id: 'satbara',
      keyPrefix: 'doc_satbara',
      portalUrl: isGujarat ? 'https://anyror.gujarat.gov.in/' : activePortal.url,
      customTitle: isGujarat ? undefined : activePortal.docHint,
      customPortal: isGujarat ? undefined : `${selectedState} Revenue / ${activePortal.shortLabel}`,
    },
    { id: 'passbook', keyPrefix: 'doc_passbook', portalUrl: 'https://myaadhaar.uidai.gov.in/' },
    {
      id: 'caste',
      keyPrefix: 'doc_caste',
      portalUrl: isGujarat ? 'https://www.digitalgujarat.gov.in/' : 'https://services.india.gov.in/',
      customPortal: isGujarat ? undefined : `${selectedState} e-District / CSC`,
    },
    {
      id: 'income',
      keyPrefix: 'doc_income',
      portalUrl: isGujarat ? 'https://www.digitalgujarat.gov.in/' : 'https://services.india.gov.in/',
      customPortal: isGujarat ? undefined : `${selectedState} e-District / Tehsil`,
    },
    { id: 'ration', keyPrefix: 'doc_ration', portalUrl: 'https://agriwelfare.gov.in/' },
  ];

  const toggleDoc = (id: string) => {
    setCheckedDocs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const totalDocs = Object.keys(checkedDocs).length;
  const readyCount = Object.values(checkedDocs).filter(Boolean).length;
  const readinessPercent = Math.round((readyCount / totalDocs) * 100);

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <FileCheck className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {getText('docs_badge', currentLang)}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {getText('docs_heading', currentLang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              {getText('docs_sub', currentLang)}
            </p>
          </div>

          {/* Quick Readiness Score Widget */}
          <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-2xl flex items-center space-x-3 shrink-0">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-md shadow-emerald-600/20">
              {readinessPercent}%
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 block">
                {getText('docs_readiness', currentLang)}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {readyCount} / {totalDocs}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'docs'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{getText('docs_tab_list', currentLang)}</span>
          </button>

          <button
            onClick={() => setActiveTab('regulations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'regulations'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>{getText('docs_tab_laws', currentLang)}</span>
          </button>

          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'checklist'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{getText('docs_tab_check', currentLang)}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: REQUIRED DOCUMENTS LIST */}
      {activeTab === 'docs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentsList.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                      {doc.id === 'ikhedut' && '🚜'}
                      {doc.id === 'aadhaar' && '🆔'}
                      {doc.id === 'satbara' && '📜'}
                      {doc.id === 'passbook' && '🏦'}
                      {doc.id === 'caste' && '🎖️'}
                      {doc.id === 'income' && '📊'}
                      {doc.id === 'ration' && '🌾'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {doc.customTitle || getText(`${doc.keyPrefix}_title`, currentLang)}
                      </h3>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {doc.customTitle || getText(`${doc.keyPrefix}_title`, 'English')}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                    {getText(`${doc.keyPrefix}_tag`, currentLang)}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>{getText('docs_purpose', currentLang)}</strong> {getText(`${doc.keyPrefix}_purpose`, currentLang)}
                </p>

                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div>
                    <strong className="text-slate-700 dark:text-slate-200">{getText('docs_how_to_get', currentLang)}</strong> {getText(`${doc.keyPrefix}_how`, currentLang)}
                  </div>
                  <div>
                    <strong className="text-slate-700 dark:text-slate-200">{getText('docs_needed_for', currentLang)}</strong> <span className="text-emerald-700 dark:text-emerald-400 font-medium">{getText(`${doc.keyPrefix}_for`, currentLang)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{getText('docs_official_portal', currentLang)}</span>
                <a
                  href={sanitizeExternalUrl(doc.portalUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>{doc.customPortal || getText(`${doc.keyPrefix}_portal`, currentLang)}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: GOVERNMENT REGULATIONS & LAWS */}
      {activeTab === 'regulations' && (
        <div className="space-y-4">
          {/* Rule 1: DPDP Act 2023 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {getText('law_1_title', currentLang)}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {getText('law_1_sub', currentLang)}
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {getText('law_1_desc', currentLang)}
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-5">
              <li>{getText('law_1_b1', currentLang)}</li>
              <li>{getText('law_1_b2', currentLang)}</li>
              <li>{getText('law_1_b3', currentLang)}</li>
            </ul>
          </div>

          {/* Rule 2: DBT Direct Benefit Transfer */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {getText('law_2_title', currentLang)}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {getText('law_2_sub', currentLang)}
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {getText('law_2_desc', currentLang)}
            </p>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-900 dark:text-amber-300 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                {getText('law_2_note', currentLang)}
              </span>
            </div>
          </div>

          {/* Rule 3: Zero Government Application Fees */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {getText('law_3_title', currentLang)}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {getText('law_3_sub', currentLang)}
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {getText('law_3_desc', currentLang)}
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-5">
              <li>{getText('law_3_b1', currentLang)}</li>
              <li>{getText('law_3_b2', currentLang)}</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE READINESS CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {getText('docs_checklist_title', currentLang)}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {getText('docs_checklist_desc', currentLang)}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {readinessPercent}%
              </span>
              <span className="text-[11px] block text-slate-400">
                {readinessPercent === 100 ? getText('docs_ready_pct', currentLang) : getText('docs_pending', currentLang)}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {documentsList.map((doc) => {
              const isChecked = Boolean(checkedDocs[doc.id]);
              return (
                <div
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`p-4 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    isChecked
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                      isChecked
                        ? 'bg-emerald-600 text-white'
                        : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                    }`}>
                      {isChecked && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div>
                      <span className={`text-sm font-bold block ${
                        isChecked ? 'text-emerald-900 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {doc.customTitle || getText(`${doc.keyPrefix}_title`, currentLang)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {getText(`${doc.keyPrefix}_for`, currentLang)}
                      </span>
                    </div>
                  </div>

                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isChecked
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {isChecked ? getText('docs_ready', currentLang) : getText('docs_pending', currentLang)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Action Recommendation */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300">
              <Info className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {getText('docs_checklist_footer', currentLang)}
              </span>
            </div>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{getText('docs_print', currentLang)}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

