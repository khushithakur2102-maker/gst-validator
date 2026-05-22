/**
 * SearchFilterBar — Premium search and filter controls for validation results.
 * Supports real-time text search (GSTIN/Legal Name) and status-based filtering.
 * @param {{
 *   searchQuery: string,
 *   onSearchChange: (q: string) => void,
 *   activeFilter: string,
 *   onFilterChange: (f: string) => void
 * }} props
 */
import React from 'react';
import { Search, Filter, X } from 'lucide-react';

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange
}) {
  return (
    <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
      {/* Search Input */}
      <div className="relative w-full md:w-96 group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by GSTIN or Legal Name..."
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Options */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full no-scrollbar">
        <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mr-2 whitespace-nowrap">
          <Filter className="w-3.5 h-3.5" />
          Filter:
        </div>
        
        <button
          onClick={() => onFilterChange('ALL')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
            activeFilter === 'ALL'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
              : 'bg-slate-800/40 text-slate-500 border-slate-700/50 hover:border-slate-600'
          }`}
        >
          ALL RESULTS
        </button>

        {['ACTIVE', 'NOT_FOUND', 'INVALID_FORMAT'].map((status) => (
          <button
            key={status}
            onClick={() => onFilterChange(status)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              activeFilter === status
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-slate-800/40 text-slate-500 border-slate-700/50 hover:border-slate-600'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
}
