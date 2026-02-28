import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminNavbar from '../../components/AdminNavbar'
import { useTheme } from '../../context/ThemeContext'
import './AdminDashboard.css'

const API = (path, opts = {}) => {
  const token = localStorage.getItem('token')
  return fetch('/api/admin' + path, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...opts
  }).then(r => r.json())
}

/* ─── Stat Card ─── */
function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="ad-stat-card" style={{ borderTopColor: color }}>
      <div className="ad-stat-icon" style={{ color }}>{icon}</div>
      <div className="ad-stat-val" style={{ color }}>{value ?? '—'}</div>
      <div className="ad-stat-label">{label}</div>
      {sub && <div className="ad-stat-sub">{sub}</div>}
    </div>
  )
}

/* ─── Main Admin Dashboard (Overview only) ─── */
export default function AdminDashboard() {
  const { theme } = useTheme()
  const navigate  = useNavigate()
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    const r = await API('/stats').catch(() => null)
    if (r?.success) setStats(r.data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  const QUICK = [
    { label: '💡 Manage Problems',    path: '/admin/problems',    cls: 'ad-action-btn--green'  },
    { label: '📝 Manage Assessments', path: '/admin/assessments', cls: 'ad-action-btn--purple' },
    { label: '🏆 Manage Contests',    path: '/admin/contests',    cls: 'ad-action-btn--orange' },
    { label: '👥 Manage Users',       path: '/admin/users',       cls: 'ad-action-btn--blue'   },
    { label: '📬 View Submissions',   path: '/admin/submissions', cls: 'ad-action-btn--green'  },
  ]

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto', paddingTop: '80px' }}>
        <h1 className="ad-page-title" style={{ marginBottom: '1.5rem' }}>📊 Platform Overview</h1>
        {loading ? (
          <div className="ad-loading">Loading stats…</div>
        ) : (
          <>
            <div className="ad-stats-grid">
              <StatCard icon="👥" label="Total Users"     value={stats?.totalUsers}       color="#60a5fa" sub={`+${stats?.newUsers ?? 0} this week`} />
              <StatCard icon="💡" label="Total Problems"  value={stats?.totalProblems}    color="#10b981" />
              <StatCard icon="📬" label="Submissions"     value={stats?.totalSubmissions} color="#f59e0b" sub={`${stats?.acceptanceRate ?? '—'} accepted`} />
              <StatCard icon="🏆" label="Contests"        value={stats?.totalContests}    color="#f97316" />
              <StatCard icon="📝" label="Assessments"     value={stats?.totalAssessments} color="#a78bfa" />
              <StatCard icon="✅" label="Accepted"        value={stats?.acceptedCount}    color="#10b981" sub={stats?.acceptanceRate} />
            </div>
            <div className="ad-quick-actions" style={{ marginTop: '2.5rem' }}>
              <h2 className="ad-section-title">Quick Navigation</h2>
              <div className="ad-action-row">
                {QUICK.map(q => (
                  <button key={q.path} className={`ad-action-btn ${q.cls}`} onClick={() => navigate(q.path)}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
