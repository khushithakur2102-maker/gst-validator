/**
 * LoadingBar — animated progress bar shown during batch validation.
 * Displays current progress count and percentage.
 * @param {{ current: number, total: number, visible: boolean }} props
 */
import React from 'react';

export default function LoadingBar({ current = 0, total = 0, visible = false }) {
  if (!visible) return null;

  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="w-full animate-fade-in" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Validation progress">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-slate-300">
          Validating {current} of {total}…
        </span>
        <span className="text-sm font-semibold text-emerald-400">{pct}%</span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
