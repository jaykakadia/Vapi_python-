import React, { useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';

const PROVIDERS = [
  { value: 'deepgram', label: 'Deepgram', icon: '🎙️' },
  { value: 'assembly', label: 'AssemblyAI', icon: '🔊' },
  { value: 'gladia',   label: 'Gladia',    icon: '✨' },
];

const MODELS_BY_PROVIDER = {
  deepgram: ['nova-2', 'nova', 'enhanced', 'base'],
  assembly: ['best', 'nano'],
  gladia:   ['solaria', 'fast'],
};

const LOCALES = [
  { value: 'en-US', label: 'en-US (English – United States)' },
  { value: 'en-GB', label: 'en-GB (English – United Kingdom)' },
  { value: 'en-AU', label: 'en-AU (English – Australia)' },
  { value: 'fr-FR', label: 'fr-FR (French – France)' },
  { value: 'de-DE', label: 'de-DE (German – Germany)' },
  { value: 'es-ES', label: 'es-ES (Spanish – Spain)' },
  { value: 'es-MX', label: 'es-MX (Spanish – Mexico)' },
  { value: 'pt-BR', label: 'pt-BR (Portuguese – Brazil)' },
  { value: 'it-IT', label: 'it-IT (Italian – Italy)' },
  { value: 'ja-JP', label: 'ja-JP (Japanese – Japan)' },
  { value: 'ko-KR', label: 'ko-KR (Korean – Korea)' },
  { value: 'zh-CN', label: 'zh-CN (Chinese – Simplified)' },
  { value: 'hi-IN', label: 'hi-IN (Hindi – India)' },
  { value: 'ar-SA', label: 'ar-SA (Arabic – Saudi Arabia)' },
];

export default function TranscriberCard({ config, onChange }) {
  const models = MODELS_BY_PROVIDER[config.provider] || [];

  const handleProvider = (e) => {
    const newProvider = e.target.value;
    const firstModel = (MODELS_BY_PROVIDER[newProvider] || [])[0] || '';
    onChange({ ...config, provider: newProvider, model: firstModel });
  };

  return (
    <div className="card">
      <div>
        <h2 className="card-title">Transcriber settings</h2>
        <p className="card-description">Configure the speech-to-text engine that converts caller speech into text</p>
      </div>

      {/* Provider + Model row */}
      <div className="row">
        <div className="form-group">
          <label>Provider</label>
          <p className="field-hint">Select the speech-to-text transcription provider</p>
          <div className="select-wrapper">
            <select value={config.provider} onChange={handleProvider}>
              {PROVIDERS.map(p => (
                <option key={p.value} value={p.value}>{p.icon} {p.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>

        <div className="form-group">
          <label>Model</label>
          <p className="field-hint">Transcription model selection</p>
          <div className="select-wrapper">
            <select
              value={config.model}
              onChange={(e) => onChange({ ...config, model: e.target.value })}
            >
              <option value="">Auto (recommended)</option>
              {models.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>
      </div>

      {/* Language + Smart Format row */}
      <div className="row">
        <div className="form-group">
          <label>Language &amp; Locale</label>
          <p className="field-hint">Language and locale for transcription</p>
          <div className="select-wrapper">
            <Globe size={16} className="select-prefix-icon" />
            <select
              className="with-icon"
              value={config.language}
              onChange={(e) => onChange({ ...config, language: e.target.value })}
            >
              {LOCALES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="select-icon" />
          </div>
        </div>

        <div className="form-group" style={{ justifyContent: 'flex-end' }}>
          <div className="switch-group" style={{ height: '100%', alignItems: 'center' }}>
            <div className="switch-info">
              <span className="switch-label">Smart Format</span>
              <span className="switch-desc">Automatically format transcripts (Punctuation, Numbers, dates, abbreviations, etc)</span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={config.smart_format}
                onChange={(e) => onChange({ ...config, smart_format: e.target.checked })}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
