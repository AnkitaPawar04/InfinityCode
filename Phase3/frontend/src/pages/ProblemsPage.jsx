import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import './ProblemsPage.css'

const TOPICS = ['Array','String','DP','Graph','Tree','Binary Search','Greedy','Stack','Queue','Hash Map','Heap','Linked List','Math','Two Pointers','BFS','DFS','Backtracking','Bit Manipulation','Recursion','Sliding Window','Matrix','Trie','Sorting','Design']

const LIMIT = 20
const API_BASE = '/api'

export default function ProblemsPage() {
  const navigate = useNavigate()

  // Filter state
  const [search, setSearch]           = useState('')
  const [difficulty, setDifficulty]   = useState('All')
  const [activeTopic, setActiveTopic] = useState(null)
  const [page, setPage]               = useState(1)

  // API state
  const [problems, setProblems]       = useState([])
  const [total, setTotal]             = useState(0)
  const [totalPages, setTotalPages]   = useState(1)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)

  // Fetch problems from API whenever filters change
  useEffect(() => { setPage(1) }, [search, difficulty, activeTopic])

  // Fetch problems from API
  useEffect(() => {
    const controller = new AbortController()
    const fetchProblems = async () => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          page,
          limit: LIMIT,
          ...(difficulty !== 'All' && { difficulty }),
          ...(search.trim()       && { search: search.trim() }),
          ...(activeTopic         && { tags: activeTopic }),
        })
        const res = await fetch(`${API_BASE}/problems?${params}`, { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        setProblems(json.data || [])
        setTotal(json.total || 0)
        setTotalPages(json.totalPages || 1)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Failed to load problems. Is the backend running?')
          setProblems([])
        }
      } finally {
        setLoading(false)
      }
    }
    fetchProblems()
    return () => controller.abort()
  }, [page, search, difficulty, activeTopic])

  const trendingTopics = ['Array', 'DP', 'Graph', 'Binary Search', 'Tree']

  // Right sidebar stats â€” fixed from seeder (40 Easy / 40 Medium / 20 Hard)
  const EASY_TOTAL   = 40
  const MEDIUM_TOTAL = 40
  const HARD_TOTAL   = 20

  return (
    <div className="pp-root">
            <AppNavbar />


      {/* â”€â”€ BODY â”€â”€ */}
      <div className="pp-body">

        {/* LEFT SIDEBAR */}
        <aside className="pp-sidebar">
          <div className="pp-sidebar-section">
            <h3 className="pp-sidebar-title">Library</h3>

            <div className="pp-filter-group">
              <p className="pp-filter-label">Difficulty</p>
              {['All', 'Easy', 'Medium', 'Hard'].map(d => (
                <button
                  key={d}
                  className={`pp-filter-btn ${difficulty === d ? 'active' : ''} ${d.toLowerCase()}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="pp-filter-group">
              <p className="pp-filter-label">Topics</p>
              <div className="pp-topics-list">
                {TOPICS.map(t => (
                  <button
                    key={t}
                    className={`pp-topic-btn ${activeTopic === t ? 'active' : ''}`}
                    onClick={() => setActiveTopic(activeTopic === t ? null : t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER MAIN */}
        <main className="pp-main">
          {/* Search + pills */}
          <div className="pp-search-bar">
            <span className="pp-search-icon">ðŸ”</span>
            <input
              className="pp-search-input"
              placeholder="Search problems..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="pp-search-clear" onClick={() => setSearch('')}>âœ•</button>
            )}
          </div>

          <div className="pp-pills">
            {['All Topics', 'Algorithms', 'Database', 'Shell', 'Concurrency'].map(pill => (
              <button
                key={pill}
                className={`pp-pill ${pill === 'All Topics' && !activeTopic ? 'active' : ''}`}
                onClick={() => { if (pill === 'All Topics') setActiveTopic(null) }}
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Stats row */}
          <div className="pp-stats-row">
            <span className="pp-stat-badge easy">{EASY_TOTAL} Easy</span>
            <span className="pp-stat-badge medium">{MEDIUM_TOTAL} Medium</span>
            <span className="pp-stat-badge hard">{HARD_TOTAL} Hard</span>
            <span className="pp-stat-total">{total} problem{total !== 1 ? 's' : ''} found</span>
          </div>

          {/* Table */}
          <div className="pp-table-wrap">
            {loading ? (
              <div className="pp-loading">Loading problemsâ€¦</div>
            ) : error ? (
              <div className="pp-error">{error}</div>
            ) : (
              <table className="pp-table">
                <thead>
                  <tr>
                    <th className="pp-th pp-th-num">#</th>
                    <th className="pp-th">Title</th>
                    <th className="pp-th pp-th-tags">Tags</th>
                    <th className="pp-th pp-th-diff">Difficulty</th>
                    <th className="pp-th pp-th-acc">Acceptance</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.length === 0 ? (
                    <tr><td colSpan={5} className="pp-empty">No problems match your filters.</td></tr>
                  ) : problems.map((p, idx) => (
                    <tr key={p.id} className="pp-row" onClick={() => navigate(`/problems/${p.id}`)} style={{ cursor: 'pointer' }}>
                      <td className="pp-td pp-td-num">{(page - 1) * LIMIT + idx + 1}</td>
                      <td className="pp-td pp-td-title">
                        <span className="pp-problem-title pp-problem-link">{p.title}</span>
                      </td>
                      <td className="pp-td pp-td-tags">
                        <div className="pp-tag-list">
                          {(p.tags || []).slice(0, 2).map(tag => (
                            <span key={tag} className="pp-tag" onClick={e => { e.stopPropagation(); setActiveTopic(tag); }}>{tag}</span>
                          ))}
                        </div>
                      </td>
                      <td className="pp-td pp-td-diff">
                        <span className={`pp-diff-badge ${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                      </td>
                      <td className="pp-td pp-td-acc">{p.acceptanceRate != null ? `${p.acceptanceRate.toFixed(1)}%` : 'â€”'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pp-pagination">
              <button className="pp-pg-btn" onClick={() => setPage(1)} disabled={page === 1}>Â«</button>
              <button className="pp-pg-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>â€¹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
                .reduce((acc, n, idx, arr) => {
                  if (idx > 0 && n - arr[idx - 1] > 1) acc.push('â€¦')
                  acc.push(n)
                  return acc
                }, [])
                .map((n, i) => n === 'â€¦'
                  ? <span key={`e${i}`} className="pp-pg-ellipsis">â€¦</span>
                  : <button key={n} className={`pp-pg-btn ${page === n ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>
                )
              }
              <button className="pp-pg-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>â€º</button>
              <button className="pp-pg-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>Â»</button>
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="pp-right">

          {/* Upcoming Contest */}
          <div className="pp-card">
            <h4 className="pp-card-title">ðŸ† Upcoming Contest</h4>
            <div className="pp-contest-item">
              <div className="pp-contest-name">Weekly Contest 384</div>
              <div className="pp-contest-time">Starts in 2d 14h 32m</div>
              <div className="pp-contest-info">4 problems Â· 90 minutes</div>
              <button className="pp-contest-btn">Register</button>
            </div>
            <div className="pp-contest-item pp-contest-item--sm">
              <div className="pp-contest-name">Biweekly Contest 122</div>
              <div className="pp-contest-time">Starts in 5d 8h 10m</div>
              <button className="pp-contest-btn pp-contest-btn--outline">Register</button>
            </div>
          </div>

          {/* Problem Progress */}
          <div className="pp-card">
            <h4 className="pp-card-title">ðŸ“Š Problem Progress</h4>
            <div className="pp-progress-list">
              {[
                { label: 'Easy',   solved: 8, total: EASY_TOTAL,   cls: 'easy'   },
                { label: 'Medium', solved: 5, total: MEDIUM_TOTAL, cls: 'medium' },
                { label: 'Hard',   solved: 2, total: HARD_TOTAL,   cls: 'hard'   },
              ].map(({ label, solved, total: t, cls }) => (
                <div key={label} className="pp-prog-row">
                  <div className="pp-prog-header">
                    <span className={`pp-prog-label ${cls}`}>{label}</span>
                    <span className="pp-prog-nums">{solved}<span className="pp-prog-total">/{t}</span></span>
                  </div>
                  <div className="pp-prog-bar-wrap">
                    <div className={`pp-prog-bar ${cls}`} style={{ width: `${(solved / t) * 100}%` }} />
                  </div>
                </div>
              ))}
              <div className="pp-prog-summary">
                <span className="pp-prog-summary-val">15</span>
                <span className="pp-prog-summary-lbl"> / {EASY_TOTAL + MEDIUM_TOTAL + HARD_TOTAL} solved</span>
              </div>
            </div>
          </div>

          {/* Trending Topics */}
          <div className="pp-card">
            <h4 className="pp-card-title">ðŸ”¥ Trending Topics</h4>
            <div className="pp-trending-list">
              {trendingTopics.map((t, i) => (
                <button
                  key={t}
                  className={`pp-trending-item ${activeTopic === t ? 'active' : ''}`}
                  onClick={() => setActiveTopic(activeTopic === t ? null : t)}
                >
                  <span className="pp-trending-rank">#{i + 1}</span>
                  <span className="pp-trending-name">{t}</span>
                </button>
              ))}
            </div>
          </div>

        </aside>
      </div>
    </div>
  )
}
