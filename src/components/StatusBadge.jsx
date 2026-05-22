/**
 * StatusBadge — displays a coloured pill badge based on validation status.
 * Green = ACTIVE/VALID, Red = CANCELLED/INVALID/FORMAT_ERROR,
 * Yellow = NOT_FOUND/API_ERROR, Gray = CHECKSUM_ERROR/UNKNOWN
 * @param {{ status: string, className?: string }} props
 */
import React from 'react';

const STATUS_STYLES = {
  ACTIVE: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  INVALID_FORMAT: 'bg-red-500/20 text-red-500 border-red-500/30',
  NOT_FOUND: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  SUSPENDED: 'bg-red-500/20 text-red-400 border-red-500/30',
  INACTIVE: 'bg-red-500/20 text-red-400 border-red-500/30',
  SERVER_ERROR: 'bg-red-900/40 text-red-200 border-red-500/20',
  CHECKSUM_ERROR: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  UNKNOWN: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.UNKNOWN;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style} ${className}`}
      aria-label={`Status: ${status}`}
    >
      {status}
    </span>
  );
}
