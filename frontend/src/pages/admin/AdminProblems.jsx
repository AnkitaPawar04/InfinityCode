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

const DIFF_COLOR = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

/* ── Problem Create/Edit Modal ── */
function ProblemModal({ initial, onClose, onSave }) {
  const blank = {
    title: '', description: '', difficulty: 'Medium',
    tags: '', inputFormat: '', outputFormat: '', constraints: '',
    timeLimit: 2000, memoryLimit: 256, points: 100,
    examples: '[]', testCases: '[]', hints: '', companies: ''
  }
  const [form, setForm]   = useState(initial ? {
    ...initial,
    tags:     (initial.tags || []).join(', '),
    hints:    (initial.hints || []).join(', '),
    companies:(initial.companies || []).join(', '),
    examples: JSON.stringify(initial.examples || [], null, 2),
    testCases:JSON.stringify(initial.testCases || [], null, 2),
  } : blank)
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim())
      return setError('Title and description are required')
    setSaving(true); setError('')
    try {
      const payload = {
        ...form,
        tags:     form.tags.split(',').map(t => t.trim()).filter(Boolean),
        hints:    form.hints.split(',').map(t => t.trim()).filter(Boolean),
        companies:form.companies.split(',').map(t => t.trim()).filter(Boolean),
        examples: JSON.parse(form.examples || '[]'),
        testCases:JSON.parse(form.testCases || '[]'),
      }
      const url    = initial ? `/problems/${initial.id}` : '/problems'
      const method = initial ? 'PUT' : 'POST'
      const res    = await API(url, { method, body: JSON.stringify(payload) })
      if (res.success) { onSave(res.data); onClose() }
      else setError(res.message)
    } catch (e) { setError(e.message || 'Parse error — check JSON fields') }
    setSaving(false)
  }

  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 740 }}>
        <div className="ad-modal-header">
          <h2>💡 {initial ? 'Edit Problem' : 'Create Problem'}</h2>
          <button className="ad-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ad-modal-body">
          {error && <div className="ad-error">{error}</div>}

          <div className="ad-form-row">
            <div className="ad-form-group" style={{ flex: 2 }}>
              <label>Title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Two Sum" />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Points</label>
              <input type="number" value={form.points} onChange={e => set('points', Number(e.target.value))} />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Description * (Markdown supported)</label>
            <textarea rows={5} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Problem statement..." />
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Input Format</label>
              <textarea rows={2} value={form.inputFormat} onChange={e => set('inputFormat', e.target.value)} />
            </div>
            <div className="ad-form-group">
              <label>Output Format</label>
              <textarea rows={2} value={form.outputFormat} onChange={e => set('outputFormat', e.target.value)} />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Constraints</label>
            <textarea rows={2} value={form.constraints} onChange={e => set('constraints', e.target.value)} />
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group ad-form-sm">
              <label>Time Limit (ms)</label>
              <input type="number" value={form.timeLimit} onChange={e => set('timeLimit', Number(e.target.value))} />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Memory (MB)</label>
              <input type="number" value={form.memoryLimit} onChange={e => set('memoryLimit', Number(e.target.value))} />
            </div>
            <div className="ad-form-group">
              <label>Tags (comma-separated)</label>
              <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="array, hash-map, two-pointer" />
            </div>
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Companies (comma-separated)</label>
              <input value={form.companies} onChange={e => set('companies', e.target.value)} placeholder="Google, Meta, Amazon" />
            </div>
            <div className="ad-form-group">
              <label>Hints (comma-separated)</label>
              <input value={form.hints} onChange={e => set('hints', e.target.value)} />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Examples (JSON array)</label>
            <textarea rows={4} value={form.examples} onChange={e => set('examples', e.target.value)}
              placeholder={'[{"input":"[2,7,11,15]\\n9","output":"[0,1]","explanation":"..."}]'} />
          </div>

          <div className="ad-form-group">
            <label>Test Cases (JSON array — <code>hidden</code> cases for judge)</label>
            <textarea rows={4} value={form.testCases} onChange={e => set('testCases', e.target.value)}
              placeholder={'[{"input":"[3,2,4]\\n6","expectedOutput":"[1,2]"}]'} />
          </div>
        </div>
        <div className="ad-modal-footer">
          <button className="ad-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="ad-btn-save" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : (initial ? '💾 Update Problem' : '💡 Create Problem')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Inline Quick-Add Form (above problem list) ── */
