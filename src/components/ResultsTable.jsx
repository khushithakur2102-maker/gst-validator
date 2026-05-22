/**
 * ResultsTable — sortable, expandable data table for validation results.
 * Supports both GSTIN and HSN result formats. Each row has copy, re-validate actions,
 * and an expandable detail section showing full address and jurisdiction.
 * @param {{ results: object[], type: 'gstin'|'hsn', onRevalidate?: (item: object) => void }} props
 */
import React, { useState, useMemo } from 'react';
import { Copy, RefreshCw, ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';
import StatusBadge from './StatusBadge';
import toast from 'react-hot-toast';

const GSTIN_COLUMNS = [
  { key: 'gstin', label: 'GSTIN' },
  { key: 'status', label: 'Status' },
  { key: 'legalName', label: 'Legal Name' },
  { key: 'tradeName', label: 'Trade Name' },
  { key: 'state', label: 'State' },
  { key: 'registrationDate', label: 'Reg. Date' },
  { key: 'taxpayerType', label: 'Type' },
];

const HSN_COLUMNS = [
  { key: 'hsnCode', label: 'HSN Code' },
  { key: 'status', label: 'Status' },
  { key: 'description', label: 'Description' },
  { key: 'gstRate', label: 'GST Rate' },
  { key: 'chapter', label: 'Chapter' },
  { key: 'source', label: 'Source' },
];

export default function ResultsTable({ results = [], type = 'gstin', onRevalidate }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [expandedRow, setExpandedRow] = useState(null);

  const columns = type === 'hsn' ? HSN_COLUMNS : GSTIN_COLUMNS;

  const sorted = useMemo(() => {
    if (!sortKey) return results;
    return [...results].sort((a, b) => {
      const aVal = (a[sortKey] || '').toString().toLowerCase();
      const bVal = (b[sortKey] || '').toString().toLowerCase();
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [results, sortKey, sortDir]);

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  async function handleCopy(value) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Copied!');
    } catch {
      toast.error('Copy failed');
    }
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="text-5xl mb-4" aria-hidden="true">📋</div>
        <p className="text-slate-400 text-lg font-medium">No results yet</p>
        <p className="text-slate-600 text-sm mt-1">
          Paste {type === 'hsn' ? 'HSN codes' : 'GSTINs'} above or upload a file to begin validation
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800/50">
      <table className="results-table w-full min-w-[700px]" role="table" aria-label={`${type.toUpperCase()} validation results`}>
        <thead className="bg-slate-800/40">
          <tr>
            <th className="w-8" />
            {columns.map(({ key, label }) => (
              <th
                key={key}
                className="cursor-pointer select-none hover:text-slate-200 transition-colors"
                onClick={() => handleSort(key)}
                aria-sort={sortKey === key ? sortDir === 'asc' ? 'ascending' : 'descending' : 'none'}
              >
                <div className="flex items-center gap-1">
                  {label}
                  <ArrowUpDown className={`w-3 h-3 ${sortKey === key ? 'text-emerald-400' : 'text-slate-600'}`} aria-hidden="true" />
                </div>
              </th>
            ))}
            <th className="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, idx) => {
            const id = row.gstin || row.hsnCode || idx;
            const isExpanded = expandedRow === idx;
            return (
              <React.Fragment key={`${id}-${idx}`}>
                <tr className="animate-slide-up" style={{ animationDelay: `${Math.min(idx * 30, 300)}ms` }}>
                  <td>
                    <button
                      onClick={() => setExpandedRow(isExpanded ? null : idx)}
                      className="p-1 rounded hover:bg-slate-700 transition"
                      aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded
                        ? <ChevronUp className="w-4 h-4 text-slate-400" />
                        : <ChevronDown className="w-4 h-4 text-slate-500" />
                      }
                    </button>
                  </td>
                  {columns.map(({ key }) => (
                    <td key={key}>
                      {key === 'status' ? (
                        <StatusBadge status={row[key] || 'UNKNOWN'} />
                      ) : key === 'source' ? (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          row[key] === 'LIVE' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-600/30 text-slate-400'
                        }`}>
                          {row[key] || '-'}
                        </span>
                      ) : (
                        <span className="truncate max-w-[200px] block" title={row[key] || '-'}>
                          {row[key] || '-'}
                        </span>
                      )}
                    </td>
                  ))}
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleCopy(row.gstin || row.hsnCode || '')}
                        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition"
                        aria-label={`Copy ${type === 'hsn' ? 'HSN code' : 'GSTIN'}`}
                        title="Copy"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {onRevalidate && (
                        <button
                          onClick={() => onRevalidate(row)}
                          className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-emerald-400 transition"
                          aria-label="Re-validate this entry"
                          title="Re-validate"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="animate-fade-in">
                    <td colSpan={columns.length + 2} className="bg-slate-800/20 px-8 py-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        {type === 'gstin' ? (
                          <>
                            <div><span className="text-slate-500">Address:</span> <span className="text-slate-300">{row.address || 'N/A'}</span></div>
                            <div><span className="text-slate-500">Jurisdiction:</span> <span className="text-slate-300">{row.jurisdiction || 'N/A'}</span></div>
                            <div><span className="text-slate-500">Source:</span> <span className="text-slate-300">{row.source || 'N/A'}</span></div>
                            {row.error && <div><span className="text-slate-500">Error:</span> <span className="text-red-400">{row.error}</span></div>}
                          </>
                        ) : (
                          <>
                            <div><span className="text-slate-500">Section:</span> <span className="text-slate-300">{row.section || 'N/A'}</span></div>
                            <div><span className="text-slate-500">Type:</span> <span className="text-slate-300">{row.type || 'N/A'}</span></div>
                            {row.error && <div><span className="text-slate-500">Error:</span> <span className="text-red-400">{row.error}</span></div>}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
