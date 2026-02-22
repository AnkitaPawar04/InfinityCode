import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './ProfilePage.css'

/* ── Mock data ── */
const RECENT_SUBMISSIONS = [
  { id: 1, title: 'Two Sum',                      status: 'Accepted',  time: '2h ago',    diff: 'Easy' },
  { id: 2, title: 'Maximum Subarray',             status: 'Accepted',  time: '1d ago',    diff: 'Medium' },
  { id: 3, title: 'Trapping Rain Water',          status: 'Wrong',     time: '2d ago',    diff: 'Hard' },
  { id: 4, title: 'Valid Parentheses',            status: 'Accepted',  time: '3d ago',    diff: 'Easy' },
  { id: 5, title: 'Merge Two Sorted Lists',       status: 'Accepted',  time: '5d ago',    diff: 'Easy' },
  { id: 6, title: 'Binary Tree Inorder',          status: 'Accepted',  time: '6d ago',    diff: 'Easy' },
  { id: 7, title: 'Coin Change',                  status: 'TLE',       time: '1w ago',    diff: 'Medium' },
]

const SOLUTIONS = [
  { id: 1, title: 'Two Sum — O(n) HashMap approach',     votes: 12, time: '2d ago' },
  { id: 2, title: 'Maximum Subarray — Kadane\'s Algorithm', votes: 8,  time: '5d ago' },
  { id: 3, title: 'Climbing Stairs — DP Tabulation',     votes: 5,  time: '1w ago' },
]

const DISCUSSIONS = [
  { id: 1, title: 'Best way to approach DP problems?',  replies: 14, time: '3d ago' },
  { id: 2, title: 'Tips for binary search edge cases',  replies: 7,  time: '1w ago' },
]

const BADGES = [
  { id: 1, icon: '🔥', name: '7-Day Streak',     desc: 'Solved daily for 7 days',   unlocked: true },
  { id: 2, icon: '⚡', name: 'Speed Coder',       desc: 'Solved in under 5 minutes',  unlocked: true },
  { id: 3, icon: '🧠', name: 'Problem Solver',    desc: 'Solved 10 problems',         unlocked: true },
  { id: 4, icon: '🏆', name: 'Contest Champion',  desc: 'Win a contest',              unlocked: false },
  { id: 5, icon: '💎', name: 'Diamond Coder',     desc: 'Reach Diamond rank',         unlocked: false },
  { id: 6, icon: '🌟', name: '100 Problems',      desc: 'Solve 100 problems',         unlocked: false },
]

const LANGUAGES = ['JavaScript', 'Python', 'Java', 'C++']

