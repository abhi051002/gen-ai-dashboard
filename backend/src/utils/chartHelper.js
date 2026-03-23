/**
 * chartHelper.js
 * Converts raw SQL result rows into Chart.js-compatible dataset format.
 * Uses Ollama to suggest the best chart type and axis mapping based on the data shape.
 */

const { Ollama } = require('ollama');

const ollama = new Ollama({
  host: 'https://ollama.com',
  headers: {
    Authorization: 'Bearer ' + process.env.OLLAMA_API_KEY,
  },
});

/**
 * Ask Ollama to analyse the column names + sample rows and suggest
 * { chartType, labelKey, valueKeys[] }
 */
async function suggestChartMapping(columns, sampleRows) {
  const prompt = `You are a data-visualization assistant.
Given these column names: ${JSON.stringify(columns)}
And these sample rows (up to 5): ${JSON.stringify(sampleRows.slice(0, 5))}

Respond with ONLY a valid JSON object (no markdown, no explanation) in this exact shape:
{
  "chartType": "bar"|"line"|"pie"|"doughnut",
  "labelKey": "<column to use as the X-axis label or pie slice label>",
  "valueKeys": ["<column(s) to use as numeric datasets>"]
}

Rules:
- Choose chartType based on the data: use "pie"/"doughnut" for small category counts (<=10), "bar" for comparisons, "line" for time-series.
- labelKey must be a non-numeric column.
- valueKeys must be numeric columns.
- If multiple numeric columns exist and they make sense together, include all of them in valueKeys.`;

  const response = await ollama.chat({
    model: 'gpt-oss:20b-cloud',
    messages: [
      { role: 'system', content: 'You are a data visualization expert. Respond with valid JSON only. No markdown, no explanation, no code fences.' },
      { role: 'user',   content: prompt },
    ],
    stream: false,
  });

  const raw = response.message.content
    .trim()
    .replace(/```json|```/gi, '')
    .trim();

  return JSON.parse(raw);
}

/**
 * Default colour palette for Chart.js datasets
 */
const PALETTE = [
  'rgba(99, 102, 241, 0.8)',
  'rgba(16, 185, 129, 0.8)',
  'rgba(245, 158, 11, 0.8)',
  'rgba(239, 68, 68, 0.8)',
  'rgba(59, 130, 246, 0.8)',
  'rgba(168, 85, 247, 0.8)',
  'rgba(236, 72, 153, 0.8)',
  'rgba(20, 184, 166, 0.8)',
];

const BORDER_PALETTE = PALETTE.map(c => c.replace('0.8', '1'));

/**
 * Collapse rows with the same labelKey value by summing all valueKeys.
 */
function aggregateRows(rows, labelKey, valueKeys) {
  const map = new Map();
  for (const row of rows) {
    const label = String(row[labelKey] ?? '');
    if (!map.has(label)) {
      const entry = { [labelKey]: label };
      for (const k of valueKeys) entry[k] = 0;
      map.set(label, entry);
    }
    const entry = map.get(label);
    for (const k of valueKeys) entry[k] += Number(row[k]) || 0;
  }
  return Array.from(map.values());
}

/**
 * Build a Chart.js config object from rows + mapping suggestion.
 */
function buildChartConfig(rows, mapping) {
  const { chartType, labelKey, valueKeys } = mapping;

  const aggregated = aggregateRows(rows, labelKey, valueKeys);
  const labels = aggregated.map(row => String(row[labelKey] ?? ''));

  const datasets = valueKeys.map((key, i) => {
    const color  = PALETTE[i % PALETTE.length];
    const border = BORDER_PALETTE[i % BORDER_PALETTE.length];
    const values = aggregated.map(row => Number(row[key]) || 0);

    const base = {
      label: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      data: values,
      borderWidth: 1,
    };

    if (chartType === 'pie' || chartType === 'doughnut') {
      return {
        ...base,
        backgroundColor: PALETTE.slice(0, values.length),
        borderColor: BORDER_PALETTE.slice(0, values.length),
      };
    }

    return {
      ...base,
      backgroundColor: color,
      borderColor: border,
      fill:    chartType === 'line' ? false : undefined,
      tension: chartType === 'line' ? 0.4   : undefined,
    };
  });

  return {
    type: chartType,
    data: { labels, datasets },
    options: {
      responsive: true,
      plugins: { legend: { position: 'top' } },
      ...(chartType !== 'pie' && chartType !== 'doughnut'
        ? { scales: { y: { beginAtZero: true } } }
        : {}),
    },
  };
}

/**
 * Main export: takes raw rows and returns a complete Chart.js config.
 */
async function toChartConfig(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('No rows to convert to chart format.');
  }

  const columns = Object.keys(rows[0]);
  const mapping = await suggestChartMapping(columns, rows);
  const config  = buildChartConfig(rows, mapping);

  return { mapping, config };
}

module.exports = { toChartConfig };