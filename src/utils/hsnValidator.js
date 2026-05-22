/**
 * Client-side HSN / SAC format validator.
 * @module hsnValidator
 */

/**
 * Validates an HSN or SAC code format.
 * - HSN codes: 2, 4, 6, or 8 digits (numeric only)
 * - SAC codes: starts with 99, exactly 6 digits
 * @param {string} rawCode
 * @returns {{ code: string, formatValid: boolean, type: 'HSN'|'SAC'|'INVALID' }}
 */
export function validateHsn(rawCode) {
  const code = (rawCode || '').trim();

  if (!/^\d+$/.test(code)) {
    return { code, formatValid: false, type: 'INVALID' };
  }

  const validLengths = [2, 4, 6, 8];
  if (!validLengths.includes(code.length)) {
    return { code, formatValid: false, type: 'INVALID' };
  }

  if (code.startsWith('99') && code.length === 6) {
    return { code, formatValid: true, type: 'SAC' };
  }

  return { code, formatValid: true, type: 'HSN' };
}

/**
 * Batch-validates an array of HSN/SAC code strings.
 * @param {string[]} codes
 * @returns {Array<ReturnType<typeof validateHsn>>}
 */
export function validateHsnBatch(codes) {
  return codes.map(validateHsn);
}

/**
 * Parses raw text input (comma or newline separated) into an array of code strings.
 * @param {string} text
 * @returns {string[]}
 */
export function parseHsnInput(text) {
  return (text || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
