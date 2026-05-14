import React, { useState } from 'react';
import { GripVertical, X, Plus, Settings, ShieldAlert, Mic, Volume2, Webhook, History } from 'lucide-react';
import axios from 'axios';
import TranscriberCard from './components/TranscriberCard';
import VoiceCard from './components/VoiceCard';
import WebhookCard from './components/WebhookCard';
import CallHistory from './pages/CallHistory';
import './App.css';

const API_BASE = 'http://localhost:8000';

const TABS = [
  { id: 'assistant', label: 'Assistant Config', icon: <Settings size={16} /> },
  { id: 'transcriber', label: 'Transcriber',    icon: <Mic size={16} /> },
  { id: 'voice',      label: 'Voice',           icon: <Volume2 size={16} /> },
  { id: 'webhooks',   label: 'Webhooks',        icon: <Webhook size={16} /> },
  { id: 'calls',      label: 'Call History',    icon: <History size={16} /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [loading, setLoading]     = useState(false);

  // ── Assistant Config State ───────────────────────────────────────
  const [assistant, setAssistant] = useState({
    name: 'My Assistant',
    provider: 'openai',
    model: 'gpt-4o',
    temperature: 0.5,
    maxTokens: 150,
    emotionalRecognition: true,
    backgroundSound: true,
    firstMessage: 'Hello, thank you for calling Exeter School, How can I help you today?',
    systemPrompt: "You are the AI receptionist for Exeter School. You are helpful, polite and concise. Use the knowledge base to answer questions about the school. If you don't know the answer, offer to connect the caller to the school staff.",
    fallbackModels: [
      { id: 1, name: 'gpt-4-turbo',    icon: 'openai' },
      { id: 2, name: 'gpt-3.5-turbo',  icon: 'openai' },
      { id: 3, name: 'claude-3-haiku', icon: 'anthropic' },
    ],
  });

  // ── Transcriber State ────────────────────────────────────────────
  const [transcriber, setTranscriber] = useState({
    provider: 'deepgram',
    model: 'nova-2',
    language: 'en-US',
    smart_format: true,
  });

  // ── Voice State ──────────────────────────────────────────────────
  const [voice, setVoice] = useState({
    provider: '11labs',
    voice_id: 'rachel',
    model: 'eleven_turbo_v2',
    speed: 1.0,
    pitch: 0,
    accent: 'American (US)',
    stability: 0.5,
    similarity_boost: 0.75,
  });

  // ── Webhook State ────────────────────────────────────────────────
  const [webhook, setWebhook] = useState({
    enabled: false,
    call_started_url: '',
    call_ended_url: '',
    call_updates_url: '',
    retry: '3 retries',
    timeout: '30 Seconds',
    secret: '',
  });

  // ── Assistant Helpers ────────────────────────────────────────────
  const addFallback = () => {
    const newId = Math.max(0, ...assistant.fallbackModels.map(m => m.id)) + 1;
    setAssistant(prev => ({
      ...prev,
      fallbackModels: [...prev.fallbackModels, { id: newId, name: 'gpt-4o-mini', icon: 'openai' }],
    }));
  };

  const removeFallback = (id) => {
    setAssistant(prev => ({
      ...prev,
      fallbackModels: prev.fallbackModels.filter(m => m.id !== id),
    }));
  };

  // ── Submit ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        name: assistant.name,
        model: {
          provider: assistant.provider,
          model: assistant.model,
          temperature: assistant.temperature,
          maxTokens: assistant.maxTokens,
          messages: [{ role: 'system', content: assistant.systemPrompt }],
          fallbackModels: assistant.fallbackModels.map(m => m.name),
        },
        transcriber,
        voice,
        first_message: assistant.firstMessage,
        webhook: webhook.enabled ? webhook : null,
      };
      const response = await axios.post(`${API_BASE}/assistants`, payload);
      alert(`✅ Assistant Created!\nID: ${response.data.id}`);
    } catch (error) {
      console.error(error);
      alert('❌ Failed to create assistant. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      {/* ── Top Navigation ── */}
      <header className="top-nav">
        <div className="nav-brand">
          <div className="brand-dot" />
          <span>Vapi Dashboard</span>
        </div>
        <nav className="tab-bar">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Content ── */}
      <main className="content-area">

        {/* Assistant Config Tab */}
        {activeTab === 'assistant' && (
          <div className="dashboard-container">
            {/* LLM Configuration */}
            <div className="card">
              <h2 className="card-title">LLM configuration</h2>
              <p className="card-description">Configuration the language model used by your Vapi assistant</p>

              <div className="row">
                <div className="form-group">
                  <label>Provider</label>
                  <div className="select-wrapper">
                    <select value={assistant.provider} onChange={e => setAssistant(p => ({ ...p, provider: e.target.value }))}>
                      <option value="openai">✦ OpenAI</option>
                      <option value="anthropic">✦ Anthropic</option>
                      <option value="google">✦ Google</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <div className="select-wrapper">
                    <select value={assistant.model} onChange={e => setAssistant(p => ({ ...p, model: e.target.value }))}>
                      <option value="gpt-4o">gpt-4o</option>
                      <option value="gpt-4-turbo">gpt-4-turbo</option>
                      <option value="claude-3-opus">claude-3-opus</option>
                      <option value="claude-3-sonnet">claude-3-sonnet</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="form-group">
                  <label>Temperatures</label>
                  <div className="slider-container">
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>0.1</span>
                    <input
                      type="range" min="1" max="10" step="1"
                      value={Math.round(assistant.temperature * 10)}
                      onChange={e => setAssistant(p => ({ ...p, temperature: parseFloat(e.target.value) / 10 }))}
                    />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>10</span>
                    <div className="slider-value">{String(Math.round(assistant.temperature * 10)).padStart(2, '0')}</div>
                  </div>
                  <p className="field-hint">Randomness in responses<br />0=deterministic, 1=highly creative</p>
                </div>
                <div className="form-group">
                  <label>Max tokens</label>
                  <input
                    type="number" value={assistant.maxTokens}
                    onChange={e => setAssistant(p => ({ ...p, maxTokens: parseInt(e.target.value) || 0 }))}
                  />
                  <p className="field-hint">Max tokens the model can use per response</p>
                </div>
              </div>
            </div>

            {/* Audio & Response */}
            <div className="card">
              <h2 className="card-title">Audio &amp; Response</h2>
              <p className="card-description">Fine-tune how the assistant handles audio and expressions</p>
              {[
                { key: 'emotionalRecognition', label: 'Emotional recognition', desc: 'Detect and incorporate emotions into responses' },
                { key: 'backgroundSound',      label: 'Background sound',      desc: 'Reduce background noise on the call' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="switch-group">
                  <div className="switch-info">
                    <span className="switch-label">{label}</span>
                    <span className="switch-desc">{desc}</span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={assistant[key]}
                      onChange={e => setAssistant(p => ({ ...p, [key]: e.target.checked }))}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              ))}
            </div>

            {/* Prompt & Messages */}
            <div className="card">
              <h2 className="card-title">Prompt &amp; messages</h2>
              <p className="card-description">Define the message and Instruction used by the assistant</p>
              <div className="form-group">
                <label>First message</label>
                <textarea
                  value={assistant.firstMessage}
                  onChange={e => setAssistant(p => ({ ...p, firstMessage: e.target.value }))}
                  placeholder="Enter the first message..."
                />
              </div>
              <div className="form-group">
                <label>System prompt</label>
                <textarea
                  style={{ minHeight: 120 }}
                  value={assistant.systemPrompt}
                  onChange={e => setAssistant(p => ({ ...p, systemPrompt: e.target.value }))}
                  placeholder="Enter the system instructions..."
                />
              </div>
            </div>

            {/* Fallback Models */}
            <div className="card">
              <h2 className="card-title">Fallback Models</h2>
              <p className="card-description">Define fallback LLM models if the primary model is unavailable</p>
              <div className="fallback-list">
                <label>Fallback model order</label>
                {assistant.fallbackModels.map((model, index) => (
                  <div key={model.id} className="fallback-item">
                    <div className="drag-handle"><GripVertical size={18} /></div>
                    <span style={{ fontSize: 14, color: '#666', width: 20 }}>{index + 1}</span>
                    <div className="model-icon">
                      {model.icon === 'openai' ? <Settings size={16} /> : <ShieldAlert size={16} />}
                    </div>
                    <span className="model-name">{model.name}</span>
                    <button className="remove-btn" onClick={() => removeFallback(model.id)}>
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="add-btn" onClick={addFallback}>
                <Plus size={18} /> Add fallback model
              </button>
            </div>

            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Creating Assistant...' : '🚀 Create Assistant with Vapi'}
            </button>
          </div>
        )}

        {/* Transcriber Tab */}
        {activeTab === 'transcriber' && (
          <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
            <TranscriberCard config={transcriber} onChange={setTranscriber} />
          </div>
        )}

        {/* Voice Tab */}
        {activeTab === 'voice' && (
          <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
            <VoiceCard config={voice} onChange={setVoice} />
          </div>
        )}

        {/* Webhooks Tab */}
        {activeTab === 'webhooks' && (
          <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
            <WebhookCard config={webhook} onChange={setWebhook} />
          </div>
        )}

        {/* Call History Tab */}
        {activeTab === 'calls' && <CallHistory />}
      </main>
    </div>
  );
}
