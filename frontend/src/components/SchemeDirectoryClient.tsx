'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight } from 'lucide-react';

export interface DirectorySearchItem {
  id: number;
  scheme_name: string;
  state: string;
  department: string;
  benefit: string;
  categoryLabel: string;
  href: string;
}

interface SchemeDirectoryClientProps {
  items: DirectorySearchItem[];
}

export const SchemeDirectoryClient: React.FC<SchemeDirectoryClientProps> = ({ items }) => {
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');

  const states = useMemo(() => {
    const uniq = Array.from(new Set(items.map((i) => i.state))).sort((a, b) => {
      if (a === 'All India') return -1;
      if (b === 'All India') return 1;
      return a.localeCompare(b);
    });
    return ['All', ...uniq];
  }, [items]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && selectedState === 'All') return [];
    return items
      .filter((item) => {
        const matchesState =
          selectedState === 'All' || item.state.toLowerCase() === selectedState.toLowerCase();
        if (!matchesState) return false;
        if (!q) return true;
        return (
          item.scheme_name.toLowerCase().includes(q) ||
          item.benefit.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.state.toLowerCase().includes(q) ||
          item.categoryLabel.toLowerCase().includes(q)
        );
      })
      .slice(0, 30);
  }, [items, query, selectedState]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-xs">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 990+ schemes (48+ Central & 940+ State: tractor, solar pump, PM-KISAN, i-Khedut, MahaDBT)..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          aria-label="Filter schemes by state"
          className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {states.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'Filter by State (All)' : st}
            </option>
          ))}
        </select>
      </div>

      {(query.trim() || selectedState !== 'All') && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing {matches.length} quick match{matches.length === 1 ? '' : 'es'}
              {matches.length === 30 ? ' (top 30)' : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedState('All');
              }}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Clear filter
            </button>
          </div>
          {matches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {matches.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700 transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <span>{item.state}</span>
                      <span>#{item.id}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                      {item.scheme_name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {item.benefit}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center space-x-1">
                    <span>View Eligibility & Apply</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
              No matching schemes found for this filter. Try clearing the search or checking Central schemes.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
