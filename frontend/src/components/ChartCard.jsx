import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler
);

const CHART_TYPES = [
  { id: 'bar', icon: '▊', label: 'Bar' },
  { id: 'line', icon: '〜', label: 'Line' },
  { id: 'pie', icon: '◕', label: 'Pie' },
  { id: 'doughnut', icon: '◎', label: 'Donut' },
];

const COMPONENTS = { bar: Bar, line: Line, pie: Pie, doughnut: Doughnut };

function rebuildDatasets(originalDatasets, chartType) {
  return originalDatasets.map((ds, i) => {
    const PALETTE = [
      'rgba(99,102,241,0.8)', 'rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)',
      'rgba(239,68,68,0.8)', 'rgba(59,130,246,0.8)', 'rgba(168,85,247,0.8)',
      'rgba(236,72,153,0.8)', 'rgba(20,184,166,0.8)',
    ];
    const BORDER = PALETTE.map(c => c.replace('0.8', '1'));
    const n = ds.data.length;
    const isPie = chartType === 'pie' || chartType === 'doughnut';
    return {
      ...ds,
      backgroundColor: isPie ? PALETTE.slice(0, n) : PALETTE[i % PALETTE.length],
      borderColor: isPie ? BORDER.slice(0, n) : BORDER[i % BORDER.length],
      fill: chartType === 'line' ? false : undefined,
      tension: chartType === 'line' ? 0.4 : undefined,
    };
  });
}

function aggregateChartData(chartData) {
  const { labels, datasets } = chartData;
  const labelIndex = new Map();
  const newLabels = [];
  const newDatasets = datasets.map(ds => ({ ...ds, data: [] }));

  labels.forEach((label, i) => {
    if (!labelIndex.has(label)) {
      labelIndex.set(label, newLabels.length);
      newLabels.push(label);
      newDatasets.forEach(ds => ds.data.push(0));
    }
    const idx = labelIndex.get(label);
    newDatasets.forEach((ds, di) => {
      ds.data[idx] += Number(datasets[di].data[i]) || 0;
    });
  });

  return { ...chartData, labels: newLabels, datasets: newDatasets };
}

export default function ChartCard({ chart, sql, total, isDark }) {
  const [activeType, setActiveType] = useState(chart.type);
  const Component = COMPONENTS[activeType] || Bar;

  const { title: _stripTitle, label: _stripLabel, ...safeData } = chart.data || {};
  const aggregated = aggregateChartData(safeData);
  const data = {
    ...aggregated,
    datasets: rebuildDatasets(aggregated.datasets, activeType),
  };

  const cardTitle = chart.title || chart.data?.title || chart.data?.label || null;

  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
  const legendColor = isDark ? '#cbd5e1' : '#334155';
  const isPie = activeType === 'pie' || activeType === 'doughnut';

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: legendColor, font: { family: 'Inter', size: 12 } },
      },
      title: { display: false },
    },
    ...(!isPie ? {
      scales: {
        x: { ticks: { color: tickColor, font: { family: 'Inter', size: 11 } }, grid: { color: gridColor } },
        y: { ticks: { color: tickColor, font: { family: 'Inter', size: 11 } }, grid: { color: gridColor }, beginAtZero: true },
      },
    } : {}),
  };

  return (
    <div
      className="animate-fade-in-up rounded-2xl border shadow-2xl backdrop-blur-md"
      style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border)',
        overflow: 'hidden',
        padding: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {cardTitle ? (
          <h3
            style={{
              color: 'var(--text-primary)',
              fontSize: '14px',
              fontWeight: 600,
              lineHeight: 1.4,
              margin: 0,
              flex: '1 1 0',
              minWidth: 0,
            }}
          >
            {cardTitle}
          </h3>
        ) : <div style={{ flex: '1 1 0' }} />}

        {/* Right badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            {total} row{total !== 1 ? 's' : ''}
          </span>
          <span style={{
            fontSize: '12px',
            color: '#34d399',
            fontWeight: 500,
            background: 'rgba(16,185,129,0.1)',
            padding: '2px 8px',
            borderRadius: '9999px',
          }}>
            ✓ Generated
          </span>
        </div>
      </div>

      {/* ── Chart type switcher ── */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px',
        borderRadius: '12px',
        marginBottom: '16px',
        background: 'var(--bg-input)',
        border: '1px solid var(--border)',
      }}>
        {CHART_TYPES.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveType(t.id)}
            title={t.label}
            style={{
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.15s',
              background: activeType === t.id ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'transparent',
              color: activeType === t.id ? '#fff' : 'var(--text-muted)',
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── Chart — centered for pie/donut ── */}
      <div style={{
        height: '300px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isPie ? 'center' : 'stretch',
      }}>
        <div style={{ width: isPie ? '70%' : '100%', height: '100%' }}>
          <Component data={data} options={options} />
        </div>
      </div>

      {/* ── SQL toggle ── */}
      <details className="mt-4 group">
        <summary
          className="text-xs cursor-pointer hover:text-violet-400 transition-colors select-none"
          style={{ color: 'var(--text-faint)' }}
        >
          View generated SQL ▾
        </summary>
        <pre
          className="mt-2 text-xs text-emerald-400 rounded-xl p-3 overflow-x-auto leading-relaxed whitespace-pre-wrap"
          style={{ background: 'var(--sql-bg)',padding: "5px" }}
        >
          {sql}
        </pre>
      </details>
    </div>
  );
}