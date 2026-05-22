/**
 * HSN validation controller.
 * Handles POST /api/validate-hsn.
 * @module hsnController
 */

const { validateHsnCodes } = require('../services/hsnService');

/**
 * POST /api/validate-hsn
 * Accepts { hsncodes: string[] } and returns validated results with summary.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function validateHsnBatch(req, res, next) {
  try {
    const { hsncodes } = req.body;

    if (!hsncodes || !Array.isArray(hsncodes) || hsncodes.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'Request body must contain a non-empty "hsncodes" array.',
      });
    }

    if (hsncodes.length > 500) {
      return res.status(400).json({
        error: true,
        message: 'Maximum 500 HSN codes per batch.',
      });
    }

    const cleaned = hsncodes
      .map((c) => (typeof c === 'string' ? c.trim() : String(c).trim()))
      .filter(Boolean);

    const { results, summary } = await validateHsnCodes(cleaned);
    return res.json({ results, summary });
  } catch (err) {
    next(err);
  }
}

module.exports = { validateHsnBatch };
