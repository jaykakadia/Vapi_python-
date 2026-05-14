import React, { useState } from 'react';
import { Search, Play, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';

const VOICE_PROVIDERS = [
  { value: '11labs',  label: 'ElevenLabs', icon: '||' },
  { value: 'playht',  label: 'PlayHT',     icon: '▶' },
  { value: 'deepgram', label: 'Deepgram',  icon: '🎙️' },
  { value: 'openai',  label: 'OpenAI',     icon: '✦' },
];

const MODELS_BY_PROVIDER = {
  '11labs':  ['eleven_turbo_v2', 'eleven_multilingual_v2', 'eleven_monolingual_v1'],
  playht:    ['PlayDialog', 'Play3.0-mini'],
  deepgram:  ['aura-2', 'aura'],
  openai:    ['tts-1', 'tts-1-hd'],
};

const VOICE_LIBRARY = [
  { id: 'rachel',    name: 'Rachel',    gender: 'Female', style: 'Professional', provider: '11labs', initials: 'R', color: '#e67e3a' },
  { id: 'adam',      name: 'Adam',      gender: 'Male',   style: 'Narrative',    provider: '11labs', initials: 'A', color: '#3a7ee6' },
  { id: 'bella',     name: 'Bella',     gender: 'Female', style: 'Soft',         provider: '11labs', initials: 'B', color: '#9b59b6' },
  { id: 'charlie',   name: 'Charlie',   gender: 'Male',   style: 'Casual',       provider: '11labs', initials: 'C', color: '#27ae60' },
  { id: 'domi',      name: 'Domi',      gender: 'Female', style: 'Strong',       provider: '11labs', initials: 'D', color: '#e74c3c' },
  { id: 'elli',      name: 'Elli',      gender: 'Female', style: 'Emotional',    provider: '11labs', initials: 'E', color: '#f39c12' },
];

const ACCENTS = [
  'American (US)', 'British (UK)', 'Australian', 'Indian', 'Irish', 'Scottish', 'South African',
];

export default function VoiceCard({ config, onChange }) {
  const [search, setSearch] = useState('');
  const [playing, setPlaying] = useState(false);

  const models = MODELS_BY_PROVIDER[config.provider] || [];

  const filteredVoices = VOICE_LIBRARY.filter(
    v => v.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedVoice = VOICE_LIBRARY.find(v => v.id === config.voice_id) || VOICE_LIBRARY[0];

  const handleProviderChange = (e) => {
    const p = e.target.value;
    onChange({ ...config, provider: p, model: (MODELS_BY_PROVIDER[p] || [])[0] || '' });
  };

  const handlePlay = () => {
    setPlaying(true);
    setTimeout(() => setPlaying(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Voice Settings + Preview row */}
      <div className="row" style={{ alignItems: 'flex-start' }}>
        {/* Left: Voice Settings */}
        <div className="card" style={{ flex: 2 }}>
          <div>
            <h2 className="card-title">Voice Settings</h2>
            <p className="card-description">Configure how your AI receptions sounds during calls</p>
          </div>

          <div className="row">
            <div className="form-group">
              <label>Voice Provider</label>
              <p className="field-hint">Select text-to-speech provider</p>
              <div className="select-wrapper">
                <select value={config.provider} onChange={handleProviderChange}>
                  {VOICE_PROVIDERS.map(p => (
                    <option key={p.value} value={p.value}>{p.icon} {p.label}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="select-icon" />
              </div>
            </div>
            <div className="form-group">
              <label>Model</label>
              <p className="field-hint">Choose the voice model variant</p>
              <div className="select-wrapper">
                <select value={config.model} onChange={(e) => onChange({ ...config, model: e.target.value })}>
                  {models.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <ChevronDown size={16} className="select-icon" />
              </div>
            </div>
          </div>

          {/* Voice Search */}
          <div className="form-group">
            <label>Voice</label>
            <p className="field-hint">Select a voice from the library or enter Voice ID manually</p>
            <div className="search-wrapper">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search Voice..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="voice-list">
              {filteredVoices.length === 0 && (
                <p style={{ padding: 12, color: 'var(--text-secondary)', fontSize: 14 }}>No voices found.</p>
              )}
              {filteredVoices.map(voice => (
                <div
                  key={voice.id}
                  className={`voice-item ${config.voice_id === voice.id ? 'selected' : ''}`}
                  onClick={() => onChange({ ...config, voice_id: voice.id })}
                >
                  <div className="voice-avatar" style={{ background: voice.color }}>
                    {voice.initials}
                  </div>
                  <span className="voice-name">{voice.name}</span>
                  <span className="voice-tag gender">{voice.gender}</span>
                  <span className="voice-tag style">{voice.style}</span>
                  <div style={{ flex: 1 }} />
                  <button className="icon-btn" onClick={(e) => { e.stopPropagation(); handlePlay(); }}>
                    <Play size={16} />
                  </button>
                  {config.voice_id === voice.id && <ChevronUp size={16} color="var(--text-secondary)" />}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="card" style={{ flex: 1, minWidth: 240 }}>
          <div>
            <h2 className="card-title">Preview voice</h2>
            <p className="card-description">Listen to how your selected voice sounds</p>
          </div>

          <div className="preview-voice-box">
            <div className="voice-avatar large" style={{ background: selectedVoice.color }}>
              {selectedVoice.initials}
            </div>
            <div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <strong>{selectedVoice.name}</strong>
                <span className="voice-tag gender">{selectedVoice.gender}</span>
                <span className="voice-tag style">{selectedVoice.style}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                ElevenLabs • {config.model || 'Turbo v2'}
              </p>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="audio-preview">
            <button className={`play-circle ${playing ? 'playing' : ''}`} onClick={handlePlay}>
              <Play size={14} fill="white" />
            </button>
            <div className="audio-bar">
              <div className="audio-fill" style={{ width: playing ? '60%' : '0%' }} />
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>0:10</span>
          </div>

          <button className="play-sample-btn" onClick={handlePlay}>
            <Volume2 size={16} />
            {playing ? 'Playing...' : 'Play Full Sample'}
          </button>
        </div>
      </div>

      {/* Voice Tuning */}
      <div className="card">
        <div>
          <h2 className="card-title">Voice Tuning</h2>
          <p className="card-description">Fine-tune how the voice sounds to match your preference</p>
        </div>

        <div className="row">
          {/* Speaking Speed */}
          <div className="tuning-box">
            <label>Speaking speed</label>
            <p className="field-hint">Control how fast the voice speakers</p>
            <div className="range-row">
              <span className="range-label">Slow</span>
              <input
                type="range"
                min="0.5" max="2" step="0.05"
                value={config.speed ?? 1.0}
                onChange={(e) => onChange({ ...config, speed: parseFloat(e.target.value) })}
              />
              <div className="slider-value">{(config.speed ?? 1.0).toFixed(2)}x</div>
              <span className="range-label">Fast</span>
            </div>
          </div>

          {/* Pitch */}
          <div className="tuning-box">
            <label>Pitch / tone</label>
            <p className="field-hint">Adjust the pitch of the voice</p>
            <div className="range-row">
              <span className="range-label">Low</span>
              <input
                type="range"
                min="-20" max="20" step="1"
                value={config.pitch ?? 0}
                onChange={(e) => onChange({ ...config, pitch: parseInt(e.target.value) })}
              />
              <div className="slider-value">{config.pitch ?? 0}</div>
              <span className="range-label">High</span>
            </div>
          </div>

          {/* Accent */}
          <div className="tuning-box">
            <label>Accent</label>
            <p className="field-hint">Select the accent of the voice</p>
            <div className="select-wrapper">
              <span style={{ fontSize: 14, marginRight: 8 }}>🌐</span>
              <select
                value={config.accent ?? 'American (US)'}
                onChange={(e) => onChange({ ...config, accent: e.target.value })}
              >
                {ACCENTS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              <ChevronDown size={16} className="select-icon" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
