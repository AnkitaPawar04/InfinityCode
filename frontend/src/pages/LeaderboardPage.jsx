import { useState, useEffect } from 'react'
import AppNavbar from '../components/AppNavbar'
import './LeaderboardPage.css'

/* ── Avatar colour derived from username ── */
const AVATAR_COLORS = [
  '#f59e0b','#6366f1','#10b981','#ef4444','#8b5cf6',
  '#06b6d4','#f97316','#ec4899','#14b8a6','#a855f7','#22c55e','#3b82f6'
]
function avatarColor(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' }
const PODIUM_ORDER = [1, 0, 2]  // 2nd, 1st, 3rd visual order

export default function LeaderboardPage() {
  const [activeTab, setActiveTab]     = useState('global')
  const [search, setSearch]           = useState('')
  const [players, setPlayers]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)

  // Fetch leaderboard from API
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/leaderboard?limit=100')
        const json = await res.json()
        if (json.success) {
          const enriched = json.data.map(u => ({
            ...u,
            color: avatarColor(u.username),
            avatar: (u.username?.[0] || 'U').toUpperCase(),
          }))
          setPlayers(enriched)
        } else {
          setError(json.message || 'Failed to load')
        }
      } catch (err) {
        setError('Cannot reach server. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchLeaderboard()
  }, [])

  // Filtered + searched list
  const filtered = players.filter(p =>
    p.username.toLowerCase().includes(search.toLowerCase()) ||
    p.displayName.toLowerCase().includes(search.toLowerCase())
  )

  const top3 = filtered.slice(0, 3)
  const rest = filtered.slice(3)

  return (
    <div className="lp-root">

      <AppNavbar />

      {/* ── HERO ── */}
      <section className="lp-hero">
        <div className="lp-hero-icon">🏅</div>
        <h1 className="lp-hero-title">Global Leaderboard</h1>
        <p className="lp-hero-sub">Top coders ranked by contest rating. Compete to climb.</p>
      </section>

      {/* ── CONTENT ── */}
      <div className="lp-content">

        {/* Tab bar */}
        <div className="lp-tabs">
          <button
            className={`lp-tab ${activeTab === 'global' ? 'active' : ''}`}
            onClick={() => setActiveTab('global')}
          >
            🌐 Global
          </button>
          <button
            className={`lp-tab ${activeTab === 'local' ? 'active' : ''}`}
            onClick={() => setActiveTab('local')}
          >
            📍 Local
          </button>
        </div>

        {/* ── LOADING / ERROR ── */}
        {loading && (
          <div className="lp-state-msg">
            <div className="lp-spinner" />
            <p>Loading leaderboard…</p>
          </div>
        )}
        {!loading && error && (
          <div className="lp-state-msg lp-error">
            <p>⚠️ {error}</p>
          </div>
        )}
        {!loading && !error && players.length === 0 && (
          <div className="lp-state-msg">
            <p>No users found yet. Be the first to join! 🚀</p>
          </div>
        )}

        {/* ── PODIUM (top 3) ── */}
        {!loading && !error && top3.length >= 1 && (
        <div className="lp-podium-wrap">
          {(top3.length >= 3 ? PODIUM_ORDER : [0]).map(idx => {
            const p = top3[idx]
            if (!p) return null
            return (
              <div key={p.rank} className={`lp-podium-item lp-pos-${p.rank}`}>
                {p.rank === 1 && <div className="lp-crown">👑</div>}
                <div className="lp-podium-avatar" style={{ background: p.color }}>
                  {p.avatar}
                </div>
                <p className="lp-podium-name">{p.username}</p>
                <p className="lp-podium-rating">{p.rating} <span style={{fontSize:'0.65rem',opacity:0.7}}>• {p.points || 0} pts</span></p>
                <div className="lp-podium-medal">{MEDAL[p.rank]}</div>
                <div className={`lp-podium-base lp-base-${p.rank}`}>
                  #{p.rank}
                </div>
              </div>
            )
          })}
        </div>
        )}

        {/* ── RANKED TABLE ── */}
        <div className="lp-table-wrap">
          <div className="lp-table-header">
            <h2 className="lp-table-title">Rankings</h2>
            <input
              className="lp-search"
              placeholder="🔍 Search user…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <table className="lp-table">
            <thead>
              <tr>
                <th className="lp-th lp-th-rank">Rank</th>
                <th className="lp-th lp-th-user">User</th>
                <th className="lp-th lp-th-rating">Rating</th>
                <th className="lp-th lp-th-points">Points</th>
                <th className="lp-th lp-th-attended">Solved</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className={`lp-tr ${p.rank <= 3 ? 'lp-tr-top' : ''}`}>
                  <td className="lp-td lp-td-rank">
                    {p.rank <= 3
                      ? <span className="lp-medal-badge">{MEDAL[p.rank]}</span>
                      : <span className="lp-rank-num">{p.rank}</span>
                    }
                  </td>
                  <td className="lp-td lp-td-user">
                    <div className="lp-user-cell">
                      <div className="lp-tbl-avatar" style={{ background: p.color }}>{p.avatar}</div>
                      <div>
                        <span className="lp-uname">{p.username}</span>
                        {p.displayName !== p.username && (
                          <span className="lp-fullname"> {p.displayName}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="lp-td lp-td-rating">
                    <span className="lp-rating-badge" style={{ color: p.color }}>{p.rating}</span>
                  </td>
                  <td className="lp-td lp-td-points">{p.points || 0}</td>
                  <td className="lp-td lp-td-attended">{p.solvedCount}</td>
                </tr>
              ))}

              {filtered.length === 0 && search && (
                <tr>
                  <td colSpan={5} className="lp-empty">No users found for "{search}"</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  )
}
