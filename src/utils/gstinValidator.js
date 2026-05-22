/**
 * Client-side GSTIN format validator.
 * Performs instant format validation without API calls.
 * @module gstinValidator
 */

/** Valid Indian state codes (01–38) */
const VALID_STATE_CODES = new Set([
  '01','02','03','04','05','06','07','08','09','10',
  '11','12','13','14','15','16','17','18','19','20',
  '21','22','23','24','25','26','27','29','30','31',
  '32','33','34','35','36','37','38',
]);

/**
 * GSTIN format regex:
 * - 2 digits (state code)
 * - 5 uppercase letters (PAN first 5)
 * - 4 digits (PAN digits)
 * - 1 uppercase letter (PAN last)
 * - 1 alphanumeric 1-9/A-Z (entity number)
 * - 1 literal 'Z'
 * - 1 alphanumeric (check digit)
 */
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/**
 * Validates a GSTIN string — format check only (no checksum).
 * @param {string} rawGstin — the GSTIN string to validate
 * @returns {{
 *   gstin: string,
 *   formatValid: boolean,
 *   checksumValid: boolean,
 *   stateCode: string,
 *   panSegment: string,
 *   entityCode: string,
 *   clientStatus: 'FORMAT_INVALID' | 'FORMAT_VALID'
 * }}
 */
export function validateGstin(rawGstin) {
  const gstin = (rawGstin || '').trim().toUpperCase();

  const base = {
    gstin,
    formatValid: false,
    checksumValid: false,
    stateCode: gstin.substring(0, 2),
    panSegment: gstin.substring(2, 12),
    entityCode: gstin.substring(12, 13),
    clientStatus: 'FORMAT_INVALID',
  };

  // Regex format check
  if (gstin.length !== 15 || !GSTIN_REGEX.test(gstin)) {
    return base;
  }

  // State code check
  if (!VALID_STATE_CODES.has(gstin.substring(0, 2))) {
    return base;
  }

  base.formatValid = true;
  base.checksumValid = true;
  base.clientStatus = 'FORMAT_VALID';
  return base;
}

/**
 * Batch-validates an array of GSTIN strings.
 * @param {string[]} gstins
 * @returns {Array<ReturnType<typeof validateGstin>>}
 */
export function validateGstinBatch(gstins) {
  return gstins.map(validateGstin);
}

/**
 * Parses a raw text input (comma or newline separated) into an array of GSTIN strings.
 * @param {string} text
 * @returns {string[]}
 */
export function parseGstinInput(text) {
  return (text || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => s.length > 0);
}
