import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './Dashboard.css'

const PROBLEMS = [
  { id: 1,  title: 'Two Sum',                         tags: ['Array', 'Hash Map'],            difficulty: 'Easy',   acceptance: '52.3%' },
  { id: 2,  title: 'Add Two Numbers',                 tags: ['Linked List', 'Recursion'],     difficulty: 'Medium', acceptance: '41.8%' },
  { id: 3,  title: 'Longest Substring Without Repeat',tags: ['Sliding Window', 'Hash Map'],   difficulty: 'Medium', acceptance: '34.5%' },
  { id: 4,  title: 'Median of Two Sorted Arrays',     tags: ['Array', 'Binary Search'],       difficulty: 'Hard',   acceptance: '38.9%' },
  { id: 5,  title: 'Longest Palindromic Substring',   tags: ['DP', 'String'],                 difficulty: 'Medium', acceptance: '33.1%' },
  { id: 6,  title: 'Zigzag Conversion',               tags: ['String'],                       difficulty: 'Medium', acceptance: '47.2%' },
  { id: 7,  title: 'Reverse Integer',                 tags: ['Math'],                         difficulty: 'Medium', acceptance: '28.4%' },
  { id: 8,  title: 'Valid Parentheses',               tags: ['Stack', 'String'],              difficulty: 'Easy',   acceptance: '40.7%' },
  { id: 9,  title: 'Merge Two Sorted Lists',          tags: ['Linked List', 'Recursion'],     difficulty: 'Easy',   acceptance: '62.3%' },
  { id: 10, title: 'Maximum Subarray',                tags: ['Array', 'DP'],                  difficulty: 'Medium', acceptance: '50.1%' },
  { id: 11, title: 'Climbing Stairs',                 tags: ['DP', 'Math'],                   difficulty: 'Easy',   acceptance: '52.8%' },
  { id: 12, title: 'Binary Tree Inorder Traversal',   tags: ['Tree', 'DFS', 'Stack'],         difficulty: 'Easy',   acceptance: '74.2%' },
  { id: 13, title: 'Symmetric Tree',                  tags: ['Tree', 'BFS', 'DFS'],           difficulty: 'Easy',   acceptance: '55.6%' },
  { id: 14, title: 'Maximum Depth of Binary Tree',    tags: ['Tree', 'DFS'],                  difficulty: 'Easy',   acceptance: '74.8%' },
  { id: 15, title: 'Best Time to Buy and Sell Stock', tags: ['Array', 'DP'],                  difficulty: 'Easy',   acceptance: '54.3%' },
  { id: 16, title: 'Number of Islands',               tags: ['BFS', 'DFS', 'Grid'],           difficulty: 'Medium', acceptance: '58.7%' },
  { id: 17, title: 'Coin Change',                     tags: ['DP', 'BFS'],                    difficulty: 'Medium', acceptance: '43.2%' },
  { id: 18, title: 'Word Break',                      tags: ['DP', 'Trie'],                   difficulty: 'Medium', acceptance: '47.1%' },
  { id: 19, title: 'Longest Increasing Subsequence',  tags: ['DP', 'Binary Search'],          difficulty: 'Medium', acceptance: '54.6%' },
  { id: 20, title: 'Trapping Rain Water',             tags: ['Array', 'Two Pointers', 'Stack'],difficulty: 'Hard',  acceptance: '60.2%' },
  { id: 21, title: 'Merge K Sorted Lists',            tags: ['Linked List', 'Heap'],          difficulty: 'Hard',   acceptance: '51.4%' },
  { id: 22, title: 'Edit Distance',                   tags: ['DP', 'String'],                 difficulty: 'Hard',   acceptance: '55.8%' },
  { id: 23, title: 'Regular Expression Matching',     tags: ['DP', 'Recursion'],              difficulty: 'Hard',   acceptance: '28.3%' },
  { id: 24, title: 'Valid Sudoku',                    tags: ['Array', 'Hash Map'],            difficulty: 'Medium', acceptance: '58.6%' },
  { id: 25, title: 'Rotate Image',                    tags: ['Array', 'Matrix'],              difficulty: 'Medium', acceptance: '72.1%' },
]

