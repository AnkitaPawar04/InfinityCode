import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import './Dashboard.css'

const DIFF_COLORS = { Easy: 'easy', Medium: 'medium', Hard: 'hard' }

const TOPICS = ['Array', 'String', 'Hash Map', 'DP', 'Linked List', 'Tree', 'BFS', 'DFS', 'Stack', 'Sliding Window', 'Binary Search', 'Math', 'Two Pointers', 'Recursion', 'Heap', 'Matrix']

export default function Dashboard() {
  const [search, setSearch]         = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [activeTopic, setActiveTopic] = useState(null)
  const [problems, setProblems]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [fetchError, setFetchError]     = useState(null)

  useEffect(() => {
    setLoading(true)
    fetch('/api/problems?limit=100&page=1')
      .then(r => r.json())
      .then(json => {
        const arr = json.data || []
        // shuffle so problems appear in random order
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        setProblems(arr)
        setLoading(false)
      })
      .catch(() => {
        setFetchError('Failed to load problems')
        setLoading(false)
      })
  }, [])

  const filtered = problems.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    const matchDiff   = difficulty === 'All' || p.difficulty === difficulty
    const matchTopic  = !activeTopic || (p.tags || []).includes(activeTopic)
    return matchSearch && matchDiff && matchTopic
  })

  const counts = {
    easy:   problems.filter(p => p.difficulty === 'Easy').length,
    medium: problems.filter(p => p.difficulty === 'Medium').length,
    hard:   problems.filter(p => p.difficulty === 'Hard').length,
  }

  return (
    <div className="dash-root">

      <AppNavbar />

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
            {loading ? (
              <div className="no-results" style={{ padding: '2rem', textAlign: 'center' }}>Loading problems...</div>
            ) : fetchError ? (
              <div className="no-results" style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>{fetchError}</div>
            ) : (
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
                    <td className="col-num">{i + 1}</td>
                    <td className="col-title">
                      <Link to={`/problems/${p.id}`} className="prob-link">{p.title}</Link>
                    </td>
                    <td className="col-tags">
                      {(p.tags || []).map(tag => (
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
                    <td className="col-acc">
                      {typeof p.acceptanceRate === 'number' ? p.acceptanceRate.toFixed(1) + '%' : p.acceptanceRate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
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
