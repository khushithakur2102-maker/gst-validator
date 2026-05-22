/**
 * HSN / SAC code validation service.
 * Calls FastGST API for live data; falls back to hsn_master.json offline dataset.
 * @module hsnService
 */

const axios = require('axios');
const path = require('path');
const config = require('../config');
const createRateLimiter = require('./rateLimiter');

const limiter = createRateLimiter(config.apiDelayMs);

/** @type {Record<string, object>} Offline HSN master data */
let hsnMaster = {};
try {
  hsnMaster = require(path.resolve(__dirname, '..', 'data', 'hsn_master.json'));
} catch (err) {
  console.warn('[HSN] Could not load hsn_master.json — offline fallback unavailable.');
}

/**
 * Validates HSN / SAC format.
 * Accepted lengths: 2, 4, 6, or 8 digits. SAC codes start with 99 and are 6 digits.
 * @param {string} code
 * @returns {{ code: string, formatValid: boolean, type: 'HSN'|'SAC'|'INVALID' }}
 */
function validateHsnFormat(code) {
  const cleaned = code.trim();
  if (!/^\d+$/.test(cleaned)) {
    return { code: cleaned, formatValid: false, type: 'INVALID' };
  }

  const validLengths = [2, 4, 6, 8];
  if (!validLengths.includes(cleaned.length)) {
    return { code: cleaned, formatValid: false, type: 'INVALID' };
  }

  if (cleaned.startsWith('99') && cleaned.length === 6) {
    return { code: cleaned, formatValid: true, type: 'SAC' };
  }

  return { code: cleaned, formatValid: true, type: 'HSN' };
}

/**
 * Attempts to look up an HSN code via the FastGST API.
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function callFastGstApi(code) {
  if (!config.fastGstApiKey) return null;
  const url = `https://api.fastgst.com/gstn/hsn`;
  const { data } = await axios.get(url, {
    params: { hsn: code, apikey: config.fastGstApiKey },
    timeout: config.apiTimeoutMs,
  });
  if (data && !data.error) return data;
  return null;
}

/**
 * Look up HSN code in the offline master dataset.
 * @param {string} code
 * @returns {object|null}
 */
function lookupOffline(code) {
  const entry = hsnMaster[code];
  if (!entry) return null;
  return {
    hsnCode: code,
    status: 'VALID',
    description: entry.description || '',
    gstRate: entry.gstRate || '',
    chapter: entry.chapter || code.substring(0, 2),
    section: entry.section || '',
    source: 'OFFLINE',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validate a single HSN code — format check, live API, then offline fallback.
 * @param {string} rawCode
 * @returns {Promise<object>}
 */
async function validateSingleHsn(rawCode) {
  const fmt = validateHsnFormat(rawCode);

  if (!fmt.formatValid) {
    return {
      hsnCode: fmt.code,
      status: 'FORMAT_ERROR',
      description: '',
      gstRate: '',
      chapter: '',
      section: '',
      source: 'CLIENT',
      type: fmt.type,
      error: 'Invalid HSN/SAC format',
      timestamp: new Date().toISOString(),
    };
  }

  // Try live API via rate limiter
  const liveResult = await limiter.enqueue(async () => {
    try {
      const apiData = await callFastGstApi(fmt.code);
      if (apiData) {
        return {
          hsnCode: fmt.code,
          status: 'VALID',
          description: apiData.description || apiData.desc || '',
          gstRate: apiData.gstRate || apiData.rate || '',
          chapter: apiData.chapter || fmt.code.substring(0, 2),
          section: apiData.section || '',
          source: 'LIVE',
          type: fmt.type,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err) {
      const ts = new Date().toISOString();
      console.error(`[${ts}] FastGST API error for ${fmt.code}:`, err.message);
    }
    return null;
  });

  if (liveResult) return liveResult;

  // Offline fallback
  const offlineResult = lookupOffline(fmt.code);
  if (offlineResult) {
    offlineResult.type = fmt.type;
    return offlineResult;
  }

  return {
    hsnCode: fmt.code,
    status: 'NOT_FOUND',
    description: '',
    gstRate: '',
    chapter: fmt.code.substring(0, 2),
    section: '',
    source: 'NONE',
    type: fmt.type,
    error: 'Code not found in API or offline database',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validates an array of HSN codes and returns results + summary.
 * @param {string[]} codes
 * @returns {Promise<{ results: object[], summary: object }>}
 */
async function validateHsnCodes(codes) {
  const startTime = Date.now();
  const results = [];

  for (const code of codes) {
    const result = await validateSingleHsn(code);
    results.push(result);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const summary = {
    total: results.length,
    valid: results.filter((r) => r.status === 'VALID').length,
    invalid: results.filter((r) => r.status === 'FORMAT_ERROR').length,
    notFound: results.filter((r) => r.status === 'NOT_FOUND').length,
    errors: results.filter((r) => r.status === 'API_ERROR').length,
    processingTime: `${elapsed}s`,
  };

  return { results, summary };
}

module.exports = { validateHsnCodes, validateSingleHsn, validateHsnFormat };