const DIFF_COLORS = { Easy: 'easy', Medium: 'medium', Hard: 'hard' }

const TOPICS = ['Array', 'String', 'Hash Map', 'DP', 'Linked List', 'Tree', 'BFS', 'DFS', 'Stack', 'Sliding Window', 'Binary Search', 'Math', 'Two Pointers', 'Recursion', 'Heap', 'Matrix']

export default function Dashboard() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [search, setSearch]         = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [activeTopic, setActiveTopic] = useState(null)
  const [user, setUser]             = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const filtered = PROBLEMS.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    const matchDiff   = difficulty === 'All' || p.difficulty === difficulty
    const matchTopic  = !activeTopic || p.tags.includes(activeTopic)
    return matchSearch && matchDiff && matchTopic
  })

  const counts = {
    easy:   PROBLEMS.filter(p => p.difficulty === 'Easy').length,
    medium: PROBLEMS.filter(p => p.difficulty === 'Medium').length,
    hard:   PROBLEMS.filter(p => p.difficulty === 'Hard').length,
  }

  return (
    <div className="dash-root">

      {/* ── TOP NAV ── */}
      <header className="dash-nav">
        <div className="dash-nav-inner">
          <Link to="/" className="dash-logo">
            <img src="/logo.svg" alt="InfinityCode" />
            <span>InfinityCode</span>
          </Link>
          <nav className="dash-nav-links">
            <Link to="/problems" className="active">Problems</Link>
            <Link to="/contests">Contests</Link>
            <Link to="/roadmap">Roadmap</Link>
          </nav>
          <div className="dash-nav-right">
            {/* Theme toggle */}
            <button className="dash-theme-toggle" onClick={toggleTheme} title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Profile dropdown */}
            <div className="profile-wrap" ref={profileRef}>
              <button
                className="dash-username-btn"
                onClick={() => setProfileOpen(o => !o)}
              >
                <span className="dash-avatar-sm">{(user?.username?.[0] || 'U').toUpperCase()}</span>
                <span className="dash-username">{user?.username || 'Coder'}</span>
                <span className="caret">{profileOpen ? '▲' : '▼'}</span>
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  {/* Header — click navigates to /profile */}
                  <Link to="/profile" className="pd-header pd-header-link" onClick={() => setProfileOpen(false)}>
                    <div className="pd-avatar-circle">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="pd-avatar-icon">
                        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                      </svg>
                    </div>
                    <div className="pd-header-info">
                      <p className="pd-name">{user?.username || 'Coder'}</p>
                      <p className="pd-premium">Access all features with our<br/>Premium subscription!</p>
                    </div>
                  </Link>

                  {/* Feature grid */}
                  <div className="pd-feature-grid">
                    <button className="pd-feat-btn">
                      <span className="pd-feat-icon lists">📋</span>
                      <span>My Lists</span>
                    </button>
                    <button className="pd-feat-btn">
                      <span className="pd-feat-icon notebook">📘</span>
                      <span>Notebook</span>
                    </button>
                    <button className="pd-feat-btn">
                      <span className="pd-feat-icon progress">📊</span>
                      <span>Progress</span>
                    </button>
                    <button className="pd-feat-btn">
                      <span className="pd-feat-icon points">🪙</span>
                      <span>Points</span>
                    </button>
                  </div>

                  {/* Menu items */}
                  <div className="pd-menu">
                    <Link to="/profile" className="pd-menu-item" onClick={() => setProfileOpen(false)} style={{ textDecoration: 'none' }}>
                      <span className="pd-menu-icon">👤</span>
                      <span>View Profile</span>
                    </Link>
                    <button className="pd-menu-item">
                      <span className="pd-menu-icon">🧪</span>
                      <span>Try New Features</span>
                    </button>
                    <button className="pd-menu-item">
                      <span className="pd-menu-icon">🗒️</span>
                      <span>Orders</span>
                    </button>
                    <button className="pd-menu-item">
                      <span className="pd-menu-icon">💻</span>
                      <span>My Playgrounds</span>
                    </button>
                    <button className="pd-menu-item">
                      <span className="pd-menu-icon">⚙️</span>
                      <span>Settings</span>
                    </button>
                    <button className="pd-menu-item pd-menu-item--arrow">
                      <span className="pd-menu-icon">🌙</span>
                      <span>Appearance</span>
                      <span className="pd-menu-arrow">›</span>
                    </button>
                    <button className="pd-menu-item pd-signout" onClick={handleLogout}>
                      <span className="pd-menu-icon">↪️</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="dash-body">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="dash-sidebar">
          <div className="sidebar-section">
            <p className="sidebar-label">Difficulty</p>
            {['All', 'Easy', 'Medium', 'Hard'].map(d => (
              <button
                key={d}
                className={`sidebar-btn ${difficulty === d ? 'selected' : ''} ${d !== 'All' ? DIFF_COLORS[d] : ''}`}
                onClick={() => setDifficulty(d)}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="sidebar-section">
            <p className="sidebar-label">Topics</p>
            <div className="topic-list">
              {TOPICS.map(t => (
                <button
                  key={t}
                  className={`topic-tag ${activeTopic === t ? 'selected' : ''}`}
                  onClick={() => setActiveTopic(activeTopic === t ? null : t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="dash-main">
          {/* Search + filters bar */}
          <div className="dash-toolbar">
            <input
              className="dash-search"
              placeholder="🔍  Search problems..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="diff-tabs">
              {['All', 'Easy', 'Medium', 'Hard'].map(d => (
                <button
                  key={d}
                  className={`diff-tab ${difficulty === d ? 'active' : ''} ${d !== 'All' ? `diff-tab-${d.toLowerCase()}` : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                  {d !== 'All' && <span className="diff-count">{counts[d.toLowerCase()]}</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="prob-table-wrap">
            <table className="prob-table">
              <thead>
                <tr>
                  <th className="col-num">#</th>
                  <th className="col-title">Title</th>
                  <th className="col-tags">Tags</th>
                  <th className="col-diff">Difficulty</th>
                  <th className="col-acc">Acceptance</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="no-results">No problems found</td></tr>
                ) : filtered.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? 'row-even' : 'row-odd'}>
                    <td className="col-num">{p.id}</td>
                    <td className="col-title">
                      <Link to={`/problems/${p.id}`} className="prob-link">{p.title}</Link>
                    </td>
                    <td className="col-tags">
                      {p.tags.map(tag => (
                        <span
                          key={tag}
                          className={`tag ${activeTopic === tag ? 'tag-active' : ''}`}
                          onClick={() => setActiveTopic(activeTopic === tag ? null : tag)}
                        >
                          {tag}
                        </span>
                      ))}
                    </td>
                    <td className="col-diff">
                      <span className={`badge ${DIFF_COLORS[p.difficulty]}`}>{p.difficulty}</span>
                    </td>
                    <td className="col-acc">{p.acceptance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>

        {/* ── RIGHT SIDEBAR ── */}
        <aside className="dash-right">
          {/* Contest card */}
          <div className="right-card">
            <p className="right-card-title">🏆 Upcoming Contest</p>
            <p className="contest-name">InfinityCode Weekly #1</p>
            <p className="contest-time">Starts in 2 days</p>
            <Link to="/contests" className="btn-contest">Register Now</Link>
          </div>

          {/* Progress card */}
          <div className="right-card">
            <p className="right-card-title">📊 Problem Progress</p>
            <div className="progress-row">
              <span className="pr-label easy">Easy</span>
              <div className="pr-bar-wrap"><div className="pr-bar" style={{ width: '0%', background: '#10b981' }} /></div>
              <span className="pr-frac">0 / {counts.easy}</span>
            </div>
            <div className="progress-row">
              <span className="pr-label medium">Medium</span>
              <div className="pr-bar-wrap"><div className="pr-bar" style={{ width: '0%', background: '#f59e0b' }} /></div>
              <span className="pr-frac">0 / {counts.medium}</span>
            </div>
            <div className="progress-row">
              <span className="pr-label hard">Hard</span>
              <div className="pr-bar-wrap"><div className="pr-bar" style={{ width: '0%', background: '#ef4444' }} /></div>
              <span className="pr-frac">0 / {counts.hard}</span>
            </div>
          </div>
        </aside>

      </div>
    </div>
  )
}
