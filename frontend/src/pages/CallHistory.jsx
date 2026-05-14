import React, { useState, useEffect } from 'react';
import { Search, Calendar, ChevronDown, Download, Trash2, Eye, Play, X } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const OUTCOME_COLORS = {
  'Bot Handled': '#27ae60',
  'Transferred':  '#f39c12',
  'Voicemail':    '#9b59b6',
  'Missed':       '#e74c3c',
  'Lead':         '#3498db',
};

const TAG_COLORS = {
  'Bot Handled':    { bg: '#e8f8f0', color: '#27ae60' },
  'Lead Captured':  { bg: '#e8f0ff', color: '#3498db' },
  'Transferred':    { bg: '#fff8e8', color: '#f39c12' },
  'Voicemail':      { bg: '#f3e8ff', color: '#9b59b6' },
  'Missed':         { bg: '#ffe8e8', color: '#e74c3c' },
  'Lead':           { bg: '#e8f0ff', color: '#3498db' },
};

function Tag({ label }) {
  const style = TAG_COLORS[label] || { bg: '#eee', color: '#555' };
  return (
    <span style={{
      background: style.bg, color: style.color,
      padding: '2px 8px', borderRadius: 20, fontSize: 12, fontWeight: 500,
    }}>
      {label}
    </span>
  );
}