function QuickAddForm({ onCreated }) {
  const blank = {
    title: '', description: '', difficulty: 'Easy',
    tags: '', inputFormat: '', outputFormat: '', constraints: '',
    timeLimit: 2000, memoryLimit: 256, points: 100,
    examples: '', testCases: '', hints: '', companies: ''
  }
  const [open, setOpen]     = useState(false)
  const [form, setForm]     = useState(blank)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.description.trim()) return setError('Title and description are required')
    setSaving(true); setError(''); setSuccess('')
    try {
      const payload = {
        ...form,
        tags:      form.tags.split(',').map(t => t.trim()).filter(Boolean),
        hints:     form.hints.split(',').map(t => t.trim()).filter(Boolean),
        companies: form.companies.split(',').map(t => t.trim()).filter(Boolean),
        examples:  form.examples.trim() ? JSON.parse(form.examples) : [],
        testCases: form.testCases.trim() ? JSON.parse(form.testCases) : [],
      }
      const res = await API('/problems', { method: 'POST', body: JSON.stringify(payload) })
      if (res.success) {
        setSuccess(`✅ "${form.title}" created successfully!`)
        setForm(blank)
        onCreated()
        setTimeout(() => setSuccess(''), 4000)
      } else { setError(res.message || 'Failed to create problem') }
    } catch (e) { setError(e.message || 'Parse error — check JSON fields') }
    setSaving(false)
  }

  return (
    <div className="qa-panel" style={{ marginBottom: '1.5rem' }}>
      <button className="qa-toggle" onClick={() => { setOpen(o => !o); setError(''); setSuccess('') }}>
        {open ? '➖ Close Form' : '➕ Add New Problem'}
      </button>

      {success && <div className="qa-success">{success}</div>}

      {open && (
        <div className="qa-form-body">
          {error && <div className="ad-error" style={{ marginBottom: '0.75rem' }}>{error}</div>}

          <div className="ad-form-row">
            <div className="ad-form-group" style={{ flex: 2 }}>
              <label>Title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Two Sum" />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Points</label>
              <input type="number" value={form.points} onChange={e => set('points', Number(e.target.value))} />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Description * <span style={{ opacity: 0.5 }}>(Markdown supported)</span></label>
            <textarea rows={4} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the problem statement…" />
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Input Format</label>
              <textarea rows={2} value={form.inputFormat} onChange={e => set('inputFormat', e.target.value)} placeholder="Description of input…" />
            </div>
            <div className="ad-form-group">
              <label>Output Format</label>
              <textarea rows={2} value={form.outputFormat} onChange={e => set('outputFormat', e.target.value)} placeholder="Description of output…" />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Constraints</label>
            <textarea rows={2} value={form.constraints} onChange={e => set('constraints', e.target.value)} placeholder="e.g. 1 ≤ n ≤ 10^5" />
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group ad-form-sm">
              <label>Time Limit (ms)</label>
              <input type="number" value={form.timeLimit} onChange={e => set('timeLimit', Number(e.target.value))} />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Memory (MB)</label>
              <input type="number" value={form.memoryLimit} onChange={e => set('memoryLimit', Number(e.target.value))} />
            </div>
            <div className="ad-form-group">
              <label>Tags <span style={{ opacity: 0.5 }}>(comma-separated)</span></label>
              <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="array, hash-map, two-pointer" />
            </div>
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Companies <span style={{ opacity: 0.5 }}>(comma-separated)</span></label>
              <input value={form.companies} onChange={e => set('companies', e.target.value)} placeholder="Google, Meta, Amazon" />
            </div>
            <div className="ad-form-group">
              <label>Hints <span style={{ opacity: 0.5 }}>(comma-separated)</span></label>
              <input value={form.hints} onChange={e => set('hints', e.target.value)} placeholder="Think about using a HashMap" />
            </div>
          </div>

          <div className="ad-form-row">
            <div className="ad-form-group">
              <label>Examples <span style={{ opacity: 0.5 }}>(JSON array, optional)</span></label>
              <textarea rows={3} value={form.examples} onChange={e => set('examples', e.target.value)}
                placeholder={'[{"input":"[2,7,11,15]\\n9","output":"[0,1]","explanation":"..."}]'} />
            </div>
            <div className="ad-form-group">
              <label>Test Cases <span style={{ opacity: 0.5 }}>(JSON array, optional)</span></label>
              <textarea rows={3} value={form.testCases} onChange={e => set('testCases', e.target.value)}
                placeholder={'[{"input":"[3,2,4]\\n6","expectedOutput":"[1,2]"}]'} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button className="ad-btn-cancel" onClick={() => { setForm(blank); setError('') }}>Reset</button>
            <button className="ad-btn-save" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Creating…' : '💡 Create Problem'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Main Page ── */
export default function AdminProblems() {
  const { theme } = useTheme()
  const [problems, setProblems] = useState([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)   // null | 'create' | problem-object (edit)

  const totalPages = Math.ceil(total / 20)

  const fetchProblems = useCallback(async (p = 1, s = '') => {
    setLoading(true)
    const r = await API(`/problems?page=${p}&limit=20&search=${encodeURIComponent(s)}`).catch(() => null)
    if (r?.success) { setProblems(r.data); setTotal(r.total) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchProblems(1, search) }, [])

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchProblems(1, search) }, 350)
    return () => clearTimeout(t)
  }, [search])

  const handleDelete = async (id) => {
    if (!confirm('Delete this problem? This cannot be undone.')) return
    const r = await API(`/problems/${id}`, { method: 'DELETE' })
    if (r.success) fetchProblems(page, search)
  }

  const handleToggle = async (id) => {
    const r = await API(`/problems/${id}/toggle`, { method: 'PATCH' })
    if (r.success) setProblems(p => p.map(x => x.id === id ? { ...x, isActive: r.data.isActive } : x))
  }

  const handleSaved = () => { fetchProblems(page, search); setModal(null) }

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div className="ad-body" style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto', paddingTop: '80px' }}>

        {/* Header */}
        <div className="ad-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="ad-page-title">💡 Problems</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
              {total} problems in database
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input
              className="ad-search"
              placeholder="🔍 Search problems…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="ad-create-btn" onClick={() => setModal('create')}>+ New Problem</button>
          </div>
        </div>

        {/* ── Inline Add Problem Form ── */}
        <QuickAddForm onCreated={() => fetchProblems(page, search)} />

        {loading ? (
          <div className="ad-loading">Loading problems…</div>
        ) : problems.length === 0 ? (
          <div className="ad-empty">
            <div className="ad-empty-icon">💡</div>
            <p>No problems yet. Create your first one!</p>
            <button className="ad-create-btn" onClick={() => setModal('create')}>+ New Problem</button>
          </div>
        ) : (
          <>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Difficulty</th>
                    <th>Tags</th>
                    <th>Submissions</th>
                    <th>Acc. Rate</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map((p, i) => (
                    <tr key={p.id}>
                      <td className="ad-td-muted">{(page - 1) * 20 + i + 1}</td>
                      <td className="ad-td-name" style={{ maxWidth: 220 }}>
                        <span title={p.title}>{p.title}</span>
                      </td>
                      <td>
                        <span style={{ color: DIFF_COLOR[p.difficulty], fontWeight: 700, fontSize: '0.8rem' }}>
                          {p.difficulty}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                          {(p.tags || []).slice(0, 3).map(t => (
                            <span key={t} style={{ background: 'rgba(124,58,237,0.12)', color: '#a78bfa', fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '999px' }}>
                              {t}
                            </span>
                          ))}
                          {(p.tags || []).length > 3 && <span className="ad-td-muted" style={{ fontSize: '0.65rem' }}>+{p.tags.length - 3}</span>}
                        </div>
                      </td>
                      <td className="ad-td-muted">{p.submissionCount ?? 0}</td>
                      <td className="ad-td-muted">{p.acceptanceRate ? `${Math.round(p.acceptanceRate)}%` : '—'}</td>
                      <td>
                        <button
                          className={`ad-bool-badge ${p.isActive ? 'ad-bool-yes' : 'ad-bool-no'}`}
                          onClick={() => handleToggle(p.id)}
                          style={{ cursor: 'pointer', border: 'none', background: 'inherit' }}
                        >
                          {p.isActive ? '🟢 Active' : '🔴 Hidden'}
                        </button>
                      </td>
                      <td>
                        <div className="ad-actions">
                          <button className="ad-act-btn" onClick={() => setModal(p)}>✏️ Edit</button>
                          <button className="ad-act-btn ad-act-danger" onClick={() => handleDelete(p.id)}>🗑 Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="ad-pagination">
                <button disabled={page <= 1} onClick={() => { setPage(p => p - 1); fetchProblems(page - 1, search) }}>← Prev</button>
                <span>Page {page} / {totalPages}</span>
                <button disabled={page >= totalPages} onClick={() => { setPage(p => p + 1); fetchProblems(page + 1, search) }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>

      {modal && (
        <ProblemModal
          initial={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSaved}
        />
      )}
    </div>
  )
}
