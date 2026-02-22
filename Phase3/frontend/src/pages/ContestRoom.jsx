import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ContestGuard from '../components/contest/ContestGuard'
import ContestHeader from '../components/contest/ContestHeader'
import ContestTimer from '../components/contest/ContestTimer'
import { downloadContestReport } from '../utils/reportGenerator'
import '../styles/contest.css'

const MAX_VIOLATIONS = 3

/* ── mock problems (replace with API call) ── */
const MOCK_PROBLEMS = [
  { id: 'p1', label: 'A', title: 'Two Sum',            difficulty: 'Easy',   points: 100 },
  { id: 'p2', label: 'B', title: 'Longest Substring',  difficulty: 'Medium', points: 200 },
  { id: 'p3', label: 'C', title: 'Merge K Lists',      difficulty: 'Hard',   points: 300 },
  { id: 'p4', label: 'D', title: 'Trapping Rain Water', difficulty: 'Hard',  points: 300 },
]

export default function ContestRoom() {
  const { contestId }   = useParams()
  const navigate        = useNavigate()

  // ── State ──────────────────────────────────
  const [contest, setContest]           = useState(null)
  const [loading, setLoading]           = useState(true)
  const [violationCount, setViolation]  = useState(0)
  const [violationLog, setViolationLog] = useState([])   // [{type, action}]
  const [isAutoSubmitted, setAutoSub]   = useState(false)
  const [showModal, setShowModal]       = useState(false)
  const [modalContent, setModalContent] = useState({})
  const [activeProblem, setActiveProblem] = useState(null)
  const [solvedIds, setSolvedIds]       = useState([])
  const [code, setCode]                 = useState('// Write your solution here\n')
  const [language, setLanguage]         = useState('javascript')
  const startTimeRef                    = useRef(Date.now())

  // ── Load contest + join ──────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token')
        const headers = token ? { Authorization: `Bearer ${token}` } : {}

        // Fetch contest details
        const res = await fetch(`/api/contests/${contestId}`, { headers })
        if (res.ok) {
          const json = await res.json()
          setContest(json.data || json)
        } else {
          // Fallback mock for development
          setContest({
            id: contestId,
            title: 'Weekly Contest #12',
            endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(), // 90 min
            problems: MOCK_PROBLEMS
          })
        }

        // Register participation
        if (token) {
          await fetch(`/api/contests/${contestId}/join`, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' }
          })
        }
      } catch {
        // Use mock data when backend is down
        setContest({
          id: contestId,
          title: 'Weekly Contest #12',
          endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
          problems: MOCK_PROBLEMS
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [contestId])

  // Set first problem as active once loaded
  useEffect(() => {
    const problems = contest?.problems || MOCK_PROBLEMS
    if (problems.length && !activeProblem) {
      setActiveProblem(problems[0])
    }
  }, [contest, activeProblem])

  // ── Violation handler (from ContestGuard) ──
  const handleViolation = useCallback((count, action, type = 'unknown') => {
    setViolation(count)
    setViolationLog(prev => [...prev, { type, action }])

    if (action === 'warning') {
      setModalContent({
        icon: '⚠️',
        title: 'Warning 1/3',
        body: 'You switched tabs or left the contest window. This has been recorded. Two more violations will auto-submit your solution.',
        btnLabel: 'Return to Contest',
        level: 'warn'
      })
      setShowModal(true)
    }

    if (action === 'final_warning') {
      setModalContent({
        icon: '🚨',
        title: 'Final Warning 2/3',
        body: 'This is your final warning! One more violation will automatically submit your code and end your contest session.',
        btnLabel: 'I Understand – Return',
        level: 'danger'
      })
      setShowModal(true)
    }
  }, [])

  // ── Shared report trigger ─────────────────
  const triggerReport = useCallback((reason, currentViolations, currentViolationLog) => {
    const user       = (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })()
    const problems   = contest?.problems || MOCK_PROBLEMS
    downloadContestReport({
      contestTitle:      contest?.title || 'Contest',
      contestId,
      userName:          user?.username || user?.name || 'Participant',
      startTime:         startTimeRef.current,
      endTime:           Date.now(),
      endReason:         reason,
      violations:        currentViolations,
      maxViolations:     MAX_VIOLATIONS,
      violationLog:      currentViolationLog,
      problems,
      solvedIds,
      language,
    })
  }, [contest, contestId, solvedIds, language])

  // ── Auto-submit handler ────────────────────
  const handleAutoSubmit = useCallback(() => {
    setAutoSub(true)
    setViolation(MAX_VIOLATIONS)
    setViolationLog(prev => {
      const updated = [...prev, { type: 'auto_submit', action: 'auto_submit' }]
      triggerReport('auto_submit', MAX_VIOLATIONS, updated)
      return updated
    })
    setShowModal(false)
    setModalContent({
      icon: '🔒',
      title: 'Auto-Submitted',
      body: 'You exceeded the allowed violations. Your report has been downloaded. Your session has ended.',
      btnLabel: 'View Summary',
      level: 'end'
    })
    setShowModal(true)
  }, [triggerReport])

  // ── Contest time expired ───────────────────
  const handleTimeExpired = useCallback(() => {
    setAutoSub(true)
    setViolationLog(prev => {
      triggerReport('time_up', violationCount, prev)
      return prev
    })
    setModalContent({
      icon: '⏰',
      title: 'Time\'s Up!',
      body: 'The contest has ended. Your report has been downloaded to your Downloads folder.',
      btnLabel: 'View Summary',
      level: 'end'
    })
    setShowModal(true)
  }, [triggerReport, violationCount])

  // ── Manual submit ─────────────────────────
  const handleManualSubmit = useCallback(() => {
    setAutoSub(true)
    setViolationLog(prev => {
      triggerReport('completed', violationCount, prev)
      return prev
    })
    setModalContent({
      icon: '✅',
      title: 'Submitted!',
      body: 'Your solution has been submitted. Your performance report has been downloaded to your Downloads folder.',
      btnLabel: 'View Summary',
      level: 'end'
    })
    setShowModal(true)
  }, [triggerReport, violationCount])

  const handleModalClose = () => {
    setShowModal(false)
    if (modalContent.level === 'end') {
      navigate('/contests')
    }
  }

  // ── Screen too small warning ───────────────
  const [smallScreen, setSmallScreen] = useState(false)
  useEffect(() => {
    const check = () => setSmallScreen(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  if (loading) {
    return (
      <div className="cr-loading">
        <div className="cr-spinner" />
        <p>Entering contest arena…</p>
      </div>
    )
  }

  if (smallScreen) {
    return (
      <div className="cr-small-screen">
        <div className="cr-small-inner">
          <p className="cr-small-icon">💻</p>
          <h2>Desktop Recommended</h2>
          <p>The contest locked mode requires a larger screen. Please switch to a desktop or laptop.</p>
          <button onClick={() => navigate('/contests')} className="cr-btn cr-btn--secondary">
            Back to Contests
          </button>
        </div>
      </div>
    )
  }

  const problems = contest?.problems || MOCK_PROBLEMS
  const endTime  = contest?.endTime  || new Date(Date.now() + 90 * 60 * 1000)

  return (
    <ContestGuard
      contestId={contestId}
      onViolation={handleViolation}
      onAutoSubmit={handleAutoSubmit}
    >
      <div className="cr-root">

        {/* ── Locked Mode Header ── */}
        <ContestHeader
          contestTitle={contest?.title || 'Live Contest'}
          violationCount={violationCount}
          maxViolations={MAX_VIOLATIONS}
          isAutoSubmitted={isAutoSubmitted}
        />

        {/* ── Main layout ── */}
        <div className="cr-body">

          {/* LEFT: Problem list sidebar */}
          <aside className="cr-sidebar">
            <p className="cr-sidebar-title">Problems</p>
            {problems.map((p) => {
              const isSolved = solvedIds.includes(p.id)
              return (
                <button
                  key={p.id}
                  className={`cr-prob-btn ${activeProblem?.id === p.id ? 'active' : ''} ${isSolved ? 'solved' : ''}`}
                  onClick={() => setActiveProblem(p)}
                  disabled={isAutoSubmitted}
                >
                  <span className={`cr-prob-label ${isSolved ? 'cr-prob-label--solved' : ''}`}>
                    {isSolved ? '✓' : p.label}
                  </span>
                  <span className="cr-prob-name">{p.title}</span>
                  <span className={`cr-prob-diff cr-diff--${p.difficulty.toLowerCase()}`}>
                    {p.difficulty}
                  </span>
                </button>
              )
            })}

            {/* Timer lives in sidebar */}
            <div className="cr-timer-wrap">
              <p className="cr-sidebar-title" style={{ marginTop: '1.5rem' }}>Time Left</p>
              <ContestTimer endTime={endTime} onExpire={handleTimeExpired} />
            </div>
          </aside>

          {/* MIDDLE: Problem statement */}
          <main className="cr-problem">
            {activeProblem ? (
              <>
                <div className="cr-problem-header">
                  <h2 className="cr-problem-title">
                    {activeProblem.label}. {activeProblem.title}
                  </h2>
                  <span className={`cr-diff-badge cr-diff--${activeProblem.difficulty.toLowerCase()}`}>
                    {activeProblem.difficulty}
                  </span>
                  <span className="cr-points-badge">{activeProblem.points} pts</span>
                  {!isAutoSubmitted && (
                    <button
                      className={`cr-btn cr-btn--mark-solved ${solvedIds.includes(activeProblem.id) ? 'cr-btn--unsolved' : 'cr-btn--solved'}`}
                      onClick={() =>
                        setSolvedIds(prev =>
                          prev.includes(activeProblem.id)
                            ? prev.filter(id => id !== activeProblem.id)
                            : [...prev, activeProblem.id]
                        )
                      }
                    >
                      {solvedIds.includes(activeProblem.id) ? '✓ Solved' : '+ Mark Solved'}
                    </button>
                  )}
                </div>

                <div className="cr-problem-body">
                  <p className="cr-section-label">Description</p>
                  <p className="cr-problem-text">
                    Solve <strong>{activeProblem.title}</strong>. Given relevant inputs, return the expected output with optimal time and space complexity.
                  </p>
                  <p className="cr-section-label">Examples</p>
                  <pre className="cr-example">
{`Input:  [2, 7, 11, 15], target = 9
Output: [0, 1]`}
                  </pre>
                  <p className="cr-section-label">Constraints</p>
                  <ul className="cr-constraints">
                    <li>2 ≤ nums.length ≤ 10⁴</li>
                    <li>-10⁹ ≤ nums[i] ≤ 10⁹</li>
                    <li>Only one valid answer exists.</li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="cr-empty">Select a problem from the sidebar.</div>
            )}
          </main>

          {/* RIGHT: Code editor */}
          <aside className="cr-editor">
            <div className="cr-editor-topbar">
              <select
                className="cr-lang-select"
                value={language}
                onChange={e => setLanguage(e.target.value)}
                disabled={isAutoSubmitted}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>
              <button
                className="cr-btn cr-btn--run"
                disabled={isAutoSubmitted}
              >
                ▶ Run
              </button>
              <button
                className="cr-btn cr-btn--submit"
                disabled={isAutoSubmitted}
                onClick={handleManualSubmit}
              >
                Submit
              </button>
            </div>

            <textarea
              className="cr-code-area"
              value={isAutoSubmitted ? '// Session ended – code locked.' : code}
              onChange={e => setCode(e.target.value)}
              spellCheck={false}
              readOnly={isAutoSubmitted}
            />
          </aside>
        </div>

        {/* ── Violation / Auto-submit Modal ── */}
        {showModal && (
          <div className="cr-modal-overlay">
            <div className={`cr-modal cr-modal--${modalContent.level}`}>
              <div className="cr-modal-icon">{modalContent.icon}</div>
              <h3 className="cr-modal-title">{modalContent.title}</h3>
              <p className="cr-modal-body">{modalContent.body}</p>
              <button className="cr-btn cr-btn--primary" onClick={handleModalClose}>
                {modalContent.btnLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </ContestGuard>
  )
}
