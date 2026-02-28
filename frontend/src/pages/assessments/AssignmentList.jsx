import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppNavbar from '../../components/AppNavbar'
import { useTheme } from '../../context/ThemeContext'
import './AssignmentList.css'

const LANG_META = {
  java:       { label: 'Java',       icon: '☕', color: '#f97316' },
  cpp:        { label: 'C++',        icon: '⚙️', color: '#60a5fa' },
  python:     { label: 'Python',     icon: '🐍', color: '#facc15' },
  javascript: { label: 'JavaScript', icon: '🟨', color: '#fbbf24' },
  cs:         { label: 'Core CS',    icon: '🖥️', color: '#a78bfa' },
  aptitude:   { label: 'Aptitude',   icon: '🧮', color: '#34d399' },
  general:    { label: 'General',    icon: '📚', color: '#94a3b8' },
}

const DIFF_COLOR = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

const authGet = path =>
  fetch('/api' + path, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    .then(r => r.json())

export default function AssignmentList() {
  const { language }  = useParams()
  const { theme }     = useTheme()
  const navigate      = useNavigate()
  const meta          = LANG_META[language] || { label: language, icon: '📝', color: '#a78bfa' }

  const [assignments, setAssignments] = useState([])
  const [myResults,   setMyResults]   = useState({})
  const [filter,      setFilter]      = useState('All')
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    setLoading(true)
    authGet(`/assessments?language=${language}`).then(r => {
      if (r.success) setAssignments(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [language])

  // Fetch results for each
  useEffect(() => {
    assignments.forEach(a => {
      authGet(`/assessments/${a.id}/result`).then(r => {
        // getMyResult now returns { success, result, assessment }
        const resultRow = r.result ?? r.data   // backwards compat
        if (r.success && resultRow)
          setMyResults(p => ({ ...p, [a.id]: resultRow }))
      }).catch(() => {})
    })
  }, [assignments])

  const filtered = filter === 'All' ? assignments : assignments.filter(a => a.difficulty === filter)

  return (
    <div className="al-root" data-theme={theme}>
      <AppNavbar />

      {/* ── Header ── */}
      <div className="al-header" style={{ '--lang-color': meta.color }}>
        <button className="al-back" onClick={() => navigate('/assessments')}>← Back</button>
        <div className="al-header-inner">
          <span className="al-lang-icon">{meta.icon}</span>
          <div>
            <h1 className="al-title" style={{ color: meta.color }}>{meta.label} Assignments</h1>
            <p className="al-subtitle">{assignments.length} assessment{assignments.length !== 1 ? 's' : ''} available</p>
          </div>
        </div>
      </div>

      <div className="al-container">
        {/* ── Filters ── */}
        <div className="al-filter-row">
          {['All', 'Easy', 'Medium', 'Hard'].map(d => (
            <button
              key={d}
              className={`al-filter-btn${filter === d ? ' active' : ''}`}
              style={filter === d && d !== 'All' ? { borderColor: DIFF_COLOR[d], color: DIFF_COLOR[d], background: DIFF_COLOR[d] + '15' } : {}}
              onClick={() => setFilter(d)}
            >{d}</button>
          ))}
        </div>

        {loading ? (
          <div className="al-loading">Loading assignments…</div>
        ) : filtered.length === 0 ? (
          <div className="al-empty">
            <span className="al-empty-icon">{meta.icon}</span>
            <p>No {filter !== 'All' ? filter.toLowerCase() + ' ' : ''}{meta.label} assignments yet.<br/>Check back soon or ask an instructor!</p>
            <button className="al-back-btn" onClick={() => navigate('/assessments')}>← Browse Other Categories</button>
          </div>
        ) : (
          <div className="al-grid">
            {filtered.map(a => {
              const result = myResults[a.id]
              const started = new Date(a.startTime)
              const ended   = a.endTime ? new Date(a.endTime) : null
              const now     = new Date()
              const available = !a.startTime || now >= started
              const expired   = ended && now > ended

              return (
                <div key={a.id} className={`al-card${result ? ' al-card--done' : ''}${expired ? ' al-card--expired' : ''}`}>
                  {/* Difficulty badge */}
                  <div className="al-card-top">
                    <span className="al-diff" style={{ color: DIFF_COLOR[a.difficulty], background: DIFF_COLOR[a.difficulty] + '18' }}>
                      {a.difficulty}
                    </span>
                    {result && (
                      <span className={`al-status-badge ${result.passed ? 'pass' : 'fail'}`}>
                        {result.passed ? '✅ Passed' : '❌ Failed'}
                      </span>
                    )}
                    {result?.rank && (
                      <span className="al-rank-badge">Rank {result.rank}</span>
                    )}
                    {expired && !result && (
                      <span className="al-status-badge expired">⏰ Expired</span>
                    )}
                  </div>

                  <h3 className="al-card-title">{a.title}</h3>
                  {a.description && <p className="al-card-desc">{a.description}</p>}

                  {/* Stats row */}
                  <div className="al-meta">
                    <span>⏱ {a.duration} min</span>
                    <span>📝 {a.questionCount || '?'} Qs</span>
                    <span>🎯 {a.totalMarks} marks</span>
                    <span>✔ Pass: {a.passingMarks}</span>
                  </div>

                  {/* Progress bar if attempted */}
                  {result && (
                    <div className="al-score-bar">
                      <div className="al-score-bar-fill" style={{
                        width: `${result.percentage ?? Math.round((result.score / a.totalMarks) * 100)}%`,
                        background: result.passed ? '#10b981' : '#ef4444'
                      }} />
                    </div>
                  )}

                  {result ? (
                    <div className="al-done-row">
                      <span className={`al-done-score ${result.passed ? 'pass' : 'fail'}`}>
                        {result.score}/{a.totalMarks} ({result.percentage ?? Math.round((result.score / a.totalMarks) * 100)}%)
                      </span>
                      <button className="al-result-btn" onClick={() => navigate(`/assessments/result/${a.id}`)}>
                        View Result →
                      </button>
                    </div>
                  ) : (
                    <button
                      className="al-start-btn"
                      style={{ background: available && !expired ? `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)` : undefined }}
                      disabled={!available || !!expired}
                      onClick={() => navigate(`/assessments/test/${a.id}`)}
                    >
                      {!available ? `Starts ${started.toLocaleDateString()}` : expired ? 'Expired' : `Start Test →`}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
