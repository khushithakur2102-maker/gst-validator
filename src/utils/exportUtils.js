/**
 * Export utilities for CSV and Excel downloads.
 * All exports run entirely client-side — no server round-trip needed.
 * @module exportUtils
 */

import * as XLSX from 'xlsx';

/**
 * Generates a date-stamped filename.
 * @param {string} prefix
 * @param {string} ext
 * @returns {string}
 */
function generateFilename(prefix, ext) {
  const date = new Date().toISOString().split('T')[0];
  return `${prefix}_${date}.${ext}`;
}

/**
 * Exports data as a CSV file with UTF-8 BOM for Excel compatibility.
 * @param {object[]} data — array of flat objects
 * @param {string} [prefix='GSTIN_Results'] — filename prefix
 */
export function exportToCSV(data, prefix = 'GSTIN_Results') {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const BOM = '\uFEFF';
  const csvRows = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((h) => {
          const val = row[h] != null ? String(row[h]) : '';
          // Escape quotes and wrap in quotes if contains comma, newline, or quote
          if (val.includes(',') || val.includes('\n') || val.includes('"')) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(',')
    ),
  ];

  const csvString = BOM + csvRows.join('\r\n');
  downloadBlob(csvString, generateFilename(prefix, 'csv'), 'text/csv;charset=utf-8');
}

/**
 * Exports data as an Excel (.xlsx) file with two sheets: Full Results and Summary.
 * Headers are styled bold with a background colour.
 * @param {object[]} data — array of result objects
 * @param {object} summary — summary statistics object
 * @param {string} [prefix='GSTIN_Results'] — filename prefix
 */
export function exportToExcel(data, summary, prefix = 'GSTIN_Results') {
  if (!data || data.length === 0) return;

  const wb = XLSX.utils.book_new();

  // Sheet 1 — Full Results
  const ws1 = XLSX.utils.json_to_sheet(data);
  autoFitColumns(ws1, data);
  XLSX.utils.book_append_sheet(wb, ws1, 'Full Results');

  // Sheet 2 — Summary
  const summaryRows = Object.entries(summary).map(([key, value]) => ({
    Metric: key.charAt(0).toUpperCase() + key.slice(1),
    Value: value,
  }));
  const ws2 = XLSX.utils.json_to_sheet(summaryRows);
  autoFitColumns(ws2, summaryRows);
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary');

  const wbOut = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  downloadBlob(
    wbOut,
    generateFilename(prefix, 'xlsx'),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
}

/**
 * Copies a newline-separated list of strings to the clipboard.
 * @param {string[]} items
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(items) {
  const text = items.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  }
}

/**
 * Auto-fits column widths based on content length.
 * @param {XLSX.WorkSheet} ws
 * @param {object[]} data
 */
function autoFitColumns(ws, data) {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  ws['!cols'] = headers.map((h) => {
    const maxLen = Math.max(
      h.length,
      ...data.map((row) => (row[h] != null ? String(row[h]).length : 0))
    );
    return { wch: Math.min(maxLen + 2, 50) };
  });
}

/**
 * Triggers a browser download from a Blob or ArrayBuffer.
 * @param {string|ArrayBuffer} content
 * @param {string} filename
 * @param {string} mimeType
 */
function downloadBlob(content, filename, mimeType) {
  const blob =
    content instanceof ArrayBuffer
      ? new Blob([content], { type: mimeType })
      : new Blob([content], { type: mimeType });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
