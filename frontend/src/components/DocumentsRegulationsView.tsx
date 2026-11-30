'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Landmark, 
  UserCheck, 
  CreditCard, 
  FileCheck, 
  Scale, 
  HelpCircle,
  Download,
  Info
} from 'lucide-react';
import { getText } from '../lib/translations';
import { IKHEDUT_PORTAL_URL } from '../lib/schemeLinks';

interface DocumentsRegulationsViewProps {
  currentLang: string;
}

interface DocumentItem {
  id: string;
  title: string;
  titleGu: string;
  titleHi: string;
  purpose: string;
  purposeGu: string;
  howToGet: string;
  howToGetGu: string;
  portalName: string;
  portalUrl: string;
  mandatoryFor: string;
  tag: string;
}

export const DocumentsRegulationsView: React.FC<DocumentsRegulationsViewProps> = ({
  currentLang
}) => {
  const [activeTab, setActiveTab] = useState<'docs' | 'regulations' | 'checklist'>('docs');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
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
      title: 'i-Khedut Gujarat Portal (ખેડૂત સબસિડી પોર્ટલ)',
      titleGu: 'આઈ-ખેડૂત પોર્ટલ (સત્તાવાર ઓનલાઇન અરજી ફોર્મ)',
      titleHi: 'आई-खेड़ूत पोर्टल (गुजरात सरकारी कृषि सब्सिडी)',
      purpose: 'Single window online application portal for all Gujarat agriculture, horticulture, dairy, and farm equipment subsidies.',
      purposeGu: 'ગુજરાતના ખેડૂતો માટે ટ્રેક્ટર, વાડ, ડ્રીપ, ગાય સહાય અને પાઇપલાઇન સબસિડી માટે અરજી કરવાનું સત્તાવાર પોર્ટલ.',
      howToGet: 'Apply online directly with 7/12 & Aadhaar or visit Gram Panchayat VCE (Computer Operator).',
      howToGetGu: '7/12 અને આધાર કાર્ડ સાથે ઓનલાઇન અરજી કરો અથવા તમારા ગામના VCE (ગ્રામ પંચાયત કોમ્પ્યુટર ઓપરેટર) પાસે કરાવો.',
      portalName: 'i-Khedut Gujarat Government Portal',
      portalUrl: IKHEDUT_PORTAL_URL,
      mandatoryFor: 'All Gujarat State Farmer Subsidies (Tractor, Wire Fencing, Drip, Cow Sahay)',
      tag: 'Gujarat Official / ગુજરાત'
    },
    {
      id: 'aadhaar',
      title: 'Aadhaar Card (UIDAI)',
      titleGu: 'આધાર કાર્ડ (મોબાઈલ નંબર લિંક થયેલું)',
      titleHi: 'आधार कार्ड (मोबाइल नंबर से जुड़ा हुआ)',
      purpose: 'Primary identity proof and e-KYC verification for Direct Benefit Transfer (DBT).',
      purposeGu: 'સરકારી DBT સહાય સીધી બેંકમાં જમા કરવા માટે પ્રાથમિક ઓળખ પુરાવો.',
      howToGet: 'Download e-Aadhaar online or update mobile number at nearest Aadhaar Seva Kendra.',
      howToGetGu: 'UIDAI પોર્ટલ પરથી ડાઉનલોડ કરો અથવા નજીકના આધાર સેવા કેન્દ્ર પર જઈને અપડેટ કરાવો.',
      portalName: 'UIDAI myAadhaar Portal',
      portalUrl: 'https://myaadhaar.uidai.gov.in/',
      mandatoryFor: 'All Central & State Schemes (PM-KISAN, PMFBY, Solar)',
      tag: 'Mandatory / અનિવાર્ય'
    },
    {
      id: 'satbara',
      title: '7/12 & 8-A Land Records (Satbara Utara)',
      titleGu: 'જમીનનો 7/12 અને 8-અ ઉતારો (AnyRoR)',
      titleHi: 'जमीन का 7/12 एवं 8-ए खसरा खतौनी',
      purpose: 'Proves agricultural land ownership, survey number, and exact landholding area (Bigha/Hectare).',
      purposeGu: 'ખેતીની જમીનની માલિકી, સર્વે નંબર અને જમીનનું ક્ષેત્રફળ સાબિત કરવા માટે.',
      howToGet: 'Download digital signed copy from AnyRoR Gujarat or visit Gram Panchayat E-Dhara Kendra.',
      howToGetGu: 'AnyRoR ગુજરાત પોર્ટલ પરથી ડિજિટલ સહી વાળો ઉતારો ડાઉનલોડ કરો.',
      portalName: 'AnyRoR Gujarat Revenue Portal',
      portalUrl: 'https://anyror.gujarat.gov.in/',
      mandatoryFor: 'Tractor Sahay, PM-KUSUM Solar, Drip Irrigation',
      tag: 'Mandatory / અનિવાર્ય'
    },
    {
      id: 'passbook',
      title: 'Bank Passbook with Aadhaar-NPCI Seeding',
      titleGu: 'બેંક પાસબુક (Aadhaar DBT સક્રિય ખાતું)',
      titleHi: 'बैंक पासबुक (आधार-NPCI डीबीटी लिंक खाता)',
      purpose: 'Required for direct money transfer into bank account via Public Financial Management System (PFMS).',
      purposeGu: 'સરકારી સબસિડીના નાણાં સીધા બેંક ખાતામાં જમા થવા માટે (PFMS / DBT).',
      howToGet: 'Visit your bank branch and submit the Aadhaar-NPCI DBT linking mandate form.',
      howToGetGu: 'તમારી બેંક શાખામાં જઈને આધાર DBT મેન્ડેટ ફોર્મ ભરીને લિંક કરાવો.',
      portalName: 'NPCI Aadhaar Seeding Status',
      portalUrl: 'https://resident.uidai.gov.in/bank-mapper',
      mandatoryFor: 'All Cash Subsidies & Compensation',
      tag: 'Mandatory / અનિવાર્ય'
    },
    {
      id: 'caste',
      title: 'Caste / Category Certificate (SC/ST/OBC/SEBC)',
      titleGu: 'જાતિનો દાખલો (SC / ST / OBC / SEBC પ્રમાણપત્ર)',
      titleHi: 'जाति प्रमाण पत्र (आरक्षित वर्ग सब्सिडी हेतु)',
      purpose: 'Unlocks special high-subsidy benefits (50% to 75% subsidy instead of normal 40%).',
      purposeGu: 'અનામત વર્ગના ખેડૂતો માટે વિશેષ 50% થી 75% ઊંચી સબસિડી મેળવવા માટે.',
      howToGet: 'Apply online on Digital Gujarat or visit Taluka Mamlatdar / Jan Seva Kendra.',
      howToGetGu: 'ડિજિટલ ગુજરાત પોર્ટલ પરથી અથવા મામલતદાર કચેરી/જન સેવા કેન્દ્રમાંથી મેળવો.',
      portalName: 'Digital Gujarat Jan Seva Portal',
      portalUrl: 'https://www.digitalgujarat.gov.in/',
      mandatoryFor: 'SC/ST/OBC Priority Agricultural Subsidies',
      tag: 'Subsidies Boost'
    },
    {
      id: 'income',
      title: 'Annual Family Income Certificate (Aavak no Dakhlo)',
      titleGu: 'વાર્ષિક આવકનો દાખલો (આવક પ્રમાણપત્ર)',
      titleHi: 'वार्षिक पारिवारिक आय प्रमाण पत्र',
      purpose: 'Required for schemes reserved for small, marginal, and low-income farmer families.',
      purposeGu: 'નાના, સીમાંત અને ઓછી આવક ધરાવતા ખેડૂત પરિવારોની યોજનાઓ માટે.',
      howToGet: 'Issued by Talati-cum-Mantri or Mamlatdar office with 3-year financial validity.',
      howToGetGu: 'તલાટી-કમ-મંત્રી અથવા મામલતદાર કચેરી દ્વારા 3 વર્ષની માન્યતા સાથે જારી કરાય છે.',
      portalName: 'Digital Gujarat Citizen Services',
      portalUrl: 'https://www.digitalgujarat.gov.in/',
      mandatoryFor: 'Marginal Farmer Welfare Schemes',
      tag: 'Income Welfare'
    },
    {
      id: 'ration',
      title: 'Ration Card / Kisan Credit Card (KCC)',
      titleGu: 'રેશન કાર્ડ / કિસાન ક્રેડિટ કાર્ડ (KCC)',
      titleHi: 'राशन कार्ड / किसान क्रेडिट कार्ड (केसीसी)',
      purpose: 'Family member verification and proof of existing concessional 4% crop loan facility.',
      purposeGu: 'પરિવારના સભ્યોની ખરાઈ અને 4% રાહત દરે પાક ધિરાણ ખાતરી માટે.',
      howToGet: 'Contact local Primary Agricultural Credit Society (PACS) or nationalized bank.',
      howToGetGu: 'સ્થાનિક સેવા સહકારી મંડળી (PACS) અથવા રાષ્ટ્રીયકૃત બેંકમાંથી મેળવો.',
      portalName: 'Department of Agriculture & Farmers Welfare',
      portalUrl: 'https://agricoop.gov.in/',
      mandatoryFor: 'Crop Insurance (PMFBY) & Subsidized Seeds',
      tag: 'Supporting / સહાયક'
    }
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
                Official Compliance & Farmer Handbook
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {currentLang === 'Gujarati'
                ? 'જરૂરી સરકારી દસ્તાવેજો અને કાયદાકીય નિયમાવલી'
                : currentLang === 'Hindi'
                ? 'आवश्यक सरकारी दस्तावेज़ एवं कानूनी दिशानिर्देश'
                : 'Required Documents & Government Regulations Guide'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Complete official guide to farmer identity verification, Direct Benefit Transfer (DBT) norms, and privacy rights under the Digital Personal Data Protection Act, 2023.
            </p>
          </div>

          {/* Quick Readiness Score Widget */}
          <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-2xl flex items-center space-x-3 shrink-0">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-md shadow-emerald-600/20">
              {readinessPercent}%
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 block">
                Document Readiness
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {readyCount} of {totalDocs} documents ready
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
            <span>1. Required Documents List</span>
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
            <span>2. Government Regulations & Laws</span>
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
            <span>3. Interactive Readiness Checklist</span>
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
                      {doc.id === 'aadhaar' && '🆔'}
                      {doc.id === 'satbara' && '📜'}
                      {doc.id === 'passbook' && '🏦'}
                      {doc.id === 'caste' && '🎖️'}
                      {doc.id === 'income' && '📊'}
                      {doc.id === 'ration' && '🌾'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {currentLang === 'Gujarati' ? doc.titleGu : currentLang === 'Hindi' ? doc.titleHi : doc.title}
                      </h3>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {doc.title}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {doc.tag}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Purpose:</strong> {currentLang === 'Gujarati' ? doc.purposeGu : doc.purpose}
                </p>

                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div>
                    <strong className="text-slate-700 dark:text-slate-200">How to get:</strong> {currentLang === 'Gujarati' ? doc.howToGetGu : doc.howToGet}
                  </div>
                  <div>
                    <strong className="text-slate-700 dark:text-slate-200">Needed for:</strong> <span className="text-emerald-700 dark:text-emerald-400 font-medium">{doc.mandatoryFor}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Official Portal:</span>
                <a
                  href={doc.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>{doc.portalName}</span>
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
                  1. Digital Personal Data Protection Act, 2023 (DPDP Act) Compliance
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Government of India Ministry of Electronics & IT (MeitY) Data Privacy Norms
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Setu AI follows the statutory provisions of the <strong>Digital Personal Data Protection Act, 2023</strong>. Farmer beneficiary data (full name, mobile number, landholding size, village district) is encrypted in transit and at rest.
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-5">
              <li><strong>Zero Unmasked Aadhaar Storage:</strong> Raw Aadhaar numbers are never stored in databases; only masked identification or OTP e-KYC tokens are verified.</li>
              <li><strong>Zero Commercial Monetization:</strong> Farmer personal data is strictly prohibited from being sold or leased to third-party marketing companies.</li>
              <li><strong>Right to Erase:</strong> Farmers can delete their profile anytime from Setu AI settings.</li>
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
                  2. Direct Benefit Transfer (DBT) & Aadhaar-NPCI Seeding Guidelines
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Cabinet Secretariat DBT Mission & Public Financial Management System (PFMS)
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Under DBT regulations, government subsidies for agricultural equipment, PM-KISAN ₹6,000 installments, and PMFBY crop loss insurance can only be credited directly into an <strong>Aadhaar-seeded bank account</strong>.
            </p>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-900 dark:text-amber-300 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Important Notice for Farmers:</strong> Having your mobile number linked to your bank account is not the same as Aadhaar-NPCI DBT mapping. Request your branch manager to enable "NPCI Aadhaar Payment Bridge (APB) mapping" so subsidies are not rejected by PFMS.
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
                  3. Zero Application Fees & Anti-Corruption Safeguards
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Department of Agriculture & Farmers Welfare Anti-Fraud Policy
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Applying for all Central and State government welfare schemes (PM-KISAN, Tractor Sahay, i-Khedut Gujarat, Soil Health Card) is <strong>100% free of charge</strong> on official government portals.
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-5">
              <li>Common Service Centers (CSC) are authorized to charge only the nominal government printing/scanning facilitation fee (max ₹20 to ₹50).</li>
              <li>Report any person demanding bribes or commission to the Kisan Helpline: <strong>1800-180-1551</strong> (24x7 Toll-Free).</li>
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
                Farmer Document Readiness Checklist
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select the documents you currently hold in physical or DigiLocker format to test your application readiness.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {readinessPercent}%
              </span>
              <span className="text-[11px] block text-slate-400">
                {readinessPercent === 100 ? '🎉 100% Application Ready!' : 'In Progress'}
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
                        {currentLang === 'Gujarati' ? doc.titleGu : doc.title}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {doc.mandatoryFor}
                      </span>
                    </div>
                  </div>

                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isChecked
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {isChecked ? 'Ready ✓' : 'Pending'}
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
                Keep physical copies and scanned PDFs of your verified documents ready before visiting the Gram Panchayat or CSC center.
              </span>
            </div>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print Checklist</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

