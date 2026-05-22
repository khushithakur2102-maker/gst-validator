/**
 * Server configuration — loads environment variables via dotenv.
 * All API keys and settings are read from .env (never hardcoded).
 * @module config
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const config = {
  /** @type {number} Server port */
  port: parseInt(process.env.PORT, 10) || 5000,

  /** @type {string} Node environment */
  nodeEnv: process.env.NODE_ENV || 'development',

  /** @type {string} GSTIN check API key (sheet.gstincheck.co.in) */
  gstinApiKey: process.env.GSTIN_API_KEY || '',

  /** @type {string} MasterGST API email */
  gstinApiEmail: process.env.GSTIN_API_EMAIL || '',

  /** @type {string} FastGST API key for HSN lookups */
  fastGstApiKey: process.env.FASTGST_API_KEY || '',

  /** @type {number} Delay in ms between consecutive API calls */
  apiDelayMs: 300,

  /** @type {number} Axios request timeout in ms */
  apiTimeoutMs: 10000,

  /** @type {string[]} Allowed CORS origins */
  corsOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
};

module.exports = config;