const SKILLS = {
  Advanced:     ['Dynamic Programming', 'Binary Search'],
  Intermediate: ['BFS/DFS', 'Two Pointers', 'Sliding Window'],
  Beginner:     ['Arrays', 'Strings', 'Hash Map', 'Stack'],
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
      {/* Background circle */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
      {/* Easy - green */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="#10b981" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,easyDash)} ${circ}`}
        strokeDashoffset={easyOffset}
        strokeLinecap="round" />
      {/* Medium - yellow */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="#f59e0b" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,mediumDash)} ${circ}`}
        strokeDashoffset={mediumOffset}
        strokeLinecap="round" />
      {/* Hard - red */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="#ef4444" strokeWidth={strokeWidth}
        strokeDasharray={`${Math.max(0,hardDash)} ${circ}`}
        strokeDashoffset={hardOffset}
        strokeLinecap="round" />
      {/* Center text */}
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

/* ── Heatmap ── */
function Heatmap() {
  const weeks = 52
  const days  = 7
  // Seeded random activity levels
  const cells = Array.from({ length: weeks * days }, (_, i) => {
    const seed = (i * 137 + 42) % 100
    if (seed < 55) return 0
    if (seed < 70) return 1
    if (seed < 82) return 2
    if (seed < 93) return 3
    return 4
  })

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const today = new Date()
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

/* ── Main Component ── */
export default function ProfilePage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [user, setUser]   = useState(null)
  const [activeTab, setActiveTab] = useState('submissions')

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const stats = { easy: 8, medium: 5, hard: 2, total: 25 }
  const username = user?.username || 'Coder'
  const initial  = username[0].toUpperCase()

  return (
    <div className="profile-root">

      {/* ── TOP NAV ── */}
      <header className="profile-nav">
        <div className="profile-nav-inner">
          <Link to="/" className="profile-logo">
            <img src="/logo.svg" alt="InfinityCode" />
            <span>InfinityCode</span>
          </Link>
          <nav className="profile-nav-links">
            <Link to="/dashboard">Problems</Link>
            <Link to="/contests">Contests</Link>
            <Link to="/profile" className="active">Profile</Link>
          </nav>
          <div className="profile-nav-right">
            <button className="profile-theme-btn" onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
            <button className="profile-logout-btn" onClick={handleLogout}>Sign Out</button>
          </div>
        </div>
      </header>

      <div className="profile-body">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="profile-sidebar">

          {/* Avatar */}
          <div className="ps-avatar-wrap">
            <div className="ps-avatar">{initial}</div>
            <div className="ps-avatar-ring" />
          </div>

          <h2 className="ps-username">{username}</h2>
          <span className="ps-rank">🏅 Newbie</span>

          {/* Follow counts */}
          <div className="ps-follow-row">
            <div className="ps-follow-item"><span className="ps-follow-num">24</span><span className="ps-follow-lbl">Followers</span></div>
            <div className="ps-follow-divider" />
            <div className="ps-follow-item"><span className="ps-follow-num">12</span><span className="ps-follow-lbl">Following</span></div>
          </div>

          <button className="ps-edit-btn">✏️ Edit Profile</button>

          {/* Community stats */}
          <div className="ps-section">
            <p className="ps-section-title">Community Stats</p>
            <div className="ps-community-stats">
              <div className="ps-cstat"><span className="ps-cstat-val">142</span><span className="ps-cstat-lbl">Views</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">3</span><span className="ps-cstat-lbl">Solutions</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">2</span><span className="ps-cstat-lbl">Discussions</span></div>
              <div className="ps-cstat"><span className="ps-cstat-val">18</span><span className="ps-cstat-lbl">Reputation</span></div>
            </div>
          </div>

          {/* Languages */}
          <div className="ps-section">
            <p className="ps-section-title">Languages</p>
            <div className="ps-lang-list">
              {LANGUAGES.map(l => <span key={l} className="ps-lang-badge">{l}</span>)}
            </div>
          </div>

          {/* Skills */}
          <div className="ps-section">
            <p className="ps-section-title">Skills</p>
            {Object.entries(SKILLS).map(([level, skills]) => (
              <div key={level} className="ps-skill-group">
                <span className={`ps-skill-level ${level.toLowerCase()}`}>{level}</span>
                <div className="ps-skill-tags">
                  {skills.map(s => <span key={s} className="ps-skill-tag">{s}</span>)}
                </div>
              </div>
            ))}
          </div>

        </aside>

        {/* ── RIGHT CONTENT ── */}
        <main className="profile-main">

          {/* Stats Card */}
          <div className="pc-card stats-card">
            <h3 className="pc-card-title">Problem Stats</h3>
            <div className="stats-inner">
              <div className="donut-wrap">
                <DonutRing {...stats} />
              </div>
              <div className="stats-breakdown">
                <div className="stat-row">
                  <span className="stat-dot easy" />
                  <span className="stat-label">Easy</span>
                  <div className="stat-bar-wrap"><div className="stat-bar easy" style={{ width: `${(stats.easy/stats.total)*100}%` }} /></div>
                  <span className="stat-nums"><b className="easy">{stats.easy}</b><span className="stat-denom">/{stats.total}</span></span>
                </div>
                <div className="stat-row">
                  <span className="stat-dot medium" />
                  <span className="stat-label">Medium</span>
                  <div className="stat-bar-wrap"><div className="stat-bar medium" style={{ width: `${(stats.medium/stats.total)*100}%` }} /></div>
                  <span className="stat-nums"><b className="medium">{stats.medium}</b><span className="stat-denom">/{stats.total}</span></span>
                </div>
                <div className="stat-row">
                  <span className="stat-dot hard" />
                  <span className="stat-label">Hard</span>
                  <div className="stat-bar-wrap"><div className="stat-bar hard" style={{ width: `${(stats.hard/stats.total)*100}%` }} /></div>
                  <span className="stat-nums"><b className="hard">{stats.hard}</b><span className="stat-denom">/{stats.total}</span></span>
                </div>
                <div className="stat-total-row">
                  <span>Total Solved</span>
                  <span className="stat-total-val">{stats.easy + stats.medium + stats.hard} <span className="stat-denom">/ {stats.total}</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Heatmap */}
          <div className="pc-card">
            <h3 className="pc-card-title">Submission Activity <span className="pc-card-sub">Last 12 months</span></h3>
            <Heatmap />
          </div>

          {/* Recent Activity Tabs */}
          <div className="pc-card">
            <div className="pc-tabs">
              {['submissions', 'solutions', 'discussions'].map(tab => (
                <button
                  key={tab}
                  className={`pc-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div className="pc-tab-content">
              {activeTab === 'submissions' && RECENT_SUBMISSIONS.map(s => (
                <div key={s.id} className="activity-item">
                  <span className={`diff-dot ${s.diff.toLowerCase()}`} />
                  <span className="activity-title">{s.title}</span>
                  <span className={`activity-status ${s.status === 'Accepted' ? 'accepted' : 'failed'}`}>{s.status}</span>
                  <span className="activity-time">{s.time}</span>
                </div>
              ))}
              {activeTab === 'solutions' && SOLUTIONS.map(s => (
                <div key={s.id} className="activity-item">
                  <span className="activity-icon">💡</span>
                  <span className="activity-title">{s.title}</span>
                  <span className="activity-votes">▲ {s.votes}</span>
                  <span className="activity-time">{s.time}</span>
                </div>
              ))}
              {activeTab === 'discussions' && DISCUSSIONS.map(d => (
                <div key={d.id} className="activity-item">
                  <span className="activity-icon">💬</span>
                  <span className="activity-title">{d.title}</span>
                  <span className="activity-votes">{d.replies} replies</span>
                  <span className="activity-time">{d.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="pc-card">
            <h3 className="pc-card-title">Achievements</h3>
            <div className="badges-grid">
              {BADGES.map(b => (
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
