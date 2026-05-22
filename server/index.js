/**
 * Express application entry point.
 * Sets up middleware (CORS, Helmet, JSON parsing), mounts API routes,
 * and starts the server.
 * @module server/index
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');

const gstinRoutes = require('./routes/gstin');
const hsnRoutes = require('./routes/hsn');

const app = express();

// ─── Security ────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS ────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: config.corsOrigins,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// ─── Body parsing (5 MB limit for large CSV batches) ─────────────────
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// ─── Global rate limiter (100 requests per minute per IP) ────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: true, message: 'Too many requests, please try again later.' },
});
app.use('/api', apiLimiter);

// ─── API Routes ──────────────────────────────────────────────────────
app.use('/api', gstinRoutes);
app.use('/api', hsnRoutes);

// ─── Health check ────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// ─── Global error handler ────────────────────────────────────────────
app.use(errorHandler);

// ─── Start server ────────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`\n🚀 GSTVerify Pro API running on http://localhost:${config.port}`);
  console.log(`   Environment : ${config.nodeEnv}`);
  console.log(`   GSTIN API   : ${config.gstinApiKey ? '✅ configured' : '⚠️  not set'}`);
  console.log(`   FastGST API : ${config.fastGstApiKey ? '✅ configured' : '⚠️  not set'}\n`);
});

module.exports = app;
