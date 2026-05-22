/**
 * UploadPanel — drag-and-drop file upload zone for CSV/TXT files.
 * Uses react-dropzone. Auto-detects GSTIN vs HSN columns.
 * Shows a collapsible file format guide.
 * @param {{
 *   onFileParsed: (data: { gstins: string[], hsncodes: string[] }) => void,
 *   isProcessing: boolean
 * }} props
 */
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { parseCSVFile, parseTxtFile } from '../utils/csvParser';
import toast from 'react-hot-toast';

export default function UploadPanel({ onFileParsed, isProcessing = false }) {
  const [showGuide, setShowGuide] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');

  const onDrop = useCallback(
    async (acceptedFiles) => {
      setParseError('');
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setFileName(file.name);

      try {
        const ext = file.name.split('.').pop().toLowerCase();

        if (ext === 'csv' || ext === 'tsv') {
          const parsed = await parseCSVFile(file);

          if (parsed.gstins.length === 0 && parsed.hsncodes.length === 0) {
            setParseError('No GSTIN or HSN columns detected. Check the file format guide below.');
            return;
          }

          toast.success(
            `Parsed ${parsed.gstins.length} GSTINs and ${parsed.hsncodes.length} HSN codes`
          );
          onFileParsed({ gstins: parsed.gstins, hsncodes: parsed.hsncodes });
        } else if (ext === 'txt') {
          const lines = await parseTxtFile(file);
          if (lines.length === 0) {
            setParseError('File is empty.');
            return;
          }

          // Auto-detect: if lines look like GSTINs (15 chars, alphanumeric)
          const looksLikeGstin = lines.some((l) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(l));
          const looksLikeHsn = lines.some((l) => /^\d{2,8}$/.test(l));

          const gstins = looksLikeGstin ? lines.filter((l) => l.length >= 15) : [];
          const hsncodes = looksLikeHsn ? lines.filter((l) => /^\d+$/.test(l)) : [];

          toast.success(`Parsed ${gstins.length} GSTINs and ${hsncodes.length} HSN codes`);
          onFileParsed({ gstins, hsncodes });
        } else {
          setParseError('Unsupported file type. Please upload a CSV or TXT file.');
        }
      } catch (err) {
        setParseError(err.message || 'Failed to parse file.');
        toast.error('File parsing failed');
      }
    },
    [onFileParsed]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'text/plain': ['.txt'],
      'text/tab-separated-values': ['.tsv'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`drop-zone cursor-pointer ${isDragActive ? 'active' : ''} ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
        role="button"
        aria-label="Upload CSV or TXT file"
      >
        <input {...getInputProps()} aria-label="File upload input" />
        <div className="flex flex-col items-center gap-3">
          <div className="p-4 rounded-2xl bg-emerald-500/10 mb-2">
            <Upload className={`w-8 h-8 ${isDragActive ? 'text-emerald-400' : 'text-slate-500'}`} aria-hidden="true" />
          </div>
          {isDragActive ? (
            <p className="text-emerald-400 font-medium text-lg">Drop your file here…</p>
          ) : (
            <>
              <p className="text-slate-300 font-medium text-lg">Drop your CSV or TXT file here</p>
              <p className="text-slate-500 text-sm">or click to browse</p>
            </>
          )}
          {fileName && !parseError && (
            <div className="flex items-center gap-2 mt-2 px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-sm font-medium">
              <FileText className="w-4 h-4" aria-hidden="true" />
              {fileName}
            </div>
          )}
        </div>
      </div>

      {/* Error message */}
      {parseError && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>{parseError}</span>
        </div>
      )}

      {/* File format guide */}
      <div className="glass-card rounded-xl overflow-hidden">
        <button
          onClick={() => setShowGuide((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-400 hover:text-slate-300 transition"
          aria-expanded={showGuide}
          aria-label="Toggle file format guide"
        >
          <span>📄 File Format Guide</span>
          {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showGuide && (
          <div className="px-4 pb-4 text-sm text-slate-400 space-y-3 animate-fade-in">
            <div>
              <p className="font-medium text-slate-300 mb-1">Accepted CSV column names:</p>
              <code className="text-xs bg-slate-800 px-2 py-1 rounded">
                GSTIN, GST, GST_NO | HSN, HSN_CODE, SAC
              </code>
            </div>
            <div>
              <p className="font-medium text-slate-300 mb-1">Sample CSV rows:</p>
              <pre className="text-xs bg-slate-800 px-3 py-2 rounded-lg overflow-x-auto">
{`GSTIN,HSN
27AAPFU0939F1ZV,1001
29ABCDE1234F1Z5,8471
07AAGCC1935D1ZD,9983`}
              </pre>
            </div>
            <p className="text-xs text-slate-600">
              TXT files: one entry per line (auto-detects GSTIN vs HSN).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
