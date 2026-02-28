import { useState, useEffect } from 'react'
import AppNavbar from '../components/AppNavbar'
import './ProfilePage.css'

const authGet = path =>
  fetch('/api' + path, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    .then(r => r.json())

const LANG_LABELS = { javascript: 'JavaScript', python: 'Python', java: 'Java', cpp: 'C++', c: 'C' }
const STATUS_LABEL = { accepted: 'Accepted', wrong_answer: 'Wrong Answer', time_limit_exceeded: 'TLE', runtime_error: 'Runtime Error', compilation_error: 'CE' }
const STATUS_CLASS = s => s === 'accepted' ? 'accepted' : 'failed'

function timeAgo(dateStr) {
  const secs = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (secs < 60) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  return `${weeks}w ago`
}

function getRank(rating) {
  if (rating >= 2400) return '💎 Diamond'
  if (rating >= 2000) return '🏆 Master'
  if (rating >= 1600) return '⭐ Expert'
  if (rating >= 1400) return '🥈 Intermediate'
  if (rating >= 1200) return '🏅 Newbie'
  return '🌱 Beginner'
}

/* ── SVG Donut Ring ── */
function DonutRing({ easy, medium, hard, total }) {
  const solved = easy + medium + hard
  const size = 140
  const strokeWidth = 14
  const r = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * r
  const cx = size / 2
  const cy = size / 2

  const easyPct   = total ? easy   / total : 0
  const mediumPct = total ? medium / total : 0
  const hardPct   = total ? hard   / total : 0

  const gap = 0.015 * circ
  const easyDash   = easyPct   * circ - gap
  const mediumDash = mediumPct * circ - gap
  const hardDash   = hardPct   * circ - gap
  const easyOffset   = 0
  const mediumOffset = -(easyDash + gap)
  const hardOffset   = mediumOffset - (mediumDash + gap)

  return (
    <svg width={size} height={size} className="donut-svg" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#10b981" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,easyDash)} ${circ}`} strokeDashoffset={easyOffset} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f59e0b" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,mediumDash)} ${circ}`} strokeDashoffset={mediumOffset} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ef4444" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,hardDash)} ${circ}`} strokeDashoffset={hardOffset} strokeLinecap="round" />
      <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="middle"
        style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px`, fill: '#f1f5f9', fontSize: '1.8rem', fontWeight: '800' }}>
        {solved}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" dominantBaseline="middle"
        style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px`, fill: '#64748b', fontSize: '0.72rem' }}>
        Solved
      </text>
    </svg>
  )
}

