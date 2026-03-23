import { useState, useRef, useEffect } from 'react';
import { askChart } from '../api';
import ChartCard from './ChartCard';
import LoadingSkeleton from './LoadingSkeleton';

const FAQS = [
  { emoji: '👥', text: 'Show customer gender distribution' },
  { emoji: '📍', text: 'Active customers count by city' },
  { emoji: '🏆', text: 'Top 10 customers by loyalty points' },
  { emoji: '🌍', text: 'Customer count by country' },
  { emoji: '📅', text: 'Customers joined per month in 2026' },
  { emoji: '💎', text: 'Average loyalty points by gender' },
];

const MODELS = [
  { id: 'gpt-oss:20b-cloud', label: 'GPT-OSS 20B' },
  { id: 'gpt-oss:120b-cloud', label: 'GPT-OSS 120B' },
  { id: 'deepseek-v3.1:671b-cloud', label: 'DeepSeek V3.1' },
  { id: 'qwen3-coder:480b-cloud', label: 'Qwen3 Coder' },
];

function parseErrorTitle(raw = '') {
  if (raw.includes('429') || raw.includes('quota') || raw.includes('Too Many Requests'))
    return 'Rate limit reached';
  if (raw.includes('401') || raw.includes('403') || raw.includes('API key'))
    return 'Authentication error';
  if (raw.includes('500') || raw.includes('internal'))
    return 'Server error';
  if (raw.includes('network') || raw.includes('fetch'))
    return 'Network error';
  return 'Something went wrong';
}

function parseErrorHint(raw = '') {
  if (raw.includes('429') || raw.includes('quota') || raw.includes('Too Many Requests'))
    return "You've hit the API rate limit. Please wait a moment and try again.";
  if (raw.includes('401') || raw.includes('403') || raw.includes('API key'))
    return 'Check your API key configuration and try again.';
  if (raw.includes('500') || raw.includes('internal'))
    return 'The server encountered an error. Please try again shortly.';
  if (raw.includes('network') || raw.includes('fetch'))
    return 'Could not reach the server. Check your connection and try again.';
  return 'An unexpected error occurred. Please try again.';
}

