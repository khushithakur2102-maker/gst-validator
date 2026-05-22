/**
 * Global Express error-handling middleware.
 * Catches all unhandled errors, logs them, and returns a structured JSON response.
 * Individual record failures are handled in controllers — this is the safety net.
 * @param {Error} err
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
function errorHandler(err, _req, res, _next) {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] Unhandled Error:`, err.message || err);

  if (err.stack && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: true,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
    timestamp,
  });
}

module.exports = errorHandler;
