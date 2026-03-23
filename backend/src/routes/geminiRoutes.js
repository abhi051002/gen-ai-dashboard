const express = require('express');
const router = express.Router();
const { listModels, queryWithAI, chartQuery } = require('../controllers/geminiController');

/**
 * GET /api/ai/models
 * Returns 4 curated Ollama model options.
 */
router.get('/models', listModels);

/**
 * POST /api/ai/query
 * Execute a natural language question against the DB via Ollama-generated SQL.
 */
router.post('/query', queryWithAI);

/**
 * POST /api/ai/chart
 * Execute a natural language question and return a Chart.js-ready config.
 */
router.post('/chart', chartQuery);

module.exports = router;
