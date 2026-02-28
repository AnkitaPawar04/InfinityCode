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

const STATUS_CLR = {
  accepted:              '#10b981',
  wrong_answer:          '#ef4444',
  time_limit_exceeded:   '#f59e0b',
  memory_limit_exceeded: '#f97316',
  runtime_error:         '#a855f7',
  compilation_error:     '#6b7280',
  pending:               '#60a5fa',
}

const STATUS_LABEL = {
  accepted:              'Accepted',
  wrong_answer:          'Wrong Answer',
  time_limit_exceeded:   'TLE',
  memory_limit_exceeded: 'MLE',
  runtime_error:         'Runtime Error',
  compilation_error:     'Compile Error',
  pending:               'Pending',
}

export default function AdminSubmissions() {
  const { theme }      = useTheme()
  const [subs,    setSubs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('all') // verdict filter
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)
  const LIMIT = 25

  const fetch_ = useCallback(async (p = 1, verdict = filter) => {
    setLoading(true)
    const vq = verdict && verdict !== 'all' ? `&verdict=${verdict}` : ''
    const r  = await API(`/submissions/recent?page=${p}&limit=${LIMIT}${vq}`).catch(() => null)
    if (r?.success) { setSubs(r.data); setTotal(r.total ?? r.data.length) }
    setLoading(false)
  }, [])

  useEffect(() => { fetch_(1, 'all') }, [])

  const handleFilter = (v) => { setFilter(v); setPage(1); fetch_(1, v) }
  const goPage = (p) => { setPage(p); fetch_(p, filter) }
  const pages = Math.ceil(total / LIMIT)

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div style={{ padding: '2rem', maxWidth: 1300, margin: '0 auto', paddingTop: '80px' }}>
        <div className="ad-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="ad-page-title">📬 Submissions</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
              {total} submissions
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['all', 'accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error', 'compilation_error'].map(v => (
              <button
                key={v}
                onClick={() => handleFilter(v)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 6,
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  background: filter === v ? (v === 'all' ? '#6366f1' : (STATUS_CLR[v] || '#6366f1')) : 'var(--card)',
                  color: filter === v ? '#fff' : 'var(--text)',
                  transition: 'all 0.15s'
                }}
              >
                {v === 'all' ? 'All' : (STATUS_LABEL[v] || v)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="ad-loading">Loading…</div>
        ) : subs.length === 0 ? (
          <div className="ad-empty"><div className="ad-empty-icon">📬</div><p>No submissions found.</p></div>
        ) : (
          <>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Problem</th>
                    <th>Verdict</th>
                    <th>Language</th>
                    <th>Runtime</th>
                    <th>Memory</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {subs.map((s, i) => (
                    <tr key={s.id}>
                      <td className="ad-td-muted">{(page - 1) * LIMIT + i + 1}</td>
                      <td className="ad-td-name">{s.User?.username || s.userId?.slice(0, 8) || '—'}</td>
                      <td className="ad-td-name">
                        {s.Problem?.title || s.problemId || '—'}
                      </td>
                      <td>
                        <span style={{
                          color: STATUS_CLR[s.verdict] || '#6b7280',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}>
                          {STATUS_LABEL[s.verdict] || s.verdict || '—'}
                        </span>
                      </td>
                      <td style={{ color: '#a78bfa', fontWeight: 600, fontSize: '0.8rem' }}>
                        {s.language?.toUpperCase() || '—'}
                      </td>
                      <td className="ad-td-muted">{s.runtime != null ? `${s.runtime}ms` : '—'}</td>
                      <td className="ad-td-muted">{s.memory  != null ? `${s.memory}KB`  : '—'}</td>
                      <td className="ad-td-muted">{s.createdAt ? new Date(s.createdAt).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div className="ad-pagination">
                <button onClick={() => goPage(page - 1)} disabled={page === 1}>← Prev</button>
                {Array.from({ length: Math.min(pages, 8) }, (_, i) => i + 1).map(p => (
                  <button key={p} className={p === page ? 'ad-pg-active' : ''} onClick={() => goPage(p)}>{p}</button>
                ))}
                {pages > 8 && <span style={{ color: 'var(--muted)' }}>…{pages}</span>}
                <button onClick={() => goPage(page + 1)} disabled={page === pages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
