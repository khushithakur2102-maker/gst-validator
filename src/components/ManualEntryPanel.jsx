/**
 * ManualEntryPanel — textarea for pasting GSTINs or HSN codes.
 * Shows real-time client-side format validation indicators as user types.
 * Has a "Validate Now" button that calls the backend API.
 * @param {{
 *   type: 'gstin'|'hsn',
 *   onValidate: (items: string[]) => void,
 *   isValidating: boolean
 * }} props
 */
import React, { useState, useMemo } from 'react';
import { CheckCircle, XCircle, AlertCircle, Send } from 'lucide-react';
import { validateGstin, parseGstinInput } from '../utils/gstinValidator';
import { validateHsn, parseHsnInput } from '../utils/hsnValidator';

export default function ManualEntryPanel({ type = 'gstin', onValidate, isValidating = false }) {
  const [text, setText] = useState('');

  /** Parse and client-validate all entries in real time */
  const liveState = useMemo(() => {
    const raw = type === 'gstin' ? parseGstinInput(text) : parseHsnInput(text);
    if (raw.length === 0) return { items: [], valid: 0, invalid: 0, total: 0 };

    const checked = raw.map((item) =>
      type === 'gstin' ? validateGstin(item) : validateHsn(item)
    );

    const valid = checked.filter((c) =>
      type === 'gstin' ? c.clientStatus === 'FORMAT_VALID' : c.formatValid
    ).length;

    return {
      items: raw,
      checked,
      total: raw.length,
      valid,
      invalid: raw.length - valid,
    };
  }, [text, type]);

  function handleValidate() {
    if (liveState.items.length === 0) return;
    onValidate(liveState.items);
  }

  const isGstin = type === 'gstin';
  const placeholder = isGstin
    ? 'Paste GSTINs here — one per line or comma-separated\n\nExample:\n27AAPFU0939F1ZV\n29ABCDE1234F1Z5\n07AAGCC1935D1ZD'
    : 'Paste HSN/SAC codes here — one per line or comma-separated\n\nExample:\n1001\n8471\n9983';

  return (
    <div className="space-y-4">
      {/* Textarea */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          rows={8}
          aria-label={`Enter ${isGstin ? 'GSTINs' : 'HSN codes'} for validation`}
          className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 resize-y font-mono transition-colors"
        />
      </div>

      {/* Live counter */}
      {liveState.total > 0 && (
        <div className="flex flex-wrap items-center gap-4 text-sm animate-fade-in">
          <span className="flex items-center gap-1 text-slate-400">
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
            {liveState.total} {isGstin ? 'GSTINs' : 'codes'} detected
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckCircle className="w-4 h-4" aria-hidden="true" />
            {liveState.valid} valid format
          </span>
          {liveState.invalid > 0 && (
            <span className="flex items-center gap-1 text-red-400">
              <XCircle className="w-4 h-4" aria-hidden="true" />
              {liveState.invalid} errors
            </span>
          )}
        </div>
      )}

      {/* Validate button */}
      <button
        onClick={handleValidate}
        disabled={isValidating || liveState.total === 0}
        className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-base transition-all duration-200 ${
          isValidating || liveState.total === 0
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
            : 'bg-emerald-500 hover:bg-emerald-400 text-navy-900 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.01]'
        }`}
        aria-label="Validate now"
      >
        {isValidating ? (
          <>
            <RefreshIcon />
            Validating…
          </>
        ) : (
          <>
            <Send className="w-5 h-5" aria-hidden="true" />
            Validate Now
          </>
        )}
      </button>

      <p className="text-xs text-slate-600 text-center">
        Supports up to 500 {isGstin ? 'GSTINs' : 'HSN codes'} per batch
      </p>
    </div>
  );
}

/** Simple spinning refresh icon for loading state */
function RefreshIcon() {
  return (
    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
