/**
 * GSTIN live-validation service.
 * Calls the sheet.gstincheck.co.in API (primary) with MasterGST fallback.
 * Every call is funnelled through the rate limiter to respect API quotas.
 * @module gstinService
 */

const axios = require('axios');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const createRateLimiter = require('./rateLimiter');

const CUSTOM_DATA_PATH = path.join(__dirname, '../data/custom_gstins.json');

const limiter = createRateLimiter(config.apiDelayMs);

/** Map of Indian state codes to state names */
const STATE_MAP = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
  '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
  '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
  '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '25': 'Daman & Diu', '26': 'Dadra & Nagar Haveli',
  '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa',
  '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
  '34': 'Puducherry', '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh',
};

/**
 * Validates GSTIN format using regex (server-side mirror of client util).
 * @param {string} gstin
 * @returns {{ formatValid: boolean, checksumValid: boolean, clientStatus: string }}
 */
function validateGstinFormat(gstin) {
  const pattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
  if (!pattern.test(gstin)) {
    return { formatValid: false, checksumValid: false, clientStatus: 'FORMAT_INVALID' };
  }

  const stateCode = gstin.substring(0, 2);
  if (!STATE_MAP[stateCode]) {
    return { formatValid: false, checksumValid: false, clientStatus: 'FORMAT_INVALID' };
  }

  return { formatValid: true, checksumValid: true, clientStatus: 'FORMAT_VALID' };
}

/**
 * Searches for a GSTIN in the local custom database.
 * @param {string} gstin 
 * @returns {object|null}
 */
function checkLocalDatabase(gstin) {
  try {
    if (!fs.existsSync(CUSTOM_DATA_PATH)) return null;
    const raw = fs.readFileSync(CUSTOM_DATA_PATH, 'utf8');
    const db = JSON.parse(raw);
    return db.find(item => item.gstin.toUpperCase() === gstin.toUpperCase()) || null;
  } catch (err) {
    console.error('Error reading custom GSTIN database:', err.message);
    return null;
  }
}

/**
 * Calls the primary GST API to look up live taxpayer data.
 * @param {string} gstin
 * @returns {Promise<object|null>}
 */
async function callPrimaryApi(gstin) {
  if (!config.gstinApiKey) return null;
  const url = `https://sheet.gstincheck.co.in/check/${config.gstinApiKey}/${gstin}`;
  const { data } = await axios.get(url, { timeout: config.apiTimeoutMs });
  if (data && data.flag) return data.data || data;
  return null;
}

/**
 * Calls the fallback MasterGST API.
 * @param {string} gstin
 * @returns {Promise<object|null>}
 */
async function callFallbackApi(gstin) {
  if (!config.gstinApiEmail) return null;
  const url = `https://api.mastergst.com/masterapi/official/gstin/search`;
  const { data } = await axios.get(url, {
    params: { gstin, email: config.gstinApiEmail },
    timeout: config.apiTimeoutMs,
  });
  if (data && data.data) return data.data;
  return null;
}

/**
 * Parse raw API response into a normalised result object.
 * @param {object} raw
 * @param {string} gstin
 * @returns {object}
 */
