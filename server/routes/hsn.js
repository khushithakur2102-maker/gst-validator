/**
 * HSN validation routes + bulk combined endpoint.
 * @module routes/hsn
 */

const { Router } = require('express');
const { validateHsnBatch } = require('../controllers/hsnController');
const { validateGstins } = require('../services/gstinService');
const { validateHsnCodes } = require('../services/hsnService');

const router = Router();

/**
 * POST /api/validate-hsn
 * Body: { hsncodes: string[] }
 */
router.post('/validate-hsn', validateHsnBatch);

/**
 * POST /api/validate-bulk
 * Accepts combined CSV data with GSTIN and/or HSN columns.
 * Body: { gstins?: string[], hsncodes?: string[] }
 * Runs both validations and returns merged results.
 */
router.post('/validate-bulk', async (req, res, next) => {
  try {
    const { gstins = [], hsncodes = [] } = req.body;
    const startTime = Date.now();

    const gstinCleaned = (Array.isArray(gstins) ? gstins : [])
      .map((g) => (typeof g === 'string' ? g.trim().toUpperCase() : ''))
      .filter(Boolean);

    const hsnCleaned = (Array.isArray(hsncodes) ? hsncodes : [])
      .map((c) => (typeof c === 'string' ? c.trim() : String(c).trim()))
      .filter(Boolean);

    const [gstinResult, hsnResult] = await Promise.all([
      gstinCleaned.length > 0 ? validateGstins(gstinCleaned) : { results: [], summary: {} },
      hsnCleaned.length > 0 ? validateHsnCodes(hsnCleaned) : { results: [], summary: {} },
    ]);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    return res.json({
      gstinResults: gstinResult.results,
      gstinSummary: gstinResult.summary,
      hsnResults: hsnResult.results,
      hsnSummary: hsnResult.summary,
      processingTime: `${elapsed}s`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
