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

export default function AdminUsers() {
  const { theme }  = useTheme()
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [page,     setPage]     = useState(1)
  const [total,    setTotal]    = useState(0)
  const LIMIT = 15

  const fetch_ = useCallback(async (p = page, q = search) => {
    setLoading(true)
    const r = await API(`/users?page=${p}&limit=${LIMIT}&search=${encodeURIComponent(q)}`).catch(() => null)
    if (r?.success) { setUsers(r.data); setTotal(r.total ?? r.data.length) }
    setLoading(false)
  }, [])

  useEffect(() => { fetch_(1, search) }, [])

  const handleSearch = (v) => {
    setSearch(v); setPage(1); fetch_(1, v)
  }
  const goPage = (p) => { setPage(p); fetch_(p, search) }

  const toggleRole    = async (u) => {
    const r = await API(`/users/${u.id}/role`, { method: 'PATCH', body: JSON.stringify({ role: u.role === 'admin' ? 'user' : 'admin' }) })
    if (r.success) fetch_(page, search)
  }
  const togglePremium = async (u) => {
    const r = await API(`/users/${u.id}/premium`, { method: 'PATCH', body: JSON.stringify({ isPremium: !u.isPremium }) })
    if (r.success) fetch_(page, search)
  }

  const pages = Math.ceil(total / LIMIT)

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div style={{ padding: '2rem', maxWidth: 1300, margin: '0 auto', paddingTop: '80px' }}>
        <div className="ad-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="ad-page-title">👥 Users</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
              {total} total users
            </p>
          </div>
          <input
            className="ad-search"
            placeholder="Search by username or email…"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            style={{ width: 280 }}
          />
        </div>

        {loading ? (
          <div className="ad-loading">Loading…</div>
        ) : users.length === 0 ? (
          <div className="ad-empty"><div className="ad-empty-icon">👥</div><p>No users found.</p></div>
        ) : (
          <>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Premium</th>
                    <th>Verified</th>
                    <th>Rating</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id}>
                      <td className="ad-td-muted">{(page - 1) * LIMIT + i + 1}</td>
                      <td className="ad-td-name">{u.username}</td>
                      <td className="ad-td-muted">{u.email}</td>
                      <td>
                        <span className={`ad-bool-badge ${u.role === 'admin' ? 'ad-bool-yes' : ''}`} style={{ background: u.role === 'admin' ? '#7c3aed22' : '', color: u.role === 'admin' ? '#a78bfa' : 'var(--muted)' }}>
                          {u.role === 'admin' ? '👑 Admin' : '🧑 User'}
                        </span>
                      </td>
                      <td>
                        <span className={`ad-bool-badge ${u.isPremium ? 'ad-bool-yes' : 'ad-bool-no'}`}>
                          {u.isPremium ? '⭐ Premium' : 'Free'}
                        </span>
                      </td>
                      <td>
                        <span className={`ad-bool-badge ${u.isEmailVerified ? 'ad-bool-yes' : 'ad-bool-no'}`}>
                          {u.isEmailVerified ? '✓' : '✗'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: '#f59e0b' }}>{u.rating ?? 0}</td>
                      <td className="ad-td-muted">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="ad-act-btn" onClick={() => togglePremium(u)} title={u.isPremium ? 'Remove Premium' : 'Grant Premium'}>
                            {u.isPremium ? '🚫 Premium' : '⭐ Premium'}
                          </button>
                          <button className="ad-act-btn" style={{ color: u.role === 'admin' ? '#ef4444' : '#a78bfa' }} onClick={() => toggleRole(u)} title={u.role === 'admin' ? 'Demote' : 'Promote'}>
                            {u.role === 'admin' ? '⬇ Demote' : '⬆ Promote'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div className="ad-pagination">
                <button onClick={() => goPage(page - 1)} disabled={page === 1}>← Prev</button>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={p === page ? 'ad-pg-active' : ''} onClick={() => goPage(p)}>{p}</button>
                ))}
                <button onClick={() => goPage(page + 1)} disabled={page === pages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
