import axios from 'axios';

/** GET /api/ai/models — returns { success, models: [{id, label}] } */
export async function fetchModels() {
  const res = await axios.get('/api/ai/models');
  return res.data;
}

/** POST /api/ai/chart — returns chart data */
export async function askChart(question, model) {
  const res = await axios.post('/api/ai/chart', { question, model });
  return res.data;
}