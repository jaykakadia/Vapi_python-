import React, { useState } from 'react';
import { Eye, EyeOff, RefreshCw, CheckCircle2, Info } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const RETRY_OPTIONS  = ['1 retry', '2 retries', '3 retries', '5 retries', '10 retries'];
const TIMEOUT_OPTIONS = ['10 Seconds', '20 Seconds', '30 Seconds', '60 Seconds'];

const USE_CASES = [
  'Track call activity',
  'Store call logs',
  'Trigger automations',
  'Sync with CRM systems',
];

export default function WebhookCard({ config, onChange }) {
  const [showSecret, setShowSecret] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await axios.post(`${API_BASE}/webhook-secret`);
      onChange({ ...config, secret: res.data.secret });
    } catch {
      alert('Failed to generate secret. Is the backend running?');
    } finally {
      setGenerating(false);
    }
  };

  const isDisabled = !config.enabled;

  return (
    <div className="row" style={{ alignItems: 'flex-start' }}>
      {/* Left: Webhook Config */}
      <div className="card" style={{ flex: 2 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="card-title">Webhook Settings</h2>
            <p className="card-description">Configure webhook URLs to receive real-time call events.</p>
          </div>
          <label className="switch" style={{ marginTop: 4 }}>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => onChange({ ...config, enabled: e.target.checked })}
            />
            <span className="slider round"></span>
          </label>
          <span style={{ fontSize: 14, fontWeight: 500, marginLeft: 8 }}>
            Enable Webhooks
          </span>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />

        {/* Webhook URL Inputs */}
        {[
          { key: 'call_started_url', label: 'Call Started Webhook', hint: 'Triggered when a call is initiated',      placeholder: 'https://yourdomain.com/webhook/call-start'   },
          { key: 'call_ended_url',   label: 'Call Ended Webhook',   hint: 'Triggered when a call ends',              placeholder: 'https://yourdomain.com/webhook/call-end'     },
          { key: 'call_updates_url', label: 'Call Updates Webhook', hint: 'Triggered for status updates during the call', placeholder: 'https://yourdomain.com/webhook/call-updates' },
        ].map(({ key, label, hint, placeholder }) => (
          <div key={key} className="webhook-row">
            <div>
              <p className="switch-label">{label}</p>
              <p className="switch-desc">{hint}</p>
            </div>
            <input
              type="url"
              className={`webhook-input ${isDisabled ? 'disabled' : ''} ${
                config[key] && !/^https?:\/\//.test(config[key]) ? 'error' : ''
              }`}
              placeholder={placeholder}
              value={config[key] || ''}
              disabled={isDisabled}
              onChange={(e) => onChange({ ...config, [key]: e.target.value })}
            />
          </div>
        ))}

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />

        {/* Advanced Settings */}
        <div>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>Advance Settings</h3>

          <div className="row" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>Retry on Failure</label>
              <div className="select-wrapper">
                <select
                  value={config.retry}
                  disabled={isDisabled}
                  onChange={(e) => onChange({ ...config, retry: e.target.value })}
                >
                  {RETRY_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Timeout (seconds)</label>
              <div className="select-wrapper">
                <select
                  value={config.timeout}
                  disabled={isDisabled}
                  onChange={(e) => onChange({ ...config, timeout: e.target.value })}
                >
                  {TIMEOUT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Webhook Secret Key</label>
            <div className="secret-row">
              <input
                type={showSecret ? 'text' : 'password'}
                className="webhook-input"
                placeholder="••••••••••••••••"
                value={config.secret || ''}
                readOnly
                onChange={() => {}}
              />
              <button className="icon-btn" onClick={() => setShowSecret(!showSecret)}>
                {showSecret ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              <button
                className="generate-btn"
                onClick={handleGenerate}
                disabled={generating}
              >
                {generating ? <RefreshCw size={16} className="spinning" /> : null}
                Generate
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: About Webhooks */}
      <div className="card" style={{ flex: 1, minWidth: 240 }}>
        <div>
          <h2 className="card-title">About Webhooks</h2>
          <p className="card-description">
            Webhooks allow your system to receive real-time updates when events occur during a call.
          </p>
        </div>

        <div>
          <p style={{ fontWeight: 600, marginBottom: 12 }}>Use cases:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {USE_CASES.map(uc => (
              <div key={uc} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} color="var(--accent)" />
                <span style={{ fontSize: 14 }}>{uc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
