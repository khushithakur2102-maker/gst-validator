/**
 * GSTIN validation controller.
 * Handles POST /api/validate-gstin and POST /api/validate-bulk (GSTIN portion).
 * @module gstinController
 */

const { validateGstins } = require('../services/gstinService');

/**
 * POST /api/validate-gstin
 * Accepts { gstins: string[] } and returns validated results with summary.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function validateGstinBatch(req, res, next) {
  try {
    const { gstins } = req.body;

    if (!gstins || !Array.isArray(gstins) || gstins.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'Request body must contain a non-empty "gstins" array.',
      });
    }

    if (gstins.length > 500) {
      return res.status(400).json({
        error: true,
        message: 'Maximum 500 GSTINs per batch.',
      });
    }

    // Sanitise: strip whitespace, uppercase
    const cleaned = gstins
      .map((g) => (typeof g === 'string' ? g.trim().toUpperCase() : ''))
      .filter(Boolean);

    const { results, summary } = await validateGstins(cleaned);
    return res.json({ results, summary });
  } catch (err) {
    next(err);
  }
}

module.exports = { validateGstinBatch };
