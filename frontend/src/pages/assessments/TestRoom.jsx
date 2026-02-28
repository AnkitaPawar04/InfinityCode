import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppNavbar from '../../components/AppNavbar'
import { useTheme } from '../../context/ThemeContext'
import CameraMonitor from '../../components/assessment/CameraMonitor'
import QuestionPanel from '../../components/assessment/QuestionPanel'
import Timer from '../../components/assessment/Timer'
import './TestRoom.css'

const authGet  = path => fetch('/api' + path, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(r => r.json())
const authPost = (path, body) => fetch('/api' + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
  body: JSON.stringify(body)
}).then(r => r.json())

const MAX_VIOLATIONS = 3

export default function TestRoom() {
  const { id }    = useParams()
  const { theme } = useTheme()
  const navigate  = useNavigate()

  const [assessment,    setAssessment]    = useState(null)
  const [answers,       setAnswers]       = useState({})
  const [currentQ,      setCurrentQ]      = useState(0)
  const [phase,         setPhase]         = useState('loading')   // loading | ready | testing | submitting | done | error
  const [violations,    setViolations]    = useState(0)
  const [inFullscreen,  setInFullscreen]  = useState(false)
  const [cameraActive,  setCameraActive]  = useState(false)
  const [timerRunning,  setTimerRunning]  = useState(false)
  const [timeLeft,      setTimeLeft]      = useState(0)
  const [startTime,     setStartTime]     = useState(null)
  const [vLog,          setVLog]          = useState([])  // violation log
  const [error,         setError]         = useState('')

  const violationsRef = useRef(0)  // ref for use in event listeners (avoids stale closure)
  const phaseRef      = useRef('loading')
  const answersRef    = useRef({})
  const startTimeRef  = useRef(null)
  const totalSecsRef  = useRef(0)

  /* ─── Load assessment ─── */
  useEffect(() => {
    authGet(`/assessments/${id}`).then(r => {
      if (r.success) {
        setAssessment(r.data)
        setTimeLeft(r.data.duration * 60)
        totalSecsRef.current = r.data.duration * 60
        setPhase('ready')
        phaseRef.current = 'ready'
      } else {
        setError(r.message || 'Assessment not found')
        setPhase('error')
      }
    }).catch(() => { setError('Failed to load assessment'); setPhase('error') })

    // Check already-attempted
    authGet(`/assessments/${id}/result`).then(r => {
      if (r.success && r.data) {
        navigate(`/assessments/result/${id}`, { replace: true })
      }
    }).catch(() => {})
  }, [id]) // eslint-disable-line

  /* ─── Anti-cheat event listeners (active only during testing) ─── */
  const logViolation = useCallback((reason) => {
    if (phaseRef.current !== 'testing') return
    const newCount = violationsRef.current + 1
    violationsRef.current = newCount
    setViolations(newCount)
    setVLog(p => [...p, { time: new Date().toLocaleTimeString(), reason }])

    if (newCount >= MAX_VIOLATIONS) {
      handleAutoSubmit(`Auto-submitted: ${MAX_VIOLATIONS} violations detected`)
    }
  }, []) // eslint-disable-line

  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) logViolation('Tab switch / window hidden')
  }, [logViolation])

  const handleBlur = useCallback(() => {
    logViolation('Window lost focus')
  }, [logViolation])

  const handleFullscreenChange = useCallback(() => {
    const isFs = !!document.fullscreenElement
    setInFullscreen(isFs)
    if (!isFs && phaseRef.current === 'testing') {
      logViolation('Exited fullscreen')
    }
  }, [logViolation])

  const handleBeforeUnload = useCallback((e) => {
    if (phaseRef.current === 'testing') {
      e.preventDefault()
      e.returnValue = 'Leaving will submit your test!'
      return e.returnValue
    }
  }, [])

  const handleKeyDown = useCallback((e) => {
    if (phaseRef.current !== 'testing') return
    // Block F12, Ctrl+Shift+I, Ctrl+R, F5
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')
      || (e.ctrlKey && e.key === 'r') || e.key === 'F5') {
      e.preventDefault()
    }
    // Block right click already on contextmenu
  }, [])

  // Mount/unmount listeners
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('contextmenu', e => e.preventDefault())

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleVisibilityChange, handleBlur, handleFullscreenChange, handleBeforeUnload, handleKeyDown])

  /* ─── Enter test room ─── */
  const enterTestRoom = async () => {
    // Request fullscreen
    try {
      await document.documentElement.requestFullscreen()
      setInFullscreen(true)
    } catch {
      // Fullscreen denied – still allow but count as minor issue
      console.warn('Fullscreen denied')
    }
    setCameraActive(true)
    setTimerRunning(true)
    phaseRef.current = 'testing'
    setPhase('testing')
    const now = Date.now()
    setStartTime(now)
    startTimeRef.current = now
  }

  /* ─── Submit ─── */
  const doSubmit = useCallback(async (note = '') => {
    if (phaseRef.current === 'submitting' || phaseRef.current === 'done') return
    phaseRef.current = 'submitting'
    setPhase('submitting')
    setTimerRunning(false)
    setCameraActive(false)

    // Exit fullscreen
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }

    const elapsed = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : 0

    try {
      const r = await authPost(`/assessments/${id}/submit`, {
        answers: answersRef.current,
        timeTaken: elapsed,
        violations: violationsRef.current,
        note
      })
      if (r.success) {
        phaseRef.current = 'done'
        setPhase('done')
        navigate(`/assessments/result/${id}`, { state: { result: r.data, assessment } })
      } else {
        setError(r.message)
        phaseRef.current = 'testing'
        setPhase('testing')
        setTimerRunning(true)
        setCameraActive(true)
      }
    } catch {
      setError('Submission failed. Try again.')
      phaseRef.current = 'testing'
      setPhase('testing')
      setTimerRunning(true)
      setCameraActive(true)
    }
  }, [id, assessment, navigate]) // eslint-disable-line

  const handleAutoSubmit = useCallback((note) => {
    doSubmit(note)
  }, [doSubmit])

  const handleAnswer = (qi, val) => {
    setAnswers(p => {
      const next = { ...p, [qi]: val }
      answersRef.current = next
      return next
    })
  }

  const answered = Object.values(answers).filter(v => v !== null && v !== undefined && v !== '').length
  const qs = assessment?.questions || []
  const DIFF_CLR = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

  /* ─── LOADING ─── */
  if (phase === 'loading') return (
    <div className="tr-root" data-theme={theme}>
      <AppNavbar />
      <div className="tr-center">⏳ Loading assessment…</div>
    </div>
  )

  if (phase === 'error') return (
    <div className="tr-root" data-theme={theme}>
      <AppNavbar />
      <div className="tr-center tr-error">{error}</div>
    </div>
  )

  /* ─── READY SCREEN ─── */
  if (phase === 'ready') return (
    <div className="tr-root" data-theme={theme}>
      <AppNavbar />
      <div className="tr-ready-wrap">
        <div className="tr-ready-card">
          <div className="tr-ready-badge">EXAM MODE</div>
          <h1 className="tr-ready-title">{assessment?.title}</h1>
          {assessment?.description && <p className="tr-ready-desc">{assessment.description}</p>}

          <div className="tr-ready-stats">
            <div className="tr-rs-item">
              <span className="tr-rs-val">⏱ {assessment?.duration}</span>
              <span className="tr-rs-key">Minutes</span>
            </div>
            <div className="tr-rs-item">
              <span className="tr-rs-val">📝 {qs.length}</span>
              <span className="tr-rs-key">Questions</span>
            </div>
            <div className="tr-rs-item">
              <span className="tr-rs-val">🎯 {assessment?.totalMarks}</span>
              <span className="tr-rs-key">Marks</span>
            </div>
            <div className="tr-rs-item">
              <span className="tr-rs-val" style={{ color: DIFF_CLR[assessment?.difficulty] }}>
                {assessment?.difficulty}
              </span>
              <span className="tr-rs-key">Difficulty</span>
            </div>
          </div>

          <div className="tr-rules">
            <h3 className="tr-rules-title">🔒 Exam Rules</h3>
            <div className="tr-rules-grid">
              <div className="tr-rule tr-rule--enabled">
                <span>📷</span><span>Camera will be activated</span>
              </div>
              <div className="tr-rule tr-rule--enabled">
                <span>⛶</span><span>Fullscreen mode enforced</span>
              </div>
              <div className="tr-rule tr-rule--enabled">
                <span>⏱</span><span>Auto-submit when timer ends</span>
              </div>
              <div className="tr-rule tr-rule--enabled">
                <span>👁</span><span>Tab switching monitored</span>
              </div>
              <div className="tr-rule tr-rule--disabled">
                <span>❌</span><span>No browser navigation</span>
              </div>
              <div className="tr-rule tr-rule--disabled">
                <span>❌</span><span>No right click / F12</span>
              </div>
              <div className="tr-rule tr-rule--warn">
                <span>⚠️</span><span>{MAX_VIOLATIONS} violations = auto-submit</span>
              </div>
              <div className="tr-rule tr-rule--warn">
                <span>⚠️</span><span>One attempt only</span>
              </div>
            </div>
          </div>

          <div className="tr-ready-actions">
            <button className="tr-enter-btn" onClick={enterTestRoom}>
              🚀 Enter Test Room
            </button>
            <button className="tr-back-btn" onClick={() => navigate(-1)}>← Back</button>
          </div>
        </div>
      </div>
    </div>
  )

  /* ─── SUBMITTING ─── */
  if (phase === 'submitting') return (
    <div className="tr-root tr-root--dark" data-theme={theme}>
      <div className="tr-center">
        <div className="tr-submitting-icon">📤</div>
        <p className="tr-submitting-text">Submitting your answers…</p>
        <p className="tr-submitting-sub">Please wait.</p>
      </div>
    </div>
  )

  /* ─── TESTING ─── */
  const q = qs[currentQ]
  const fsWarning = !inFullscreen && phase === 'testing'

  return (
    <div className="tr-root tr-root--exam" data-theme={theme}>

      {/* Violation overlay (shown when > 0) */}
      {violations > 0 && (
        <div className="tr-viol-banner">
          ⚠️ Warning: {violations}/{MAX_VIOLATIONS} violations detected
          {violations >= 2 && ' — One more will auto-submit!'}
        </div>
      )}

      {/* Fullscreen nudge */}
      {fsWarning && (
        <div className="tr-fs-nudge" onClick={() => document.documentElement.requestFullscreen()}>
          ⛶ Click to re-enter fullscreen (required for exam)
        </div>
      )}

      {/* ── Top bar ── */}
      <div className="tr-topbar">
        <span className="tr-topbar-title">{assessment?.title}</span>
        <div className="tr-topbar-mid">
          {/* Violation counter */}
          <div className={`tr-viol-count ${violations > 0 ? 'warn' : ''}`}>
            <span>⚠️</span>
            <span>{violations}/{MAX_VIOLATIONS}</span>
          </div>
          {/* Timer */}
          <Timer
            totalSeconds={assessment?.duration * 60}
            running={timerRunning}
            onTick={s => setTimeLeft(s)}
            onExpire={() => doSubmit('Time expired')}
          />
        </div>
        <div className="tr-topbar-right">
          <span className="tr-answered">{answered}/{qs.length} answered</span>
          <button
            className="tr-submit-btn"
            onClick={() => { if (window.confirm('Submit test now? This cannot be undone.')) doSubmit('Manual submit') }}
          >
            Submit Test ✓
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="tr-body">

        {/* Question navigator */}
        <aside className="tr-qnav">
          <div className="tr-qnav-title">Questions</div>
          <div className="tr-qnav-grid">
            {qs.map((_, i) => (
              <button
                key={i}
                className={`tr-qn${currentQ === i ? ' tr-qn--cur' : ''}${answers[i] != null ? ' tr-qn--done' : ''}`}
                onClick={() => setCurrentQ(i)}
              >{i + 1}</button>
            ))}
          </div>
          <div className="tr-qnav-leg">
            <span className="tr-qn tr-qn--done" style={{ cursor: 'default', pointerEvents: 'none' }} />
            <span className="tr-leg-txt">Answered</span>
          </div>
          <div className="tr-qnav-leg">
            <span className="tr-qn tr-qn--cur" style={{ cursor: 'default', pointerEvents: 'none' }} />
            <span className="tr-leg-txt">Current</span>
          </div>
          <div className="tr-qnav-leg">
            <span className="tr-qn" style={{ cursor: 'default', pointerEvents: 'none' }} />
            <span className="tr-leg-txt">Unanswered</span>
          </div>

          {/* Violation log */}
          {vLog.length > 0 && (
            <div className="tr-vlog">
              <div className="tr-vlog-title">Violations</div>
              {vLog.map((v, i) => (
                <div key={i} className="tr-vlog-item">
                  <span className="tr-vlog-time">{v.time}</span>
                  <span className="tr-vlog-reason">{v.reason}</span>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Question panel */}
        <main className="tr-panel">
          {error && <div className="tr-error-banner">{error}</div>}

          <QuestionPanel
            question={q}
            index={currentQ}
            total={qs.length}
            selected={answers[currentQ] ?? null}
            onSelect={oi => handleAnswer(currentQ, oi)}
            marks={q?.marks}
          />

          <div className="tr-nav-row">
            <button
              className="tr-nav-btn"
              disabled={currentQ === 0}
              onClick={() => setCurrentQ(p => Math.max(0, p - 1))}
            >← Previous</button>

            {currentQ < qs.length - 1 ? (
              <button className="tr-nav-btn tr-nav-btn--next" onClick={() => setCurrentQ(p => p + 1)}>
                Next →
              </button>
            ) : (
              <button
                className="tr-nav-btn tr-nav-btn--submit"
                onClick={() => { if (window.confirm('Submit your test?')) doSubmit('Manual submit') }}
              >
                ✓ Submit Test
              </button>
            )}
          </div>
        </main>

      </div>

      {/* Camera monitor */}
      <CameraMonitor active={cameraActive} onViolation={reason => logViolation(reason)} />

    </div>
  )
}
