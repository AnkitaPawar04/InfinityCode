import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppNavbar from '../../components/AppNavbar'
import { useTheme } from '../../context/ThemeContext'
import './AssessmentPage.css'

const API_BASE = '/api'
const authGet  = path => fetch(API_BASE + path, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(r => r.json())
const authPost = (path, body) => fetch(API_BASE + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
  body: JSON.stringify(body)
}).then(r => r.json())

const DIFF_COLOR  = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

/* ─────────────────────────────────────────────
   Assessment List Page  →  /assessments
───────────────────────────────────────────── */
export function AssessmentListPage() {
  const { theme } = useTheme()
  const navigate  = useNavigate()
  const [assessments, setAssessments] = useState([])
  const [myResults,   setMyResults]   = useState({})
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('All')

  useEffect(() => {
    setLoading(true)
    authGet('/assessments').then(r => {
      if (r.success) setAssessments(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  // Fetch my results so we can show "attempted" state
  useEffect(() => {
    assessments.forEach(a => {
      authGet(`/assessments/${a.id}/result`).then(r => {
        if (r.success && r.data) {
          setMyResults(p => ({ ...p, [a.id]: r.data }))
        }
      }).catch(() => {})
    })
  }, [assessments])

  const filtered = filter === 'All' ? assessments : assessments.filter(a => a.difficulty === filter)

  return (
    <div className="asp-root" data-theme={theme}>
      <AppNavbar />
      <div className="asp-hero">
        <h1>📝 Assessments</h1>
        <p>Test your skills with timed MCQ assessments created by our instructors.</p>
      </div>

      <div className="asp-container">
        {/* Filter */}
        <div className="asp-filter-row">
          {['All', 'Easy', 'Medium', 'Hard'].map(d => (
            <button
              key={d}
              className={`asp-filter-btn${filter === d ? ' active' : ''}`}
              style={filter === d && d !== 'All' ? { borderColor: DIFF_COLOR[d], color: DIFF_COLOR[d] } : {}}
              onClick={() => setFilter(d)}
            >{d}</button>
          ))}
          <span className="asp-count">{filtered.length} assessment{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="asp-loading">Loading assessments…</div>
        ) : filtered.length === 0 ? (
          <div className="asp-empty">
            <div>📋</div>
            <p>No assessments available yet.</p>
          </div>
        ) : (
          <div className="asp-grid">
            {filtered.map(a => {
              const result = myResults[a.id]
              return (
                <div key={a.id} className={`asp-card${result ? ' asp-card--done' : ''}`}>
                  <div className="asp-card-header">
                    <span className="asp-diff" style={{ color: DIFF_COLOR[a.difficulty] }}>
                      {a.difficulty}
                    </span>
                    {result && (
                      <span className={`asp-result-badge ${result.passed ? 'pass' : 'fail'}`}>
                        {result.passed ? '✅ Passed' : '❌ Failed'}
                      </span>
                    )}
                  </div>

                  <h3 className="asp-card-title">{a.title}</h3>
                  {a.description && <p className="asp-card-desc">{a.description}</p>}

                  <div className="asp-card-meta">
                    <span>⏱ {a.duration} min</span>
                    <span>📝 {a.questionCount} questions</span>
                    <span>🎯 {a.totalMarks} marks</span>
                    <span>✔ Pass: {a.passingMarks}</span>
                  </div>

                  {result ? (
                    <div className="asp-already">
                      <div className="asp-score-line">
                        <span>Your Score:</span>
                        <span className={`asp-score-val ${result.passed ? 'pass' : 'fail'}`}>
                          {result.score} / {a.totalMarks}
                        </span>
                      </div>
                      <button className="asp-view-btn" onClick={() => navigate(`/assessments/${a.id}/result`)}>
                        View Result
                      </button>
                    </div>
                  ) : (
                    <button className="asp-start-btn" onClick={() => navigate(`/assessments/${a.id}`)}>
                      Start Assessment →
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

/* ─────────────────────────────────────────────
   Take Assessment Page  →  /assessments/:id
───────────────────────────────────────────── */
export function TakeAssessmentPage() {
  const { id } = useParams()
  const { theme } = useTheme()
  const navigate  = useNavigate()

  const [assessment, setAssessment] = useState(null)
  const [answers,    setAnswers]    = useState({})   // { [qIndex]: optionIndex }
  const [timeLeft,   setTimeLeft]   = useState(null)
  const [phase,      setPhase]      = useState('loading')  // loading | ready | taking | submitting | done
  const [result,     setResult]     = useState(null)
  const [error,      setError]      = useState('')
  const [currentQ,   setCurrentQ]   = useState(0)
  const timerRef = useRef()

  // Load assessment
  useEffect(() => {
    authGet(`/assessments/${id}`).then(r => {
      if (r.success) {
        setAssessment(r.data)
        setTimeLeft(r.data.duration * 60)
        setPhase('ready')
      } else {
        setError(r.message || 'Assessment not found')
        setPhase('error')
      }
    }).catch(() => { setError('Failed to load'); setPhase('error') })
  }, [id])

  // Check if already attempted
  useEffect(() => {
    if (phase !== 'ready') return
    authGet(`/assessments/${id}/result`).then(r => {
      if (r.success && r.data) {
        setResult(r.data)
        setPhase('done')
      }
    }).catch(() => {})
  }, [id, phase])

  // Timer
  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          handleSubmit(true)
          return 0
        }
        return t - 1
      })
    }, 1000)
  }, []) // eslint-disable-line

  useEffect(() => () => clearInterval(timerRef.current), [])

  const handleStart = () => {
    setPhase('taking')
    startTimer()
  }

  const handleAnswer = (qIdx, val) => {
    setAnswers(p => ({ ...p, [qIdx]: val }))
  }

  const handleSubmit = async (auto = false) => {
    clearInterval(timerRef.current)
    setPhase('submitting')
    try {
      const timeTaken = assessment.duration * 60 - timeLeft
      const r = await authPost(`/assessments/${id}/submit`, { answers, timeTaken })
      if (r.success) {
        setResult(r.data)
        setPhase('done')
      } else {
        setError(r.message)
        setPhase('taking')
        startTimer()
      }
    } catch {
      setError('Submission failed')
      setPhase('taking')
      startTimer()
    }
  }

  const formatTime = secs => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  }

  const timerWarning = timeLeft !== null && timeLeft < 120

  /* Render */
  if (phase === 'loading') return (
    <div className="asp-root" data-theme={theme}>
      <AppNavbar />
      <div className="asp-center-msg">Loading assessment…</div>
    </div>
  )

  if (phase === 'error') return (
    <div className="asp-root" data-theme={theme}>
      <AppNavbar />
      <div className="asp-center-msg asp-error">{error}</div>
    </div>
  )

  /* ── DONE: results ── */
  if (phase === 'done' && result) {
    const pct = Math.round((result.score / assessment.totalMarks) * 100) || 0
    return (
      <div className="asp-root" data-theme={theme}>
        <AppNavbar />
        <div className="asp-result-wrap">
          <div className="asp-result-card">
            <div className={`asp-result-icon ${result.passed ? 'pass' : 'fail'}`}>
              {result.passed ? '🎉' : '😞'}
            </div>
            <h1>{result.passed ? 'Congratulations!' : 'Better Luck Next Time'}</h1>
            <p className="asp-result-title">{assessment.title}</p>

            <div className="asp-result-stats">
              <div className="asp-rs-item">
                <span className="asp-rs-val" style={{ color: result.passed ? '#10b981' : '#ef4444' }}>
                  {result.score}
                </span>
                <span className="asp-rs-label">Score</span>
              </div>
              <div className="asp-rs-item">
                <span className="asp-rs-val">{assessment.totalMarks}</span>
                <span className="asp-rs-label">Total</span>
              </div>
              <div className="asp-rs-item">
                <span className="asp-rs-val" style={{ color: result.passed ? '#10b981' : '#ef4444' }}>
                  {pct}%
                </span>
                <span className="asp-rs-label">Percentage</span>
              </div>
              <div className="asp-rs-item">
                <span className="asp-rs-val">
                  {result.timeTaken != null ? formatTime(result.timeTaken) : '–'}
                </span>
                <span className="asp-rs-label">Time taken</span>
              </div>
            </div>

            <div className={`asp-pass-banner ${result.passed ? 'pass' : 'fail'}`}>
              {result.passed
                ? `✅ PASSED — needed ${assessment.passingMarks} marks`
                : `❌ FAILED — needed ${assessment.passingMarks} marks, got ${result.score}`}
            </div>

            <div className="asp-result-actions">
              <button className="asp-btn-outline" onClick={() => navigate('/assessments')}>← All Assessments</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── READY: about to start ── */
  if (phase === 'ready') {
    return (
      <div className="asp-root" data-theme={theme}>
        <AppNavbar />
        <div className="asp-ready-wrap">
          <div className="asp-ready-card">
            <div className="asp-ready-icon">📝</div>
            <h1 className="asp-ready-title">{assessment?.title}</h1>
            {assessment?.description && <p className="asp-ready-desc">{assessment.description}</p>}
            <div className="asp-ready-meta">
              <div className="asp-ready-item">
                <span className="asp-ready-val">⏱ {assessment?.duration}</span>
                <span className="asp-ready-key">Minutes</span>
              </div>
              <div className="asp-ready-item">
                <span className="asp-ready-val">📝 {assessment?.questions?.length}</span>
                <span className="asp-ready-key">Questions</span>
              </div>
              <div className="asp-ready-item">
                <span className="asp-ready-val">🎯 {assessment?.totalMarks}</span>
                <span className="asp-ready-key">Total marks</span>
              </div>
              <div className="asp-ready-item">
                <span className="asp-ready-val">✔ {assessment?.passingMarks}</span>
                <span className="asp-ready-key">To pass</span>
              </div>
            </div>
            <ul className="asp-rules">
              <li>⏰ Timer starts immediately after you click Start</li>
              <li>📵 Each question is a multiple-choice with ONE correct answer</li>
              <li>📤 Assessment auto-submits when time runs out</li>
              <li>⚠️ You can only attempt this assessment once</li>
            </ul>
            <button className="asp-start-btn asp-start-btn--big" onClick={handleStart}>
              Start Assessment
            </button>
            <button className="asp-btn-outline" onClick={() => navigate('/assessments')}>← Back</button>
          </div>
        </div>
      </div>
    )
  }

  /* ── TAKING ── */
  const qs = assessment?.questions || []
  const q  = qs[currentQ]
  const answered = Object.keys(answers).length

  return (
    <div className="asp-root asp-taking" data-theme={theme}>
      {/* Top bar */}
      <div className="asp-topbar">
        <span className="asp-topbar-title">{assessment?.title}</span>
        <div className="asp-topbar-right">
          <span className={`asp-timer ${timerWarning ? 'asp-timer--warn' : ''}`}>
            ⏱ {formatTime(timeLeft ?? 0)}
          </span>
          <span className="asp-progress-txt">{answered}/{qs.length} answered</span>
          <button
            className="asp-submit-top"
            onClick={() => { if (window.confirm('Submit assessment now?')) handleSubmit() }}
            disabled={phase === 'submitting'}
          >
            {phase === 'submitting' ? 'Submitting…' : 'Submit'}
          </button>
        </div>
      </div>

      <div className="asp-taking-body">
        {/* Question navigator */}
        <aside className="asp-q-nav">
          <div className="asp-qn-title">Questions</div>
          <div className="asp-qn-grid">
            {qs.map((_, i) => (
              <button
                key={i}
                className={`asp-qn-dot${currentQ === i ? ' current' : ''}${answers[i] != null ? ' answered' : ''}`}
                onClick={() => setCurrentQ(i)}
              >{i + 1}</button>
            ))}
          </div>
          <div className="asp-qn-legend">
            <span className="asp-qn-dot answered" style={{ pointerEvents: 'none' }}></span> Answered
            <span className="asp-qn-dot current" style={{ pointerEvents: 'none' }}></span> Current
            <span className="asp-qn-dot" style={{ pointerEvents: 'none' }}></span> Unanswered
          </div>
        </aside>

        {/* Question panel */}
        <div className="asp-q-panel">
          {error && <div className="asp-error-banner">{error}</div>}
          <div className="asp-q-num">Question {currentQ + 1} of {qs.length} · {q?.marks} mark{q?.marks !== 1 ? 's' : ''}</div>
          <div className="asp-q-text">{q?.question}</div>
          <div className="asp-options">
            {q?.options?.map((opt, oi) => (
              <label
                key={oi}
                className={`asp-option${answers[currentQ] === oi ? ' asp-option--selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`q-${currentQ}`}
                  checked={answers[currentQ] === oi}
                  onChange={() => handleAnswer(currentQ, oi)}
                />
                <span className="asp-opt-letter">{String.fromCharCode(65 + oi)}</span>
                <span className="asp-opt-text">{opt}</span>
              </label>
            ))}
          </div>

          <div className="asp-q-nav-btns">
            <button
              className="asp-nav-btn"
              disabled={currentQ === 0}
              onClick={() => setCurrentQ(p => p - 1)}
            >← Previous</button>
            {currentQ < qs.length - 1 ? (
              <button className="asp-nav-btn asp-nav-btn--next" onClick={() => setCurrentQ(p => p + 1)}>
                Next →
              </button>
            ) : (
              <button
                className="asp-nav-btn asp-nav-btn--submit"
                onClick={() => { if (window.confirm('Submit assessment?')) handleSubmit() }}
                disabled={phase === 'submitting'}
              >
                Submit Assessment ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Default export for list page ── */
export default AssessmentListPage
