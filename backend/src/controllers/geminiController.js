const { Ollama } = require('ollama');
const db = require('../database/db');
const schema = require('../../schema.json');
const { toChartConfig } = require('../utils/chartHelper');

// ── Ollama client ─────────────────────────────────────────────────────────────
const ollama = new Ollama({
  host: 'https://ollama.com',
  headers: {
    Authorization: 'Bearer ' + process.env.OLLAMA_API_KEY,
  },
});

const OLLAMA_MODELS = [
  { id: 'gpt-oss:20b-cloud',       label: '⚡ GPT-OSS 20B' },
  { id: 'gpt-oss:120b-cloud',      label: '🧠 GPT-OSS 120B' },
  { id: 'deepseek-v3.1:671b-cloud', label: '🔥 DeepSeek V3.1' },
  { id: 'qwen3-coder:480b-cloud',  label: '💨 Qwen3 Coder' },
];
const SCHEMA_CONTEXT = JSON.stringify(schema);

const SYSTEM_PROMPT = `You are an expert MySQL query generator.
You have access to a MySQL database with the following schema (minified JSON format where each value describes the column as "type|constraints"):

${SCHEMA_CONTEXT}

Rules:
1. When the user asks a question, respond with ONLY a valid MySQL SELECT query. No explanation, no markdown, no code fences.
2. Always use proper table and column names exactly as defined in the schema.
3. For foreign key joins, use the fk: references in the schema.
4. If the question cannot be answered with the schema, respond with exactly: UNSUPPORTED
5. Never modify schema structure (no CREATE, DROP, ALTER).
6. Always add a LIMIT 100 clause to SELECT queries unless a specific limit is requested.`;

/**
 * POST /api/ai/query
 * Body: { question: string, model?: string }
 */
const queryWithAI = async (req, res) => {
  try {
    const { question, model = 'gpt-oss:20b-cloud' } = req.body;

    if (!question || typeof question !== 'string' || question.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Field "question" is required and must be a non-empty string.',
      });
    }

    // Step 1: Ask Ollama to generate SQL
    const response = await ollama.chat({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user',   content: question.trim() },
      ],
      stream: false,
    });

    const rawSQL = response.message.content.trim();

    // Step 2: Handle unsupported questions
    if (rawSQL === 'UNSUPPORTED') {
      return res.status(422).json({
        success: false,
        message: 'The question cannot be answered using the current database schema.',
        question,
      });
    }

    // Step 3: Safety check
    const forbidden = /^\s*(drop|truncate|delete|update|insert|alter|create|grant|revoke)/i;
    if (forbidden.test(rawSQL)) {
      return res.status(403).json({
        success: false,
        message: 'The generated query contains a restricted operation.',
        generated_sql: rawSQL,
      });
    }

    // Step 4: Execute SQL
    const [rows] = await db.raw(rawSQL);

    return res.status(200).json({
      success: true,
      question,
      generated_sql: rawSQL,
      total: Array.isArray(rows) ? rows.length : null,
      data: rows,
    });
  } catch (error) {
    console.error('[OllamaController] Query Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

/**
 * POST /api/ai/chart
 * Body: { question: string, model?: string }
 */
const chartQuery = async (req, res) => {
  try {
    const { question, model = 'gpt-oss:20b-cloud' } = req.body;

    if (!question || typeof question !== 'string' || question.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Field "question" is required and must be a non-empty string.',
      });
    }

    // Step 1: Generate SQL with Ollama
    const response = await ollama.chat({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user',   content: question.trim() },
      ],
      stream: false,
    });

    // Strip any accidental markdown fences the model may add
    const rawSQL = response.message.content
      .trim()
      .replace(/```sql|```/gi, '')
      .trim();

    if (rawSQL === 'UNSUPPORTED') {
      return res.status(422).json({
        success: false,
        message: 'The question cannot be answered using the current database schema.',
      });
    }

    const forbidden = /^\s*(drop|truncate|delete|update|insert|alter|create|grant|revoke)/i;
    if (forbidden.test(rawSQL)) {
      return res.status(403).json({
        success: false,
        message: 'The generated query contains a restricted operation.',
        generated_sql: rawSQL,
      });
    }

    // Step 2: Execute SQL
    const [rows] = await db.raw(rawSQL);

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(200).json({
        success: true,
        question,
        generated_sql: rawSQL,
        total: 0,
        chart: null,
        message: 'Query returned no rows.',
      });
    }

    // Step 3: Convert to Chart.js format
    const { mapping, config } = await toChartConfig(rows);

    return res.status(200).json({
      success: true,
      question,
      generated_sql: rawSQL,
      total: rows.length,
      mapping,
      chart: config,
    });
  } catch (error) {
    console.error('[OllamaController] Chart Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
      error: error.message,
    });
  }
};

// ── GET /api/ai/models ────────────────────────────────────────────────────────
const listModels = async (req, res) => {
  return res.status(200).json({ success: true, models: OLLAMA_MODELS });
};

module.exports = { queryWithAI, chartQuery, listModels };