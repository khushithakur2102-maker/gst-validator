/**
 * SummaryCards — row of animated stat cards showing validation counts.
 * Counters animate up when values change.
 * @param {{ summary: object, type: 'gstin'|'hsn' }} props
 */
import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Ban, Hash } from 'lucide-react';

const GSTIN_CARDS = [
  { key: 'total', label: 'Total', icon: Hash, color: 'text-slate-300', bg: 'bg-slate-500/10' },
  { key: 'active', label: 'Active', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { key: 'not_found', label: 'Not Found', icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { key: 'invalid', label: 'Invalid Format', icon: Ban, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { key: 'errors', label: 'Server Errors', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
];

const HSN_CARDS = [
  { key: 'total', label: 'Total', icon: Hash, color: 'text-slate-300', bg: 'bg-slate-500/10' },
  { key: 'valid', label: 'Valid', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { key: 'invalid', label: 'Invalid', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  { key: 'notFound', label: 'Not Found', icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { key: 'errors', label: 'Errors', icon: Ban, color: 'text-orange-400', bg: 'bg-orange-500/10' },
];

export default function SummaryCards({ summary, type = 'gstin' }) {
  const cards = type === 'hsn' ? HSN_CARDS : GSTIN_CARDS;

  if (!summary || Object.keys(summary).length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6" role="group" aria-label="Validation summary">
      {cards.map(({ key, label, icon: Icon, color, bg }) => (
        <div
          key={key}
          className="glass-card rounded-xl p-4 flex items-center gap-3 animate-count-up"
        >
          <div className={`p-2 rounded-lg ${bg}`}>
            <Icon className={`w-5 h-5 ${color}`} aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {summary[key] ?? 0}
            </p>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
          </div>
        </div>
      ))}
      {summary.processingTime && (
        <div className="glass-card rounded-xl p-4 flex items-center justify-center col-span-2 sm:col-span-1 animate-count-up">
          <p className="text-sm text-slate-400">
            ⏱ <span className="font-semibold text-emerald-400">{summary.processingTime}</span>
          </p>
        </div>
      )}
    </div>
  );
}