function Avatar({ name, color }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      background: color || '#e67e3a', color: 'white',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: 14, flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

const AVATAR_COLORS = ['#e67e3a','#3a7ee6','#9b59b6','#27ae60','#e74c3c','#f39c12','#1abc9c','#e67e22'];

export default function CallHistory() {
  const [calls, setCalls]             = useState([]);
  const [selected, setSelected]       = useState(null);
  const [detail, setDetail]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [outcome, setOutcome]         = useState('All Outcomes');
  const [transcriptSearch, setTranscriptSearch] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [page, setPage]               = useState(1);
  const totalPages = 10;

  useEffect(() => {
    fetchCalls();
  }, [page, outcome]);

  useEffect(() => {
    if (selected) fetchDetail(selected.id);
  }, [selected]);

  const fetchCalls = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/calls`, {
        params: { page, outcome: outcome !== 'All Outcomes' ? outcome : undefined },
      });
      setCalls(res.data.calls || []);
      if (res.data.calls?.length > 0 && !selected) {
        setSelected(res.data.calls[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (id) => {
    try {
      const res = await axios.get(`${API_BASE}/calls/${id}`);
      setDetail(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_BASE}/calls/${selected.id}`);
      setCalls(prev => prev.filter(c => c.id !== selected.id));
      setSelected(null);
      setDetail(null);
      setShowDeleteConfirm(false);
    } catch (e) {
      alert('Failed to delete record.');
    }
  };

  const filteredCalls = calls.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.number.includes(search)
  );

  const filteredTranscript = detail?.transcript?.filter(t =>
    !transcriptSearch || t.content.toLowerCase().includes(transcriptSearch.toLowerCase())
  ) || [];

  return (
    <div className="call-history-wrapper">
      {/* ── Left Panel ── */}
      <div className="call-list-panel">
        <h2 className="card-title" style={{ padding: '0 16px', marginBottom: 12 }}>Call History</h2>

        {/* Search */}
        <div style={{ padding: '0 16px 12px' }}>
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, Number or Transcript..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '0 16px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="filter-chip">
            <Calendar size={14} />
            <span>Date Range</span>
            <ChevronDown size={12} />
          </div>
          <div className="filter-chip">
            <span>Outcomes</span>
            <ChevronDown size={12} />
          </div>
          <div className="filter-chip">
            <span>Bot</span>
            <ChevronDown size={12} />
          </div>
          <div className="filter-chip">
            <span>Lead</span>
            <ChevronDown size={12} />
          </div>
        </div>

        {/* Call list */}
        <div className="call-list">
          {loading && <p style={{ padding: 16, color: 'var(--text-secondary)' }}>Loading...</p>}
          {!loading && filteredCalls.length === 0 && (
            <p style={{ padding: 16, color: 'var(--text-secondary)' }}>No calls found.</p>
          )}
          {filteredCalls.map((call, idx) => (
            <div
              key={call.id}
              className={`call-item ${selected?.id === call.id ? 'active' : ''}`}
              onClick={() => setSelected(call)}
            >
              <Avatar name={call.name} color={AVATAR_COLORS[idx % AVATAR_COLORS.length]} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{call.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{call.number}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{call.date} {call.duration}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <Tag label={call.outcome} />
                {call.tags?.map(t => <Tag key={t} label={t} />)}
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="pagination">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
          {[1, 2, 3, 4, '...', totalPages].map((p, i) => (
            <button
              key={i}
              className={page === p ? 'active' : ''}
              onClick={() => typeof p === 'number' && setPage(p)}
            >{p}</button>
          ))}
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
        </div>
      </div>

      {/* ── Right Panel ── */}
      {detail ? (
        <div className="call-detail-panel">
          {/* Header */}
          <div className="detail-header">
            <Avatar name={detail.name} color="#e67e3a" />
            <div>
              <h3 style={{ margin: 0, fontSize: 20, color: 'white' }}>{detail.name}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{detail.number}</p>
            </div>
            <div style={{ flex: 1 }} />
            {detail.tags?.map(t => (
              <span key={t} className="header-tag">{t}</span>
            ))}
          </div>

          {/* Metadata grid */}
          <div className="meta-grid">
            {[
              { icon: '📅', label: 'Date Range', value: detail.date },
              { icon: '⏱️', label: 'Duration', value: detail.duration },
              { icon: '🏷️', label: 'Outcome', value: detail.outcome },
              { icon: '🤖', label: 'Assistant', value: detail.assistant },
              { icon: '📞', label: 'Assigned Number', value: detail.assigned_number },
            ].map(({ icon, label, value }) => (
              <div key={label} className="meta-item">
                <span style={{ fontSize: 18 }}>{icon}</span>
                <div>
                  <div className="meta-label">{label}</div>
                  <div className="meta-value">{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* UTM / Source Data */}
          {detail.utm && (
            <div className="detail-section">
              <h4 className="section-heading">UTM / Source Data</h4>
              <div className="utm-grid">
                {Object.entries(detail.utm).map(([k, v]) => (
                  <div key={k} className="utm-item">
                    <div className="meta-label" style={{ textTransform: 'capitalize' }}>{k}</div>
                    <div className="meta-value">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audio Playback */}
          <div className="detail-section">
            <h4 className="section-heading">Audio Playback</h4>
            {detail.recording_url ? (
              <audio controls src={detail.recording_url} style={{ width: '100%' }} />
            ) : (
              <div className="audio-placeholder">
                <button className="play-circle" onClick={() => {}}>
                  <Play size={16} fill="white" />
                </button>
                <div className="audio-waveform">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <div key={i} className="wave-bar" style={{ height: `${10 + Math.random() * 20}px` }} />
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  <span>00:00</span><span>03:20</span>
                </div>
              </div>
            )}
          </div>

          {/* Lead / Support Request */}
          {detail.lead && (
            <div className="detail-section">
              <h4 className="section-heading">Lead / Support Request</h4>
              <div className="utm-grid">
                {[
                  { label: 'Name',     value: detail.lead.name },
                  { label: 'Phone',    value: detail.lead.phone },
                  { label: 'Interest', value: detail.lead.interest },
                  { label: 'Notes',    value: detail.lead.notes },
                ].map(({ label, value }) => (
                  <div key={label} className="utm-item">
                    <div className="meta-label">{label}</div>
                    <div className="meta-value">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transcript */}
          <div className="detail-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h4 className="section-heading" style={{ margin: 0 }}>Transcript</h4>
              <div className="search-wrapper" style={{ width: 240 }}>
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search in Transcript..."
                  value={transcriptSearch}
                  onChange={e => setTranscriptSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="transcript-list">
              {filteredTranscript.length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No transcript available.</p>
              )}
              {filteredTranscript.map((msg, i) => (
                <div
                  key={i}
                  className={`transcript-msg ${msg.role === 'user' ? 'user' : 'bot'}`}
                >
                  {msg.role === 'bot' && (
                    <div className="bot-avatar">🤖</div>
                  )}
                  <div className={`bubble ${msg.role}`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="user-avatar">JD</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: 20, borderTop: '1px solid var(--border)' }}>
            <button
              className="danger-btn"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 size={16} /> Delete Record
            </button>
            <button className="outline-btn">
              <Eye size={16} /> View in CRM
            </button>
          </div>
        </div>
      ) : (
        <div className="call-detail-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <p>Select a call to view details</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Delete Record?</h3>
            <p>This action cannot be undone. Are you sure you want to delete this call record?</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="outline-btn" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              <button className="danger-btn" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
