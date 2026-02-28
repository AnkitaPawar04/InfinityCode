import { useState, useEffect, useCallback } from 'react'
import AdminNavbar from '../../components/AdminNavbar'
import { useTheme } from '../../context/ThemeContext'
import '../admin/AdminDashboard.css'

const API = (path, opts = {}) => {
  const token = localStorage.getItem('token')
  return fetch('/api/admin' + path, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...opts
  }).then(r => r.json())
}

function ContestModal({ initial, onClose, onSave }) {
  const blank = { title: '', description: '', startTime: '', endTime: '', maxParticipants: 100 }
  const [form,   setForm]   = useState(initial ? {
    ...initial,
    startTime: initial.startTime ? initial.startTime.slice(0, 16) : '',
    endTime:   initial.endTime   ? initial.endTime.slice(0, 16)   : '',
  } : blank)
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.title.trim()) return setError('Title is required')
    if (!form.startTime || !form.endTime) return setError('Start and end time required')
    if (new Date(form.startTime) >= new Date(form.endTime)) return setError('End time must be after start time')
    setSaving(true); setError('')
    try {
      const url    = initial ? `/contests/${initial.id}` : '/contests'
      const method = initial ? 'PUT' : 'POST'
      const res    = await API(url, { method, body: JSON.stringify(form) })
      if (res.success) { onSave(res.data); onClose() }
      else setError(res.message)
    } catch { setError('Failed to save') }
    setSaving(false)
  }

  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal ad-modal--sm" onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <h2>🏆 {initial ? 'Edit' : 'Create'} Contest</h2>
          <button className="ad-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ad-modal-body">
          {error && <div className="ad-error">{error}</div>}
          <div className="ad-form-group">
            <label>Title *</label>
            <input value={form.title} onChange={e => setField('title', e.target.value)} placeholder="Contest title" />
          </div>
          <div className="ad-form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Contest description…" />
          </div>
          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Start Time *</label>
              <input type="datetime-local" value={form.startTime} onChange={e => setField('startTime', e.target.value)} />
            </div>
            <div className="ad-form-group">
              <label>End Time *</label>
              <input type="datetime-local" value={form.endTime} onChange={e => setField('endTime', e.target.value)} />
            </div>
          </div>
          <div className="ad-form-group ad-form-sm">
            <label>Max Participants</label>
            <input type="number" min="1" value={form.maxParticipants} onChange={e => setField('maxParticipants', Number(e.target.value))} />
          </div>
        </div>
        <div className="ad-modal-footer">
          <button className="ad-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="ad-btn-save" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : (initial ? '💾 Update' : '🏆 Create Contest')}
          </button>
        </div>
      </div>
    </div>
  )
}

function ContestProblemsModal({ contest, onClose }) {
  const [all,      setAll]      = useState([])
  const [linked,   setLinked]   = useState([])
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      API(`/contests/${contest.id}/problems`),
      API(`/problems?limit=200`)
    ]).then(([lRes, aRes]) => {
      if (lRes.success) setLinked(lRes.data.map(p => p.id))
      if (aRes.success) setAll(aRes.data.problems || aRes.data)
      setLoading(false)
    })
  }, [contest.id])

  const toggle = async (problemId) => {
    const isLinked = linked.includes(problemId)
    const res = await API(`/contests/${contest.id}/problems`, {
      method: isLinked ? 'DELETE' : 'POST',
      body: JSON.stringify({ problemId })
    })
    if (res.success) setLinked(l => isLinked ? l.filter(x => x !== problemId) : [...l, problemId])
  }

  const DIFF_CLR = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }
  const filtered = all.filter(p => p.title?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal" onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <h2>💡 Problems — {contest.title}</h2>
          <button className="ad-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ad-modal-body">
          <input className="ad-search" placeholder="Search problems…" value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: '1rem' }} />
          {loading ? <div className="ad-loading">Loading…</div> : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>Title</th><th>Difficulty</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td className="ad-td-name">{p.title}</td>
                      <td><span style={{ color: DIFF_CLR[p.difficulty], fontWeight: 600 }}>{p.difficulty}</span></td>
                      <td>{linked.includes(p.id) ? <span className="ad-bool-badge ad-bool-yes">Added</span> : <span className="ad-bool-badge ad-bool-no">Not added</span>}</td>
                      <td>
                        <button className={`ad-act-btn ${linked.includes(p.id) ? 'ad-act-danger' : ''}`} onClick={() => toggle(p.id)}>
                          {linked.includes(p.id) ? '− Remove' : '+ Add'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="ad-modal-footer"><button className="ad-btn-cancel" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}

export default function AdminContests() {
  const { theme }  = useTheme()
  const [contests, setContests] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)   // null | 'create' | contest obj
  const [probModal, setProbModal] = useState(null) // contest for problem assignment

  const fetch_ = useCallback(async () => {
    setLoading(true)
    const r = await API('/contests').catch(() => null)
    if (r?.success) setContests(r.data)
    setLoading(false)
  }, [])

  useEffect(() => { fetch_() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this contest?')) return
    const r = await API(`/contests/${id}`, { method: 'DELETE' })
    if (r.success) fetch_()
  }

  const now = new Date()
  const getStatus = c => {
    const s = new Date(c.startTime), e = new Date(c.endTime)
    if (now < s) return { label: '🕐 Upcoming', color: '#f59e0b' }
    if (now > e) return { label: '✅ Ended',    color: '#6b7280' }
    return { label: '🔴 Live',       color: '#10b981' }
  }

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto', paddingTop: '80px' }}>
        <div className="ad-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="ad-page-title">🏆 Contests</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
              {contests.length} total contests
            </p>
          </div>
          <button className="ad-create-btn" onClick={() => setModal('create')}>+ Create Contest</button>
        </div>

        {loading ? (
          <div className="ad-loading">Loading…</div>
        ) : contests.length === 0 ? (
          <div className="ad-empty">
            <div className="ad-empty-icon">🏆</div>
            <p>No contests yet.</p>
            <button className="ad-create-btn" onClick={() => setModal('create')}>+ Create Contest</button>
          </div>
        ) : (
          <div className="ad-assess-grid">
            {contests.map(c => {
              const st = getStatus(c)
              return (
                <div key={c.id} className="ad-assess-card">
                  <div className="ad-assess-top">
                    <span className="ad-assess-title">{c.title}</span>
                    <span style={{ color: st.color, fontWeight: 600, fontSize: '0.75rem' }}>{st.label}</span>
                  </div>
                  {c.description && <p className="ad-assess-desc">{c.description}</p>}
                  <div className="ad-assess-meta">
                    <span>🏁 {c.startTime ? new Date(c.startTime).toLocaleDateString() : '—'}</span>
                    <span>🏁 {c.endTime   ? new Date(c.endTime).toLocaleDateString()   : '—'}</span>
                    <span>👥 Max {c.maxParticipants}</span>
                    <span>👤 {c.participantCount ?? 0} joined</span>
                  </div>
                  <div className="ad-assess-actions">
                    <button className="ad-act-btn" onClick={() => setProbModal(c)}>💡 Problems</button>
                    <button className="ad-act-btn" onClick={() => setModal(c)}>✏️ Edit</button>
                    <button className="ad-act-btn ad-act-danger" onClick={() => handleDelete(c.id)}>🗑 Delete</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modal    && <ContestModal initial={modal === 'create' ? null : modal} onClose={() => setModal(null)} onSave={() => { fetch_(); setModal(null) }} />}
      {probModal && <ContestProblemsModal contest={probModal} onClose={() => setProbModal(null)} />}
    </div>
  )
}
