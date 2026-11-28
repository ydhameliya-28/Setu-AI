'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Eye,
  ShieldCheck,
  Activity,
  MapPin,
  CheckCircle2,
  Smartphone,
  Globe,
  Server,
  BarChart3,
  Clock,
  RefreshCw,
  AlertTriangle,
  Database,
  Download,
  Bot,
  UserCheck,
} from 'lucide-react';
import { fetchRealAnalytics, getStoredAuth } from '../lib/api';

interface AnalyticsViewProps {
  currentLang: string;
}

interface RealUserRow {
  id: number;
  full_name: string;
  phone_masked: string;
  state: string;
  district: string;
  auth_method: string;
  is_active: boolean;
  created_at: string | null;
  last_login: string | null;
}

interface RealVisitRow {
  id: number;
  visitor_id: string;
  page: string;
  device_type: string;
  location: string;
  visited_at: string | null;
}

interface AnalyticsData {
  db_connected: boolean;
  db_provider: string;
  total_users: number;
  verified_today: number;
  total_human_visits: number;
  unique_visitors: number;
  bot_requests_filtered: number;
  total_evaluations: number;
  users: RealUserRow[];
  recent_visits?: RealVisitRow[];
  districts: { name: string; users_count: number; percentage: number }[];
  message: string;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ currentLang }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'vercel_truth' | 'districts'>('overview');
  const [currentUserData, setCurrentUserData] = useState<any>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchRealAnalytics();
      setAnalytics(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load database analytics.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth.user) {
      setCurrentUserData(auth.user);
    }
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = () => {
    if (!analytics || analytics.users.length === 0) return;
    const headers = ['ID', 'Full Name', 'Mobile (Masked)', 'State', 'District', 'Auth Method', 'Registered At', 'Last Login'];
    const rows = analytics.users.map((u) => [
      u.id,
      `"${(u.full_name || '').replace(/"/g, '""')}"`,
      `"${u.phone_masked}"`,
      `"${u.state}"`,
      `"${u.district}"`,
      `"${u.auth_method}"`,
      `"${u.created_at || ''}"`,
      `"${u.last_login || ''}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `setu_ai_real_users_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const stats = [
    {
      id: 'users',
      title: currentLang === 'Gujarati' ? 'ડેટાબેઝમાં નોંધાયેલા સાચા યુઝર્સ' : 'Real Saved Users (DB Table)',
      value: analytics ? String(analytics.total_users) : '—',
      sub: analytics?.db_connected ? `+${analytics.verified_today} in last 24h` : 'DB Setup Needed',
      icon: UserCheck,
      color: 'from-emerald-600 to-green-500',
      badge: analytics?.db_connected ? 'PostgreSQL Live' : 'Not Connected',
    },
    {
      id: 'visitors',
      title: currentLang === 'Gujarati' ? 'સાચા માનવ મુલાકાતીઓ' : 'Real Human Visitors (Unique)',
      value: analytics ? String(analytics.unique_visitors) : '—',
      sub: analytics ? `${analytics.total_human_visits} page views` : 'Checking...',
      icon: Eye,
      color: 'from-blue-600 to-cyan-500',
      badge: 'Verified Browsers',
    },
    {
      id: 'bots',
      title: currentLang === 'Gujarati' ? 'બોટ અને ક્રોલર ફિલ્ટર' : 'Bot / Crawler Hits Filtered',
      value: analytics ? String(analytics.bot_requests_filtered) : '—',
      sub: 'Not counted as real users',
      icon: Bot,
      color: 'from-amber-600 to-orange-500',
      badge: 'Anti-Bot Filter',
    },
    {
      id: 'evaluations',
      title: currentLang === 'Gujarati' ? 'સાચવેલ પાત્રતા રિપોર્ટ્સ' : 'Saved Eligibility Checks',
      value: analytics ? String(analytics.total_evaluations) : '—',
      sub: 'Persisted in eligibility_logs',
      icon: Activity,
      color: 'from-purple-600 to-indigo-500',
      badge: 'DB Logged',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <BarChart3 className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Authentic Database Users &amp; Bot Audit
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  analytics?.db_connected
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                }`}
              >
                {analytics?.db_connected ? `● ${analytics.db_provider}` : '● Cloud DB Not Linked'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {currentLang === 'Gujarati'
                ? 'સાચા ડેટાબેઝ વપરાશકર્તાઓ અને વેબસાઇટ ટ્રાફિક ઓડિટ'
                : 'Real Database Users & Authentic Traffic Audit'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Zero fake or hardcoded numbers. Every metric below comes directly from your PostgreSQL{' '}
              <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">users</code>,{' '}
              <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">site_visits</code>, and{' '}
              <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">eligibility_logs</code> tables.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={loadAnalytics}
              disabled={isLoading}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh DB</span>
            </button>
            <button
              onClick={handleExportCsv}
              disabled={!analytics || analytics.users.length === 0}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export Users CSV</span>
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          {[
            { id: 'overview', label: '📊 Real Overview & Users Table' },
            { id: 'vercel_truth', label: '🔍 Vercel 15,000+ vs Real Users Audit' },
            { id: 'users', label: '👨‍🌾 Registered Users List' },
            { id: 'districts', label: '📍 District Breakdown' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cloud Database Status / Setup Guide Banner if not connected */}
      {analytics && !analytics.db_connected && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700 rounded-2xl p-5 space-y-3">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-2 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
              <p className="font-bold text-sm sm:text-base">
                Action Required to Save Live Vercel Users in Your Database Table
              </p>
              <p>{analytics.message}</p>
              <div className="bg-white/80 dark:bg-slate-900/80 rounded-xl p-3.5 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5">
                <p className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <span>How to Connect Your Free Cloud PostgreSQL Database in 60 Seconds:</span>
                </p>
                <ol className="list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-300">
                  <li>
                    Open your Vercel project: <strong>vercel.com/ydhameliya-28/setu-ai/stores</strong> (Storage tab).
                  </li>
                  <li>
                    Click <strong>Create Database → Neon Serverless Postgres</strong> (Free tier) and connect it to <strong>setu-ai</strong>.
                  </li>
                  <li>
                    Vercel automatically injects <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">POSTGRES_URL</code> / <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">DATABASE_URL</code>. Click <strong>Redeploy</strong>, and tables (<code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">users</code>, <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">user_profiles</code>, <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">site_visits</code>) are created automatically!
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* 4 Authentic Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{s.title}</span>
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${s.color} text-white flex items-center justify-center shadow-xs`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {isLoading ? '...' : s.value}
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{s.sub}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                    {s.badge}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vercel 15,000+ vs Real Users Explanation */}
      {(activeTab === 'overview' || activeTab === 'vercel_truth') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Audit Report: Why Vercel Shows 15,000+ Hits &amp; Whether Users Are Real or Fake
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="font-bold text-slate-900 dark:text-white">1. Previous In-App Numbers Were Mocked</p>
              <p className="text-slate-600 dark:text-slate-300">
                Earlier, this Analytics tab displayed static hardcoded placeholder text (e.g., &ldquo;1,420+ viewers&rdquo;, &ldquo;48+ accounts&rdquo;, and sample farmer names). Those hardcoded mocks have now been completely removed.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="font-bold text-slate-900 dark:text-white">2. Vercel 15,000+ = Raw Traffic / Bots</p>
              <p className="text-slate-600 dark:text-slate-300">
                Vercel Edge Requests / Analytics counts every unauthenticated page visit, JS/CSS chunk fetch, search engine crawler, and security scanner hitting your public URL — not registered accounts in a database.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="font-bold text-slate-900 dark:text-white">3. Real Persistence Now Wired</p>
              <p className="text-slate-600 dark:text-slate-300">
                Signups (<code className="px-1 rounded bg-white dark:bg-slate-900">/auth/register</code>), OTP logins (<code className="px-1 rounded bg-white dark:bg-slate-900">/auth/verify-otp</code>), PIN logins, visits, and eligibility checks now write directly to PostgreSQL tables whenever <code className="px-1 rounded bg-white dark:bg-slate-900">POSTGRES_URL</code> is set.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href="https://vercel.com/ydhameliya-28/setu-ai/analytics"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Vercel Web Analytics ↗</span>
            </a>
            <a
              href="https://vercel.com/ydhameliya-28/setu-ai/stores"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Vercel Storage / Postgres ↗</span>
            </a>
            <a
              href="https://vercel.com/ydhameliya-28/setu-ai/logs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <Server className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Vercel Runtime Logs ↗</span>
            </a>
          </div>
        </div>
      )}

      {/* Real Database Users Table */}
      {(activeTab === 'overview' || activeTab === 'users') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span className="p-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Users className="w-4 h-4" />
                </span>
                <span>
                  {currentLang === 'Gujarati'
                    ? 'ડેટાબેઝમાં નોંધાયેલા ખેડૂત ખાતાઓ (`users` table)'
                    : 'Registered Farmer Accounts (`users` Database Table)'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live rows stored in PostgreSQL after OTP / CAPTCHA verification (mobile numbers masked for privacy).
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl self-start sm:self-auto">
              {analytics ? `${analytics.users.length} Rows Loaded` : 'Loading...'}
            </span>
          </div>

          {currentUserData && (
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-bold text-slate-900 dark:text-white">
                  Current Browser Session: {currentUserData.full_name || 'Verified Farmer'} ({currentUserData.phone_number})
                </span>
              </div>
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                {currentUserData.district || 'Rajkot'}, {currentUserData.state || 'Gujarat'}
              </span>
            </div>
          )}

          {analytics && analytics.users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Farmer Name</th>
                    <th className="py-2.5 px-3">Mobile</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Joined</th>
                    <th className="py-2.5 px-3">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {analytics.users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="py-3 px-3 font-mono text-slate-500">#{u.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{u.full_name}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300 flex items-center space-x-1">
                        <Smartphone className="w-3 h-3 text-slate-400" />
                        <span>{u.phone_masked}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-emerald-500" />
                          <span>{u.district}, {u.state}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] uppercase">
                          {u.auth_method}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(u.created_at)}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{formatDate(u.last_login)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              {analytics?.db_connected
                ? 'No farmers registered in PostgreSQL yet. Complete a Registration or OTP Login to see your first live database row here.'
                : 'Connect POSTGRES_URL in Vercel Storage to inspect live registered farmers from your database table.'}
            </div>
          )}
        </div>
      )}

      {/* Recent Real Visitors (`site_visits` Table) */}
      {(activeTab === 'overview' || activeTab === 'users') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>Real Human Visitors Log (`site_visits` Database Table)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Every human visitor recorded in PostgreSQL (automated bots excluded).
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-xl self-start sm:self-auto">
              {analytics?.recent_visits ? `${analytics.recent_visits.length} Recent Visits` : '0 Visits'}
            </span>
          </div>

          {analytics?.recent_visits && analytics.recent_visits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2 px-3">Visit ID</th>
                    <th className="py-2 px-3">Visitor ID</th>
                    <th className="py-2 px-3">Device</th>
                    <th className="py-2 px-3">Location</th>
                    <th className="py-2 px-3">Visited At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {analytics.recent_visits.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="py-2.5 px-3 font-mono text-slate-500">#{v.id}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">{v.visitor_id}</td>
                      <td className="py-2.5 px-3 capitalize font-semibold text-slate-800 dark:text-slate-200">{v.device_type}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{v.location}</td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{formatDate(v.visited_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              {analytics?.db_connected
                ? 'No human visits recorded yet in site_visits. Refresh the home page to record your first DB visit!'
                : 'Once PostgreSQL is linked and redeployed on Vercel, real visitor rows appear here automatically.'}
            </div>
          )}
        </div>
      )}

      {/* Real District Breakdown */}
      {(activeTab === 'overview' || activeTab === 'districts') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Real District Breakdown (From Registered Users)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Aggregated directly from the <code className="px-1 rounded bg-slate-100 dark:bg-slate-800">users</code> table.
            </p>
          </div>

          {analytics && analytics.districts.length > 0 ? (
            <div className="space-y-3">
              {analytics.districts.map((d, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-800 dark:text-slate-200">{d.name}</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                      {d.users_count} users ({d.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full"
                      style={{ width: `${Math.max(4, d.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              District statistics will populate automatically as real users register into PostgreSQL.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
