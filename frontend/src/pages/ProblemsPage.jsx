import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import './ProblemsPage.css'

const TOPICS = ['Array','String','DP','Graph','Tree','Binary Search','Greedy','Stack','Queue','Hash Map','Heap','Linked List','Math','Two Pointers','BFS','DFS','Backtracking','Bit Manipulation','Recursion','Sliding Window','Matrix','Trie','Sorting','Design']

const LIMIT = 20
const API_BASE = '/api'

/* ── Admin: Inline Add-Problem Form ── */
function AdminAddProblem({ onCreated }) {
  const blank = {
    title: '', description: '', difficulty: 'Easy',
    tags: '', inputFormat: '', outputFormat: '', constraints: '',
    timeLimit: 2000, memoryLimit: 256, points: 100,
    examples: '', testCases: '', hints: '', companies: ''
  }
  const [open, setOpen]       = useState(false)
  const [form, setForm]       = useState(blank)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.description.trim()) return setError('Title and description are required')
    setSaving(true); setError(''); setSuccess('')
    try {
      const token = localStorage.getItem('token')
      const payload = {
        ...form,
        tags:      form.tags.split(',').map(t => t.trim()).filter(Boolean),
        hints:     form.hints.split(',').map(t => t.trim()).filter(Boolean),
        companies: form.companies.split(',').map(t => t.trim()).filter(Boolean),
        examples:  form.examples.trim() ? JSON.parse(form.examples) : [],
        testCases: form.testCases.trim() ? JSON.parse(form.testCases) : [],
      }
      const res = await fetch('/api/admin/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      }).then(r => r.json())
      if (res.success) {
        setSuccess(`✅ "${form.title}" added successfully!`)
        setForm(blank)
        onCreated()
        setTimeout(() => setSuccess(''), 4000)
      } else { setError(res.message || 'Failed to create problem') }
    } catch (e) { setError(e.message || 'Parse error — check JSON fields') }
    setSaving(false)
  }

  return (
    <div className="pp-admin-add">
      <button className="pp-admin-toggle" onClick={() => { setOpen(o => !o); setError(''); setSuccess('') }}>
        <span className="pp-admin-toggle-icon">{open ? '▼' : '▶'}</span>
        <span>🛡️ Admin: Add New Problem Statement</span>
      </button>

      {success && <div className="pp-admin-success">{success}</div>}

      {open && (
        <div className="pp-admin-form">
          {error && <div className="pp-admin-error">{error}</div>}

          {/* Row 1: Title + Difficulty + Points */}
          <div className="pp-af-row">
            <div className="pp-af-group pp-af-grow">
              <label>Title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Two Sum" />
            </div>
            <div className="pp-af-group pp-af-sm">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
            <div className="pp-af-group pp-af-sm">
              <label>Points</label>
              <input type="number" value={form.points} onChange={e => set('points', Number(e.target.value))} />
            </div>
          </div>

          {/* Row 2: Description */}
          <div className="pp-af-group">
            <label>Description * <span className="pp-af-hint">(Markdown supported)</span></label>
            <textarea rows={4} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the problem statement…" />
          </div>

          {/* Row 3: Input/Output Format */}
          <div className="pp-af-row">
            <div className="pp-af-group pp-af-grow">
              <label>Input Format</label>
              <textarea rows={2} value={form.inputFormat} onChange={e => set('inputFormat', e.target.value)} placeholder="Description of input…" />
            </div>
            <div className="pp-af-group pp-af-grow">
              <label>Output Format</label>
              <textarea rows={2} value={form.outputFormat} onChange={e => set('outputFormat', e.target.value)} placeholder="Description of output…" />
            </div>
          </div>

          {/* Row 4: Constraints + Tags + Limits */}
          <div className="pp-af-row">
            <div className="pp-af-group pp-af-sm">
              <label>Time (ms)</label>
              <input type="number" value={form.timeLimit} onChange={e => set('timeLimit', Number(e.target.value))} />
            </div>
            <div className="pp-af-group pp-af-sm">
              <label>Memory (MB)</label>
              <input type="number" value={form.memoryLimit} onChange={e => set('memoryLimit', Number(e.target.value))} />
            </div>
            <div className="pp-af-group pp-af-grow">
              <label>Tags <span className="pp-af-hint">(comma-separated)</span></label>
              <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="array, hash-map, two-pointer" />
            </div>
          </div>

          {/* Row 5: Constraints */}
          <div className="pp-af-group">
            <label>Constraints</label>
            <textarea rows={2} value={form.constraints} onChange={e => set('constraints', e.target.value)} placeholder="e.g. 1 ≤ n ≤ 10^5" />
          </div>

          {/* Row 6: Companies + Hints */}
          <div className="pp-af-row">
            <div className="pp-af-group pp-af-grow">
              <label>Companies <span className="pp-af-hint">(comma-separated)</span></label>
              <input value={form.companies} onChange={e => set('companies', e.target.value)} placeholder="Google, Meta, Amazon" />
            </div>
            <div className="pp-af-group pp-af-grow">
              <label>Hints <span className="pp-af-hint">(comma-separated)</span></label>
              <input value={form.hints} onChange={e => set('hints', e.target.value)} placeholder="Think about using a HashMap" />
            </div>
          </div>

          {/* Row 7: Examples + Test Cases */}
          <div className="pp-af-row">
            <div className="pp-af-group pp-af-grow">
              <label>Examples <span className="pp-af-hint">(JSON array, optional)</span></label>
              <textarea rows={3} value={form.examples} onChange={e => set('examples', e.target.value)}
                placeholder={'[{"input":"[2,7]\\n9","output":"[0,1]"}]'} />
            </div>
            <div className="pp-af-group pp-af-grow">
              <label>Test Cases <span className="pp-af-hint">(JSON array, optional)</span></label>
              <textarea rows={3} value={form.testCases} onChange={e => set('testCases', e.target.value)}
                placeholder={'[{"input":"[3,2,4]\\n6","expectedOutput":"[1,2]"}]'} />
            </div>
          </div>

          {/* Actions */}
          <div className="pp-af-actions">
            <button className="pp-af-reset" onClick={() => { setForm(blank); setError('') }}>Reset</button>
            <button className="pp-af-submit" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Creating…' : '💡 Create Problem'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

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
  const [difficultyCounts, setDifficultyCounts] = useState({ Easy: 0, Medium: 0, Hard: 0 })
  const [refreshKey, setRefreshKey]   = useState(0)

  // Check if current user is admin — decode JWT synchronously, then async fallback
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}')
      if (u?.role === 'admin') return true
      const token = localStorage.getItem('token')
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]))
        if (payload?.role === 'admin') return true
      }
    } catch {}
    return false
  })
  useEffect(() => {
    if (isAdmin) return  // already detected
    const token = localStorage.getItem('token')
    if (!token) return
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(j => {
        const role = j?.data?.role || j?.data?.user?.role || j?.user?.role
        if (role === 'admin') {
          setIsAdmin(true)
          try {
            const stored = JSON.parse(localStorage.getItem('user') || '{}')
            localStorage.setItem('user', JSON.stringify({ ...stored, role: 'admin' }))
          } catch {}
        }
      }).catch(() => {})
  }, [])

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
        if (json.difficultyCounts) setDifficultyCounts(json.difficultyCounts)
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
  }, [page, search, difficulty, activeTopic, refreshKey])

  const trendingTopics = ['Array', 'DP', 'Graph', 'Binary Search', 'Tree']

  const EASY_TOTAL   = difficultyCounts.Easy
  const MEDIUM_TOTAL = difficultyCounts.Medium
  const HARD_TOTAL   = difficultyCounts.Hard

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
          {/* Admin: inline add problem form */}
          {isAdmin && <AdminAddProblem onCreated={() => { setPage(1); setRefreshKey(k => k + 1) }} />}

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
            <h4 className="pp-card-title">🏆 Upcoming Contest</h4>
            <div className="pp-contest-item">
              <div className="pp-contest-name">Weekly Contest 384</div>
              <div className="pp-contest-time">Starts in 2d 14h 32m</div>
              <div className="pp-contest-info">4 problems · 90 minutes</div>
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
            <h4 className="pp-card-title">📊 Problem Progress</h4>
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
            <h4 className="pp-card-title">🔥 Trending Topics</h4>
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