export default function ChatPage({ isDark, onToggleTheme, hideHeader }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('gpt-oss:20b-cloud');
  const [modelOpen, setModelOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const modelRef = useRef(null);
  const faqRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    const handler = (e) => {
      if (modelRef.current && !modelRef.current.contains(e.target)) setModelOpen(false);
      if (faqRef.current && !faqRef.current.contains(e.target)) setFaqOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const sendMessage = async (question) => {
    const q = (question ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setFaqOpen(false);
    setMessages(prev => [...prev, { type: 'user', text: q, model, timestamp: new Date() }]);
    setLoading(true);
    try {
      const data = await askChart(q, model);
      if (data.success && data.chart) {
        setMessages(prev => [...prev, {
          type: 'chart',
          chart: data.chart,
          sql: data.generated_sql,
          total: data.total,
        }]);
      } else {
        setMessages(prev => [...prev, { type: 'error', text: data.message || 'No chart generated.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        type: 'error',
        text: err.response?.data?.error || err.message || 'Something went wrong.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const empty = messages.length === 0 && !loading;
  const activeModel = MODELS.find(m => m.id === model) || MODELS[0];

  // Solid bg colors
  const faqBg        = isDark ? '#1e1b4b' : '#f1f5f9';
  const faqHoverBg   = isDark ? '#2a2060' : '#ede9fe';
  const modelBg      = isDark ? '#1e1b4b' : '#f1f5f9';
  const modelHoverBg = isDark ? '#2a2060' : '#ede9fe';
  const modelActiveBg = isDark ? '#2e1f5e' : '#ede9fe';

  return (
    <div style={{
      width: '100%', maxWidth: 820, margin: '0 auto',
      height: hideHeader ? '100%' : '100vh',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* ── Optional header ── */}
      {!hideHeader && (
        <header style={{ flexShrink: 0, padding: '28px 24px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 12,
            background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(124,58,237,0.35)', flexShrink: 0,
          }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>DataChart AI</h1>
            <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 2 }}>Ask anything · Get instant charts</p>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Connected</span>
          </div>
          <button onClick={onToggleTheme} style={{
            marginLeft: 12, width: 36, height: 36, borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer',
          }}>
            {isDark ? '☀️' : '🌙'}
          </button>
        </header>
      )}

      {/* ── Message list ── */}
      <main style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        padding: '0 32px 8px',
        display: 'flex', flexDirection: 'column',
      }}>

        {/* Empty state */}
        {empty && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            textAlign: 'center', paddingTop: 32, paddingBottom: 24,
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: 'var(--pill-bg)', border: '1px solid var(--pill-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20,
            }}>
              <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="rgba(139,92,246,0.9)" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
              Ask your data a question
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Type below or hit <strong style={{ color: 'var(--text-primary)' }}>?</strong> for suggestions
            </p>
          </div>
        )}

        {/* Messages */}
        {!empty && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 20, paddingBottom: 8 }}>
            {messages.map((msg, i) => (
              <div key={i}>

                {/* User bubble */}
                {msg.type === 'user' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 4 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>
                        via {MODELS.find(m => m.id === msg.model)?.label || msg.model}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)', opacity: 0.5 }}>·</span>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>
                        {msg.timestamp
                          ? new Intl.DateTimeFormat('en', {
                            month: 'short', day: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          }).format(msg.timestamp)
                          : ''}
                      </span>
                    </div>
                    <div style={{
                      background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                      color: '#fff', fontSize: 14,
                      padding: '10px 16px',
                      borderRadius: '18px 18px 4px 18px',
                      maxWidth: '75%',
                      boxShadow: '0 4px 15px rgba(124,58,237,0.3)',
                      lineHeight: 1.5, wordBreak: 'break-word',
                    }}>
                      {msg.text}
                    </div>
                  </div>
                )}

                {/* Chart */}
                {msg.type === 'chart' && (
                  <ChartCard chart={msg.chart} sql={msg.sql} total={msg.total} isDark={isDark} />
                )}

                {/* Error */}
                {msg.type === 'error' && (
                  <div style={{
                    borderRadius: 16,
                    border: '1px solid rgba(239,68,68,0.2)',
                    background: 'rgba(239,68,68,0.08)',
                    padding: '14px 16px',
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                      background: 'rgba(239,68,68,0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 15,
                    }}>
                      ⚠️
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#f87171', marginBottom: 4 }}>
                        {parseErrorTitle(msg.text)}
                      </p>
                      <p style={{ fontSize: 12, color: 'rgba(248,113,113,0.7)', lineHeight: 1.5 }}>
                        {parseErrorHint(msg.text)}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            ))}
            {loading && <LoadingSkeleton />}
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* ── Input bar ── */}
      <footer style={{ flexShrink: 0, padding: '8px 32px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

          {/* Textarea */}
          <div
            style={{
              flex: 1, display: 'flex', alignItems: 'center',
              borderRadius: 14, padding: '0 14px', minHeight: 44,
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              transition: 'border-color 0.2s',
            }}
            onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
            onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your data…"
              style={{
                width: '100%', resize: 'none',
                background: 'transparent', border: 'none', outline: 'none',
                fontSize: 14, lineHeight: 1.5, color: 'var(--text-primary)',
                fontFamily: 'inherit', maxHeight: 120, fieldSizing: 'content',
                padding: '10px 0',
              }}
            />
          </div>

          {/* ── FAQ '?' button + popup ── */}
          <div ref={faqRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button
              onClick={() => { setFaqOpen(o => !o); setModelOpen(false); }}
              title="Suggestions"
              style={{
                width: 44, height: 44, borderRadius: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: faqOpen ? (isDark ? '#2e1f5e' : '#ede9fe') : (isDark ? '#1e1b4b' : '#f1f5f9'),
                border: `1px solid ${faqOpen ? 'rgba(139,92,246,0.5)' : 'var(--border)'}`,
                cursor: 'pointer', transition: 'all 0.15s',
                fontSize: 16, fontWeight: 700,
                color: faqOpen ? '#a78bfa' : 'var(--text-muted)',
              }}
            >
              ?
            </button>

            {faqOpen && (
              <div style={{
                position: 'absolute',
                bottom: 'calc(100% + 10px)',
                right: 0,
                width: 300,
                background: isDark ? '#1e1b4b' : '#f1f5f9',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 10,
                zIndex: 50,
                boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
              }}>
                <p style={{
                  fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
                  letterSpacing: '0.08em', color: 'var(--text-faint)',
                  padding: '4px 8px 8px', margin: 0,
                }}>
                  Suggestions
                </p>
                {FAQS.map(faq => (
                  <button
                    key={faq.text}
                    onClick={() => sendMessage(faq.text)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '9px 10px', borderRadius: 10,
                      background: faqBg,
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)', fontSize: 13,
                      cursor: 'pointer', textAlign: 'left',
                      transition: 'all 0.12s',
                      marginBottom: 4,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'rgba(139,92,246,0.5)';
                      e.currentTarget.style.background = faqHoverBg;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.background = faqBg;
                    }}
                  >
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{faq.emoji}</span>
                    <span>{faq.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Model dropdown ── */}
          <div ref={modelRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button
              onClick={() => { setModelOpen(o => !o); setFaqOpen(false); }}
              title="Select model"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '0 12px', height: 44, borderRadius: 14,
                background: modelOpen ? (isDark ? '#2e1f5e' : '#ede9fe') : (isDark ? '#1e1b4b' : '#f1f5f9'),
                border: `1px solid ${modelOpen ? 'rgba(139,92,246,0.5)' : 'var(--border)'}`,
                color: 'var(--text-primary)', fontSize: 12, fontWeight: 600,
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
              }}
            >
              <span style={{
                width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              }} />
              {activeModel.label}
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                style={{ color: 'var(--text-faint)', transform: modelOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {modelOpen && (
              <div style={{
                position: 'absolute',
                bottom: 'calc(100% + 8px)',
                right: 0,
                background: isDark ? '#1e1b4b' : '#f1f5f9',
                border: '1px solid var(--border)',
                borderRadius: 14, padding: 6,
                zIndex: 50, minWidth: 160,
                boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
              }}>
                {MODELS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => { setModel(m.id); setModelOpen(false); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 12px', borderRadius: 10,
                      background: model === m.id ? modelActiveBg : modelBg,
                      border: 'none',
                      color: model === m.id ? '#a78bfa' : 'var(--text-primary)',
                      fontSize: 13, fontWeight: model === m.id ? 600 : 400,
                      cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => { if (model !== m.id) e.currentTarget.style.background = modelHoverBg; }}
                    onMouseLeave={e => { if (model !== m.id) e.currentTarget.style.background = modelBg; }}
                  >
                    {model === m.id
                      ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      : <span style={{ width: 12 }} />
                    }
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Send button */}
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              flexShrink: 0, width: 44, height: 44, borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              border: 'none',
              cursor: !input.trim() || loading ? 'not-allowed' : 'pointer',
              opacity: !input.trim() || loading ? 0.4 : 1,
              boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
              transition: 'opacity 0.2s',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-faint)', marginTop: 8 }}>
          Powered by Ollama · Enter to send · Shift+Enter for new line
        </p>
      </footer>
    </div>
  );
}