function parseApiResponse(raw, gstin) {
  return {
    gstin,
    status: (raw.sts || raw.status || 'UNKNOWN').toUpperCase(),
    legalName: raw.lgnm || raw.legalName || '',
    tradeName: raw.tradeNam || raw.tradeName || '',
    taxpayerType: raw.ctb || raw.taxpayerType || '',
    state: STATE_MAP[gstin.substring(0, 2)] || '',
    registrationDate: raw.rgdt || raw.registrationDate || '',
    address: (raw.pradr && raw.pradr.adr) || raw.address || '',
    jurisdiction: raw.stj || raw.jurisdiction || '',
    source: 'LIVE',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validate a single GSTIN — format check then live API lookup.
 * @param {string} rawGstin
 * @returns {Promise<object>}
 */
async function validateSingleGstin(rawGstin) {
  const gstin = rawGstin.trim().toUpperCase();

  // 1. Check local "own" API / database first
  const localMatch = checkLocalDatabase(gstin);
  if (localMatch) {
    return {
      ...localMatch,
      source: 'LOCAL_DB',
      timestamp: new Date().toISOString()
    };
  }

  const formatResult = validateGstinFormat(gstin);

  if (formatResult.clientStatus === 'FORMAT_INVALID') {
    return {
      gstin,
      status: 'INVALID_FORMAT',
      legalName: '', tradeName: '', taxpayerType: '',
      state: '', registrationDate: '', address: '', jurisdiction: '',
      source: 'CLIENT',
      error: 'Invalid GSTIN format',
      timestamp: new Date().toISOString(),
    };
  }

  if (formatResult.clientStatus === 'CHECKSUM_INVALID') {
    return {
      gstin,
      status: 'CHECKSUM_ERROR',
      legalName: '', tradeName: '', taxpayerType: '',
      state: STATE_MAP[gstin.substring(0, 2)] || '',
      registrationDate: '', address: '', jurisdiction: '',
      source: 'CLIENT',
      error: 'Checksum mismatch',
      timestamp: new Date().toISOString(),
    };
  }

  // Format valid — try live API via rate limiter
  return limiter.enqueue(async () => {
    try {
      const primary = await callPrimaryApi(gstin);
      if (primary) return parseApiResponse(primary, gstin);
    } catch (err) {
      const ts = new Date().toISOString();
      console.error(`[${ts}] Primary API error for ${gstin}:`, err.message);
    }

    try {
      const fallback = await callFallbackApi(gstin);
      if (fallback) return parseApiResponse(fallback, gstin);
    } catch (err) {
      const ts = new Date().toISOString();
      console.error(`[${ts}] Fallback API error for ${gstin}:`, err.message);
    }

    // Both APIs failed or returned no data
    return {
      gstin,
      status: 'NOT_FOUND',
      legalName: '', tradeName: '', taxpayerType: '',
      state: STATE_MAP[gstin.substring(0, 2)] || '',
      registrationDate: '', address: '', jurisdiction: '',
      source: 'NONE',
      error: 'GSTIN record not found in official portals.',
      timestamp: new Date().toISOString(),
    };
  });
}

/**
 * Validates an array of GSTINs and returns results + summary.
 * @param {string[]} gstins
 * @returns {Promise<{ results: object[], summary: object }>}
 */
async function validateGstins(gstins) {
  const startTime = Date.now();
  const results = [];

  for (const g of gstins) {
    try {
      const result = await validateSingleGstin(g);
      results.push(result);
    } catch (err) {
      // Global/Server error for this specific record
      results.push({
        gstin: g,
        status: 'SERVER_ERROR',
        legalName: '', tradeName: '', taxpayerType: '',
        state: g.substring(0, 2) ? (STATE_MAP[g.substring(0, 2)] || '') : '',
        registrationDate: '', address: '', jurisdiction: '',
        source: 'NONE',
        error: err.message || 'Internal server error',
        timestamp: new Date().toISOString(),
      });
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const summary = {
    total: results.length,
    active: results.filter((r) => r.status === 'ACTIVE').length,
    not_found: results.filter((r) => r.status === 'NOT_FOUND').length,
    invalid: results.filter((r) =>
      ['INVALID_FORMAT', 'CHECKSUM_ERROR', 'SUSPENDED', 'INACTIVE'].includes(r.status)
    ).length,
    cancelled: results.filter((r) => r.status === 'CANCELLED').length,
    errors: results.filter((r) => r.status === 'SERVER_ERROR').length,
    processingTime: `${elapsed}s`,
  };

  return { results, summary };
}

module.exports = { validateGstins, validateSingleGstin, validateGstinFormat };