/* ── Heatmap (real data) ── */
function Heatmap({ data = {} }) {
  const weeks = 52
  const days  = 7
  const today = new Date()

  // Build 364 cells (52 weeks × 7 days) from today backwards
  const cells = []
  for (let i = weeks * days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    const count = data[key] || 0
    const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4
    cells.push(level)
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const labels = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    labels.push(months[d.getMonth()])
  }

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-months">
        {labels.map((m, i) => <span key={i}>{m}</span>)}
      </div>
      <div className="heatmap-grid">
        {cells.map((level, i) => (
          <div key={i} className={`heatmap-cell level-${level}`} title={`${level} submission${level !== 1 ? 's' : ''}`} />
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        {[0,1,2,3,4].map(l => <div key={l} className={`heatmap-cell level-${l}`} />)}
        <span>More</span>
      </div>
    </div>
  )
}

/* ── Badges (computed from stats) ── */
function getBadges(stats) {
  return [
    { id: 1, icon: '🧠', name: 'Problem Solver',   desc: 'Solve 1 problem',       unlocked: stats.totalSolved >= 1 },
    { id: 2, icon: '🔥', name: '5 Solved',          desc: 'Solve 5 problems',      unlocked: stats.totalSolved >= 5 },
    { id: 3, icon: '⚡', name: '10 Solved',          desc: 'Solve 10 problems',     unlocked: stats.totalSolved >= 10 },
    { id: 4, icon: '💎', name: '25 Solved',          desc: 'Solve 25 problems',     unlocked: stats.totalSolved >= 25 },
    { id: 5, icon: '🌟', name: '50 Solved',          desc: 'Solve 50 problems',     unlocked: stats.totalSolved >= 50 },
    { id: 6, icon: '🏆', name: '100 Solved',         desc: 'Solve 100 problems',    unlocked: stats.totalSolved >= 100 },
    { id: 7, icon: '🎯', name: 'Hard Cracker',       desc: 'Solve a Hard problem',  unlocked: stats.hardSolved >= 1 },
    { id: 8, icon: '💰', name: '100 Points',         desc: 'Earn 100 points',       unlocked: stats.points >= 100 },
  ]
}

/* ── Main Component ── */
export default function ProfilePage() {
  const [user, setUser]     = useState(null)
  const [stats, setStats]   = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('submissions')

  useEffect(() => {
    authGet('/auth/me').then(r => {
      if (r.success) {
        setUser(r.data.user)
        setStats(r.data.stats)
        setRecent(r.data.recentSubmissions || [])
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="profile-root">
      <AppNavbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>Loading profile…</div>
    </div>
  )

  const username   = user?.username || 'Coder'
  const initial    = username[0].toUpperCase()
  const s          = stats || { easySolved: 0, mediumSolved: 0, hardSolved: 0, totalProblems: 0, totalSolved: 0, totalSubmissions: 0, acceptedCount: 0, points: 0, rating: 1200, languages: [], heatmap: {}, totalByDiff: { Easy: 0, Medium: 0, Hard: 0 } }
  const donutStats = { easy: s.easySolved, medium: s.mediumSolved, hard: s.hardSolved, total: s.totalProblems }
  const badges     = getBadges(s)
  const acceptedSolutions = recent.filter(r => r.status === 'accepted')

  return (
    <div className="profile-root">

      <AppNavbar />

      <div className="profile-body">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="profile-sidebar">

          <div className="ps-avatar-wrap">
            <div className="ps-avatar">{initial}</div>
            <div className="ps-avatar-ring" />
          </div>

          <h2 className="ps-username">{username}</h2>
          <span className="ps-rank">{getRank(s.rating)}</span>

          {/* Points + Rating */}
          <div className="ps-follow-row">
            <div className="ps-follow-item"><span className="ps-follow-num">{s.points}</span><span className="ps-follow-lbl">Points</span></div>
            <div className="ps-follow-divider" />
            <div className="ps-follow-item"><span className="ps-follow-num">{s.rating}</span><span className="ps-follow-lbl">Rating</span></div>
          </div>

          <button className="ps-edit-btn">✏️ Edit Profile</button>

          {/* Community stats */}
          <div className="ps-section">
            <p className="ps-section-title">Community Stats</p>
            <div className="ps-community-stats">
              <div className="ps-cstat"><span className="ps-cstat-val">{s.totalSubmissions}</span><span className="ps-cstat-lbl">Submissions</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">{s.acceptedCount}</span><span className="ps-cstat-lbl">Accepted</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">{s.totalSolved}</span><span className="ps-cstat-lbl">Solved</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">{s.points}</span><span className="ps-cstat-lbl">Points</span></div>
            </div>
          </div>

          {/* Languages */}
          <div className="ps-section">
            <p className="ps-section-title">Languages Used</p>
            <div className="ps-lang-list">
              {s.languages.length > 0
                ? s.languages.map(l => <span key={l} className="ps-lang-badge">{LANG_LABELS[l] || l}</span>)
                : <span style={{ color: '#64748b', fontSize: '0.82rem' }}>No submissions yet</span>
              }
            </div>
          </div>

        </aside>

        {/* ── RIGHT CONTENT ── */}
        <main className="profile-main">

          {/* Stats Card */}
          <div className="pc-card stats-card">
            <h3 className="pc-card-title">Problem Stats</h3>
            <div className="stats-inner">
              <div className="donut-wrap">
                <DonutRing {...donutStats} />
              </div>
              <div className="stats-breakdown">
                <div className="stat-row">
                  <span className="stat-dot easy" />
                  <span className="stat-label">Easy</span>
                  <div className="stat-bar-wrap"><div className="stat-bar easy" style={{ width: `${s.totalByDiff.Easy ? (s.easySolved / s.totalByDiff.Easy) * 100 : 0}%` }} /></div>
                  <span className="stat-nums"><b className="easy">{s.easySolved}</b><span className="stat-denom">/{s.totalByDiff.Easy}</span></span>
                </div>
                <div className="stat-row">
                  <span className="stat-dot medium" />
                  <span className="stat-label">Medium</span>
                  <div className="stat-bar-wrap"><div className="stat-bar medium" style={{ width: `${s.totalByDiff.Medium ? (s.mediumSolved / s.totalByDiff.Medium) * 100 : 0}%` }} /></div>
                  <span className="stat-nums"><b className="medium">{s.mediumSolved}</b><span className="stat-denom">/{s.totalByDiff.Medium}</span></span>
                </div>
                <div className="stat-row">
                  <span className="stat-dot hard" />
                  <span className="stat-label">Hard</span>
                  <div className="stat-bar-wrap"><div className="stat-bar hard" style={{ width: `${s.totalByDiff.Hard ? (s.hardSolved / s.totalByDiff.Hard) * 100 : 0}%` }} /></div>
                  <span className="stat-nums"><b className="hard">{s.hardSolved}</b><span className="stat-denom">/{s.totalByDiff.Hard}</span></span>
                </div>
                <div className="stat-total-row">
                  <span>Total Solved</span>
                  <span className="stat-total-val">{s.totalSolved} <span className="stat-denom">/ {s.totalProblems}</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Heatmap */}
          <div className="pc-card">
            <h3 className="pc-card-title">Submission Activity <span className="pc-card-sub">Last 12 months</span></h3>
            <Heatmap data={s.heatmap} />
          </div>

          {/* Recent Activity Tabs */}
          <div className="pc-card">
            <div className="pc-tabs">
              {['submissions', 'solutions'].map(tab => (
                <button
                  key={tab}
                  className={`pc-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'submissions' ? `Submissions (${s.totalSubmissions})` : `Solutions (${acceptedSolutions.length})`}
                </button>
              ))}
            </div>

            <div className="pc-tab-content">
              {activeTab === 'submissions' && (
                recent.length === 0
                  ? <div className="activity-empty">No submissions yet. Start solving!</div>
                  : recent.map(sub => (
                    <div key={sub.id} className="activity-item">
                      <span className={`diff-dot ${(sub.problem?.difficulty || 'Easy').toLowerCase()}`} />
                      <span className="activity-title">{sub.problem?.title || 'Problem'}</span>
                      <span className={`activity-status ${STATUS_CLASS(sub.status)}`}>{STATUS_LABEL[sub.status] || sub.status}</span>
                      <span className="activity-time">{timeAgo(sub.createdAt)}</span>
                    </div>
                  ))
              )}
              {activeTab === 'solutions' && (
                acceptedSolutions.length === 0
                  ? <div className="activity-empty">No accepted solutions yet.</div>
                  : acceptedSolutions.map(sub => (
                    <div key={sub.id} className="activity-item">
                      <span className="activity-icon">💡</span>
                      <span className="activity-title">{sub.problem?.title || 'Problem'}</span>
                      <span className="activity-votes">+{sub.points || 10} pts</span>
                      <span className="activity-time">{timeAgo(sub.createdAt)}</span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Badges */}
          <div className="pc-card">
            <h3 className="pc-card-title">Achievements</h3>
            <div className="badges-grid">
              {badges.map(b => (
                <div key={b.id} className={`badge-card ${b.unlocked ? 'unlocked' : 'locked'}`}>
                  <span className="badge-icon">{b.icon}</span>
                  <p className="badge-name">{b.name}</p>
                  <p className="badge-desc">{b.desc}</p>
                  {!b.unlocked && <span className="badge-lock">🔒</span>}
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}
