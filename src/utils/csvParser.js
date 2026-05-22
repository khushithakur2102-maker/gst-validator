/**
 * CSV file parser using PapaParse.
 * Auto-detects GSTIN and HSN columns from uploaded CSV/TXT files.
 * @module csvParser
 */

import Papa from 'papaparse';

/**
 * Known column name aliases for GSTIN detection (case-insensitive).
 * @type {string[]}
 */
const GSTIN_ALIASES = ['gstin', 'gst', 'gst_no', 'gst_number', 'gstin_no', 'gstno', 'gst number'];

/**
 * Known column name aliases for HSN detection (case-insensitive).
 * @type {string[]}
 */
const HSN_ALIASES = ['hsn', 'hsn_code', 'hsncode', 'hsn code', 'sac', 'sac_code', 'saccode', 'hsn/sac'];

/**
 * Parses a CSV or TXT file and auto-detects GSTIN and HSN columns.
 * @param {File} file — the uploaded File object
 * @returns {Promise<{ gstins: string[], hsncodes: string[], headers: string[], rows: object[], detectedColumns: { gstin: string|null, hsn: string|null } }>}
 */
export function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error(`CSV parse error: ${results.errors[0].message}`));
          return;
        }

        const headers = results.meta.fields || [];
        const rows = results.data;

        // Auto-detect columns
        const gstinCol = findColumn(headers, GSTIN_ALIASES);
        const hsnCol = findColumn(headers, HSN_ALIASES);

        const gstins = gstinCol
          ? rows.map((r) => (r[gstinCol] || '').trim().toUpperCase()).filter(Boolean)
          : [];

        const hsncodes = hsnCol
          ? rows.map((r) => (r[hsnCol] || '').trim()).filter(Boolean)
          : [];

        resolve({
          gstins,
          hsncodes,
          headers,
          rows,
          detectedColumns: { gstin: gstinCol, hsn: hsnCol },
        });
      },
      error: (err) => {
        reject(new Error(`CSV parse error: ${err.message}`));
      },
    });
  });
}

/**
 * Parses a plain text file (one entry per line) and returns the entries.
 * Each line is treated as either a GSTIN or HSN code.
 * @param {File} file
 * @returns {Promise<string[]>}
 */
export function parseTxtFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text
        .split(/[\r\n]+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      resolve(lines);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}

/**
 * Finds a matching column name from the headers using alias list.
 * @param {string[]} headers
 * @param {string[]} aliases
 * @returns {string|null}
 */
function findColumn(headers, aliases) {
  for (const header of headers) {
    const lower = header.toLowerCase().trim();
    if (aliases.includes(lower)) return header;
  }
  return null;
}

/**
 * Returns the accepted file extensions as a string for file inputs.
 * @returns {string}
 */
export function getAcceptedFileTypes() {
  return '.csv,.txt,.tsv';
}
