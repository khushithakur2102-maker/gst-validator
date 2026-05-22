/**
 * GSTIN validation routes.
 * @module routes/gstin
 */

const { Router } = require('express');
const { validateGstinBatch } = require('../controllers/gstinController');

const router = Router();

/**
 * POST /api/validate-gstin
 * Body: { gstins: string[] }
 */
router.post('/validate-gstin', validateGstinBatch);

module.exports = router;
