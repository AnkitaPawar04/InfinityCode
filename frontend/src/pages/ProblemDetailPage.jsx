import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import Editor from '@monaco-editor/react'
import { submitSolution } from '../services/api'
import './ProblemDetailPage.css'

const LANGUAGES = ['C++', 'Python', 'Java', 'JavaScript', 'Go']

/** Maps display language name → Monaco language id */
const MONACO_LANG = {
  'Python':     'python',
  'JavaScript': 'javascript',
  'C++':        'cpp',
  'Java':       'java',
  'Go':         'go',
}

// Starter templates use stdin for input so they actually produce output when run
const STARTER = {
  'Python': `import sys
input = sys.stdin.readline

def solve():
    # Read input: e.g. n = int(input())
    # Write output: print(result)
    pass

solve()
`,
  'JavaScript': `const lines = require('fs').readFileSync(0, 'utf8').trim().split('\\n');
let idx = 0;
const input = () => lines[idx++] || '';

function solve() {
    // Read input: const n = parseInt(input());
    // Write output: console.log(result);
}

solve();
`,
  'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    // write your solution here
    
    return 0;
}
`,
  'Java': `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // write your solution here
    }
}
`,
  'Go': `package main

import "fmt"

func main() {
    // write your solution here
    _ = fmt.Scan
}
`,
}

function Accordion({ title, icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="pd-accordion">
      <button className="pd-accordion-header" onClick={() => setOpen(o => !o)}>
        <span className="pd-accordion-title">
          {icon && <span className="pd-accordion-icon">{icon}</span>}
          {title}
        </span>
        <span className="pd-accordion-arrow">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="pd-accordion-body">{children}</div>}
    </div>
  )
}

export default function ProblemDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const [problem, setProblem]         = useState(null)
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [activeTab, setActiveTab]     = useState('description')
  const [language, setLanguage]       = useState('Python')
  const [code, setCode]               = useState(STARTER['Python'])
  const [bottomTab, setBottomTab]     = useState('testcase')
  const [testInput, setTestInput]     = useState('')
  const [testOutput, setTestOutput]   = useState('')
  const [expectedOutput, setExpectedOutput] = useState('')  // expected for comparison
  const [runStatus, setRunStatus]     = useState(null) // null | 'running' | 'done'
  const [runError, setRunError]       = useState(false)
  const [selectedExample, setSelectedExample] = useState(0) // index, or -1 = custom
  const [submitResult, setSubmitResult] = useState(null) // { status, runtime, memory, testCasesPassed, totalTestCases }
  const [isSubmitMode, setIsSubmitMode] = useState(false) // true = last action was Submit

  // Submission history (user's own) + public solutions
  const [userSubmissions, setUserSubmissions] = useState([])
  const [loadingSubs,     setLoadingSubs]     = useState(false)
  const [solutions,       setSolutions]       = useState([])
  const [loadingSols,     setLoadingSols]     = useState(false)
  const [expandedCode,    setExpandedCode]    = useState(null) // { code, language, label }

  // Monaco editor ref (used to call editor APIs if needed)
  const editorRef = useRef(null)

  // ── Resizable panels ──
  const [leftWidth,     setLeftWidth]     = useState(450)  // px
  const [consoleHeight, setConsoleHeight] = useState(240)  // px

  /** Drag the vertical divider (left panel width) */
  function startLeftDrag(e) {
    e.preventDefault()
    const startX     = e.clientX
    const startWidth = leftWidth
    function onMove(ev) {
      const next = Math.max(280, Math.min(startWidth + ev.clientX - startX, window.innerWidth * 0.72))
      setLeftWidth(next)
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup',   onUp)
      document.body.style.userSelect = ''
      document.body.style.cursor     = ''
    }
    document.body.style.userSelect = 'none'
    document.body.style.cursor     = 'col-resize'
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup',   onUp)
  }

  /** Drag the horizontal divider (console height) */
  function startConsoleDrag(e) {
    e.preventDefault()
    const startY      = e.clientY
    const startHeight = consoleHeight
    function onMove(ev) {
      const delta = startY - ev.clientY      // drag UP → bigger console
      const next  = Math.max(80, Math.min(startHeight + delta, 520))
      setConsoleHeight(next)
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup',   onUp)
      document.body.style.userSelect = ''
      document.body.style.cursor     = ''
    }
    document.body.style.userSelect = 'none'
    document.body.style.cursor     = 'row-resize'
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup',   onUp)
  }

  useEffect(() => {
    fetch(`/api/problems/${id}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          const p = json.data?.problem || json.data
          setProblem(p)
          // pre-fill testcase with first example input
          const examples = Array.isArray(p.examples) ? p.examples : []
          if (examples[0]?.input) {
            setTestInput(examples[0].input)
            setExpectedOutput(examples[0].output || '')
          }
        } else {
          setError('Problem not found')
        }
      })
      .catch(() => setError('Failed to load problem'))
      .finally(() => setLoading(false))
  }, [id])

  // Fetch user's own submissions when tab opens
  useEffect(() => {
    if (activeTab !== 'submissions' || !id) return
    setLoadingSubs(true)
    const token = localStorage.getItem('token')
    fetch(`/api/problems/${id}/submissions`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then(r => r.json())
      .then(j => { if (j.success) setUserSubmissions(j.data) })
      .catch(() => {})
      .finally(() => setLoadingSubs(false))
  }, [activeTab, id])

  // Fetch accepted solutions when tab opens
  useEffect(() => {
    if (activeTab !== 'solutions' || !id) return
    setLoadingSols(true)
    fetch(`/api/problems/${id}/solutions`)
      .then(r => r.json())
      .then(j => { if (j.success) setSolutions(j.data) })
      .catch(() => {})
      .finally(() => setLoadingSols(false))
  }, [activeTab, id])

  function handleLanguageChange(lang) {
    setLanguage(lang)
    setCode(STARTER[lang])
  }

  // Select an example test case by index, or -1 for custom
  function selectExample(idx, examples) {
    setSelectedExample(idx)
    if (idx >= 0 && examples[idx]) {
      setTestInput(examples[idx].input || '')
      setExpectedOutput(examples[idx].output || '')
    } else {
      setTestInput('')
      setExpectedOutput('')
    }
    // clear previous run result when switching test case
    setRunStatus(null)
    setTestOutput('')
  }

  // Map display language names → backend language key
  const LANG_KEY = {
    'Python':     'python',
    'JavaScript': 'javascript',
    'C++':        'cpp',
    'Java':       'java',
    'Go':         'go',
  }

  async function handleRun() {
    setRunStatus('running')
    setIsSubmitMode(false)
    setBottomTab('testresult')
    setTestOutput('')
    setRunError(false)

    const unsupported = ['C++', 'Java', 'Go']
    if (unsupported.includes(language)) {
      setTestOutput(`${language} execution is not supported yet.\nSupported: Python, JavaScript`)
      setRunError(true)
      setRunStatus('done')
      return
    }

    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: LANG_KEY[language] || language.toLowerCase(),
          code,
          input: testInput,
        }),
      })
      const data = await res.json()
      const parts = []
      if (data.output) parts.push(data.output.trimEnd())
      if (data.error)  parts.push(`--- stderr ---\n${data.error.trimEnd()}`)
      setTestOutput(parts.join('\n') || '(no output)')
      setRunError(!!data.error)
    } catch (err) {
      setTestOutput(`Network error: ${err.message}`)
      setRunError(true)
    } finally {
      setRunStatus('done')
    }
  }

  async function handleSubmit() {
    setRunStatus('running')
    setIsSubmitMode(true)
    setSubmitResult(null)
    setBottomTab('testresult')
    const langKey = LANG_KEY[language] || language.toLowerCase()
    try {
      const res = await submitSolution({
        problemId: id,
        code,
        language: langKey,
      })
      if (res.success) {
        setSubmitResult(res.data.submission)
      } else {
        setSubmitResult({ status: 'runtime_error', error: res.message || 'Submission failed' })
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Network error'
      setSubmitResult({ status: 'runtime_error', error: msg })
    } finally {
      setRunStatus('done')
      // Refresh submission history in background
      const token = localStorage.getItem('token')
      fetch(`/api/problems/${id}/submissions`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      }).then(r => r.json()).then(j => { if (j.success) setUserSubmissions(j.data) }).catch(() => {})
    }
  }

  const diffClass = { Easy: 'diff-easy', Medium: 'diff-medium', Hard: 'diff-hard' }

  // Render text with `backtick` → <code> chips, and \n → <br>
  function renderText(text) {
    if (!text) return null
    const parts = text.split(/(`[^`]+`)/g)
    return parts.map((seg, i) => {
      if (seg.startsWith('`') && seg.endsWith('`')) {
        return <code key={i} className="pd-inline-code">{seg.slice(1, -1)}</code>
      }
      // Render newlines as <br> elements
      return seg.split('\n').map((line, j, arr) => (
        <span key={`${i}-${j}`}>{line}{j < arr.length - 1 && <br />}</span>
      ))
    })
  }

  if (loading) return (
    <div className="pd-root">
      <div className="pd-loading">Loading problem...</div>
    </div>
  )
  if (error) return (
    <div className="pd-root">
      <div className="pd-error">{error} — <Link to="/dashboard" className="pd-back-link">Back to problems</Link></div>
    </div>
  )

  const examples = Array.isArray(problem.examples) ? problem.examples : []

  return (
    <div className="pd-root" data-theme={theme}>

      {/* ── TOP BAR ── */}
      <header className="pd-topbar">
        <div className="pd-topbar-left">
          <button className="pd-nav-btn" onClick={() => navigate(-1)} title="Back">←</button>
          <button className="pd-nav-btn" title="Next">→</button>
          <span className="pd-bar-sep" />
          <span className="pd-problem-title">{problem.title}</span>
        </div>

        <div className="pd-topbar-center">
          <button className="pd-run-btn" onClick={handleRun} disabled={runStatus === 'running'}>
            <span className="pd-run-icon">▶</span>
            {runStatus === 'running' ? 'Running...' : 'Run'}
          </button>
          <button className="pd-submit-btn" onClick={handleSubmit} disabled={runStatus === 'running'}>
            Submit
          </button>
        </div>

        <div className="pd-topbar-right">
          <button className="pd-icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link to="/dashboard" className="pd-icon-btn" title="Problems list">☰</Link>
          <div className="pd-avatar-sm">
            {(JSON.parse(localStorage.getItem('user') || '{}')?.username?.[0] || 'U').toUpperCase()}
          </div>
        </div>
      </header>

      {/* ── MAIN SPLIT ── */}
      <div className="pd-body">

        {/* LEFT: description panel */}
        <div className="pd-left" style={{ width: leftWidth }}>
          {/* Tabs */}
          <div className="pd-tabs">
            {['description', 'editorial', 'solutions', 'submissions'].map(tab => (
              <button
                key={tab}
                className={`pd-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="pd-left-content">
            {activeTab === 'description' && (
              <>
                {/* Title row */}
                <h1 className="pd-title">{problem.title}</h1>

                {/* Difficulty + chip buttons row */}
                <div className="pd-meta">
                  <span className={`pd-diff-badge ${diffClass[problem.difficulty] || ''}`}>
                    {problem.difficulty}
                  </span>
                </div>

                {/* Description with inline code chips */}
                <div className="pd-desc">
                  {renderText(problem.description)}
                </div>

                {/* Examples */}
                {examples.length > 0 && examples.map((ex, i) => (
                  <div key={i} className="pd-example">
                    <h3 className="pd-example-title">Example {i + 1}</h3>
                    <div className="pd-example-box">
                      <div className="pd-ex-row">
                        <strong className="pd-ex-label">Input:</strong>
                        <code className="pd-ex-value">{ex.input}</code>
                      </div>
                      <div className="pd-ex-row">
                        <strong className="pd-ex-label">Output:</strong>
                        <code className="pd-ex-value">{ex.output}</code>
                      </div>
                      {ex.explanation && (
                        <div className="pd-ex-row pd-ex-explanation">
                          <strong className="pd-ex-label">Explanation:</strong>
                          <span className="pd-ex-value">{ex.explanation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Constraints */}
                {problem.constraints && (
                  <div className="pd-section">
                    <h3>Constraints</h3>
                    <ul className="pd-constraints">
                      {problem.constraints.split('\n').filter(Boolean).map((c, i) => (
                        <li key={i}>{renderText(c)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Follow-up */}
                {problem.followUp && (
                  <div className="pd-followup">
                    <strong>Follow-up:</strong> {renderText(problem.followUp)}
                  </div>
                )}

                {/* Stats row */}
                <div className="pd-stats-bottom">
                  <div className="pd-stat-item">
                    <span className="pd-stat-label">Accepted</span>
                    <span className="pd-stat-value">{problem.acceptedCount?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="pd-stat-divider" />
                  <div className="pd-stat-item">
                    <span className="pd-stat-label">Submissions</span>
                    <span className="pd-stat-value">{problem.submissionCount?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="pd-stat-divider" />
                  <div className="pd-stat-item">
                    <span className="pd-stat-label">Acceptance Rate</span>
                    <span className="pd-stat-value">{typeof problem.acceptanceRate === 'number' ? problem.acceptanceRate.toFixed(1) + '%' : '—'}</span>
                  </div>
                </div>

                {/* Accordion sections */}
                <div className="pd-accordions">

                  {/* Topics */}
                  {(problem.tags || []).length > 0 && (
                    <Accordion title="Topics" icon="🏷️" defaultOpen>
                      <div className="pd-chip-row">
                        {(problem.tags || []).map(tag => (
                          <span key={tag} className="pd-chip pd-chip-topic">{tag}</span>
                        ))}
                      </div>
                    </Accordion>
                  )}

                  {/* Companies */}
                  {(problem.companies || []).length > 0 && (
                    <Accordion title="Companies" icon="🔒">
                      <div className="pd-chip-row">
                        {(problem.companies || []).map(c => (
                          <span key={c} className="pd-chip pd-chip-company">{c}</span>
                        ))}
                      </div>
                    </Accordion>
                  )}

                  {/* Hints — one accordion per hint */}
                  {(problem.hints || []).map((hint, i) => (
                    <Accordion key={i} title={`Hint ${i + 1}`} icon="💡">
                      <p className="pd-hint-text">{hint}</p>
                    </Accordion>
                  ))}

                  {/* Similar Questions */}
                  {(problem.similarQuestions || []).length > 0 && (
                    <Accordion title="Similar Questions" icon="≡">
                      <div className="pd-similar-list">
                        {(problem.similarQuestions || []).map((sq, i) => (
                          <div key={i} className="pd-similar-item">
                            <span className="pd-similar-title">{sq.title}</span>
                            <span className={`pd-similar-diff ${diffClass[sq.difficulty] || ''}`}>
                              {sq.difficulty}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Accordion>
                  )}

                </div>
              </>
            )}

            {activeTab === 'editorial' && (
              <div className="pd-placeholder">
                <p>Editorial not available yet.</p>
              </div>
            )}

            {activeTab === 'solutions' && (() => {
              const LANG_ICON = { python: '🐍', javascript: '🟨', cpp: '⚙️', java: '☕', go: '🐹' }
              const STATUS_CLS = { accepted: 'pd-sub-ac', wrong_answer: 'pd-sub-wa', runtime_error: 'pd-sub-re', time_limit_exceeded: 'pd-sub-tle', compilation_error: 'pd-sub-ce', running: 'pd-sub-run' }
              return (
                <div className="pd-tab-content">
                  <h3 className="pd-tab-heading">✅ Accepted Solutions</h3>
                  {loadingSols ? (
                    <div className="pd-placeholder"><p>Loading solutions…</p></div>
                  ) : solutions.length === 0 ? (
                    <div className="pd-placeholder"><p>No accepted solutions yet. Be the first!</p></div>
                  ) : (
                    <div className="pd-sub-list">
                      {solutions.map(s => (
                        <div key={s.id} className="pd-sub-row">
                          <span className="pd-sub-status pd-sub-ac">✓ Accepted</span>
                          <span className="pd-sub-lang">{LANG_ICON[s.language] || '💻'} {s.language}</span>
                          <span className="pd-sub-meta">{s.runtime ?? '—'} ms</span>
                          <span className="pd-sub-meta">{s.memory ? (s.memory/1024).toFixed(1)+'MB' : '—'}</span>
                          <span className="pd-sub-user">👤 {s.user?.username || 'user'}</span>
                          <span className="pd-sub-date">{new Date(s.createdAt).toLocaleDateString()}</span>
                          <button className="pd-sub-view-btn" onClick={() => setExpandedCode({ code: s.code, language: s.language, label: `${s.user?.username || 'user'} · ${s.language}` })}>
                            View Code
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}

            {activeTab === 'submissions' && (() => {
              const STATUS_LABEL = { accepted: 'Accepted', wrong_answer: 'Wrong Answer', runtime_error: 'Runtime Error', time_limit_exceeded: 'TLE', memory_limit_exceeded: 'MLE', compilation_error: 'Compile Error', running: 'Running…', pending: 'Pending' }
              const STATUS_CLS   = { accepted: 'pd-sub-ac', wrong_answer: 'pd-sub-wa', runtime_error: 'pd-sub-re', time_limit_exceeded: 'pd-sub-tle', compilation_error: 'pd-sub-ce', running: 'pd-sub-run', pending: 'pd-sub-run' }
              const LANG_ICON    = { python: '🐍', javascript: '🟨', cpp: '⚙️', java: '☕', go: '🐹' }
              const currentUser  = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}') } catch { return {} } })()
              if (!currentUser?.id && !currentUser?.username) {
                return <div className="pd-placeholder"><p>Please <a href="/login" className="pd-back-link">log in</a> to see your submissions.</p></div>
              }
              return (
                <div className="pd-tab-content">
                  <h3 className="pd-tab-heading">📋 My Submissions</h3>
                  {loadingSubs ? (
                    <div className="pd-placeholder"><p>Loading…</p></div>
                  ) : userSubmissions.length === 0 ? (
                    <div className="pd-placeholder"><p>No submissions yet for this problem.</p></div>
                  ) : (
                    <div className="pd-sub-list">
                      {userSubmissions.map(s => (
                        <div key={s.id} className="pd-sub-row">
                          <span className={`pd-sub-status ${STATUS_CLS[s.status] || 'pd-sub-run'}`}>
                            {s.status === 'accepted' ? '✓' : '✗'} {STATUS_LABEL[s.status] || s.status}
                          </span>
                          <span className="pd-sub-lang">{LANG_ICON[s.language] || '💻'} {s.language}</span>
                          <span className="pd-sub-meta">{s.runtime ?? '—'} ms</span>
                          <span className="pd-sub-meta">{s.memory ? (s.memory/1024).toFixed(1)+'MB' : '—'}</span>
                          <span className="pd-sub-meta">{s.testCasesPassed}/{s.totalTestCases} tests</span>
                          <span className="pd-sub-date">{new Date(s.createdAt).toLocaleString()}</span>
                          <button className="pd-sub-view-btn" onClick={() => setExpandedCode({ code: s.code, language: s.language, label: `My Submission · ${new Date(s.createdAt).toLocaleString()}` })}>
                            View Code
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        </div>

        {/* Vertical drag handle — adjusts left/right width */}
        <div className="pd-vdivider" onMouseDown={startLeftDrag} title="Drag to resize" />

        {/* RIGHT: editor panel */}
        <div className="pd-right">

          {/* Language bar */}
          <div className="pd-editor-topbar">
            <div className="pd-lang-wrap">
              <select
                className="pd-lang-select"
                value={language}
                onChange={e => handleLanguageChange(e.target.value)}
              >
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <button className="pd-icon-btn" title="Fullscreen">⛶</button>
          </div>

          {/* Code editor — Monaco */}
          <div className="pd-editor-area">
            <Editor
              height="100%"
              language={MONACO_LANG[language] || 'python'}
              theme={theme === 'light' ? 'vs-light' : 'vs-dark'}
              value={code}
              onChange={val => setCode(val ?? '')}
              onMount={editor => { editorRef.current = editor }}
              options={{
                fontSize: 14,
                fontFamily: "'Cascadia Code', 'Fira Code', 'Consolas', 'Menlo', monospace",
                fontLigatures: true,
                lineNumbers: 'on',
                minimap: { enabled: true },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                tabSize: 4,
                wordWrap: 'off',
                renderLineHighlight: 'line',
                cursorBlinking: 'smooth',
                smoothScrolling: true,
                contextmenu: true,
                selectOnLineNumbers: true,
                roundedSelection: true,
                bracketPairColorization: { enabled: true },
                padding: { top: 12, bottom: 12 },
                scrollbar: {
                  verticalScrollbarSize: 6,
                  horizontalScrollbarSize: 6,
                },
              }}
            />
          </div>

          {/* Horizontal drag handle — adjusts console height */}
          <div className="pd-hdivider" onMouseDown={startConsoleDrag} title="Drag to resize" />

          {/* Bottom: testcase / result */}
          <div className="pd-bottom" style={{ height: consoleHeight }}>
            <div className="pd-bottom-tabs">
              <button
                className={`pd-btab ${bottomTab === 'testcase' ? 'active' : ''}`}
                onClick={() => setBottomTab('testcase')}
              >
                Testcase
              </button>
              <button
                className={`pd-btab ${bottomTab === 'testresult' ? 'active' : ''}`}
                onClick={() => setBottomTab('testresult')}
              >
                Test Result
              </button>
            </div>

            <div className="pd-bottom-body">
              {bottomTab === 'testcase' ? (
                <div className="pd-testcase">
                  {/* Example sub-tabs */}
                  <div className="pd-example-tabs">
                    {examples.map((_, i) => (
                      <button
                        key={i}
                        className={`pd-ex-tab ${selectedExample === i ? 'active' : ''}`}
                        onClick={() => selectExample(i, examples)}
                      >
                        Case {i + 1}
                      </button>
                    ))}
                    <button
                      className={`pd-ex-tab ${selectedExample === -1 ? 'active' : ''}`}
                      onClick={() => selectExample(-1, examples)}
                    >
                      Custom
                    </button>
                  </div>

                  {/* Input area */}
                  <p className="pd-tc-label">
                    {selectedExample >= 0 ? `Input (Example ${selectedExample + 1})` : 'Custom Input'}
                  </p>
                  <textarea
                    className="pd-tc-input"
                    value={testInput}
                    onChange={e => setTestInput(e.target.value)}
                    placeholder="Enter input..."
                    rows={3}
                    readOnly={selectedExample >= 0}
                  />

                  {/* Show expected output for examples */}
                  {selectedExample >= 0 && examples[selectedExample]?.output && (
                    <>
                      <p className="pd-tc-label" style={{ marginTop: '0.5rem' }}>Expected Output</p>
                      <pre className="pd-tc-expected">{examples[selectedExample].output}</pre>
                    </>
                  )}
                </div>
              ) : (
                <div className="pd-testresult">
                  {runStatus === 'running' ? (
                    <p className="pd-tr-pending pd-tr-running">⏳ {isSubmitMode ? 'Submitting...' : 'Running...'}</p>
                  ) : runStatus === 'done' && isSubmitMode && submitResult ? (
                    /* ── Submission verdict ── */
                    (() => {
                      const s = submitResult
                      const statusMap = {
                        accepted:             { label: 'Accepted',              cls: 'pd-verdict-ac' },
                        wrong_answer:         { label: 'Wrong Answer',          cls: 'pd-verdict-wa' },
                        time_limit_exceeded:  { label: 'Time Limit Exceeded',   cls: 'pd-verdict-tle' },
                        memory_limit_exceeded:{ label: 'Memory Limit Exceeded', cls: 'pd-verdict-mle' },
                        runtime_error:        { label: 'Runtime Error',         cls: 'pd-verdict-re' },
                        compilation_error:    { label: 'Compilation Error',     cls: 'pd-verdict-ce' },
                      }
                      const v = statusMap[s.status] || { label: s.status || 'Error', cls: 'pd-verdict-re' }
                      return (
                        <div className="pd-submit-result">
                          <div className={`pd-verdict ${v.cls}`}>
                            {s.status === 'accepted' ? '✓' : '✗'} {v.label}
                          </div>
                          {s.error ? (
                            <pre className="pd-sr-error">{s.error}</pre>
                          ) : (
                            <div className="pd-sr-stats">
                              <div className="pd-sr-stat">
                                <span className="pd-sr-label">Runtime</span>
                                <span className="pd-sr-val">{s.runtime ?? '—'} ms</span>
                              </div>
                              <div className="pd-sr-stat">
                                <span className="pd-sr-label">Memory</span>
                                <span className="pd-sr-val">{s.memory ? (s.memory / 1024).toFixed(1) + ' MB' : '—'}</span>
                              </div>
                              <div className="pd-sr-stat">
                                <span className="pd-sr-label">Test Cases</span>
                                <span className="pd-sr-val">{s.testCasesPassed ?? 0} / {s.totalTestCases ?? 0}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })()
                  ) : runStatus === 'done' ? (
                    <>
                      {/* Run result: Status badge + optional match indicator */}
                      {(() => {
                        const actual = testOutput.trim()
                        const expected = expectedOutput?.trim()
                        const hasExpected = selectedExample >= 0 && expected
                        const matched = hasExpected && !runError && actual === expected
                        const wrongAnswer = hasExpected && !runError && actual !== expected
                        return (
                          <>
                            <div className={`pd-tr-status ${
                              runError        ? 'pd-tr-status-err' :
                              wrongAnswer     ? 'pd-tr-status-wa'  :
                              matched         ? 'pd-tr-status-ac'  :
                              'pd-tr-status-ok'
                            }`}>
                              {runError    ? '✗ Runtime Error' :
                               wrongAnswer ? '✗ Wrong Answer'  :
                               matched     ? '✓ Accepted'      :
                               '✓ Finished'}
                            </div>

                            <div className="pd-tr-grid">
                              <div className="pd-tr-col">
                                <p className="pd-tr-col-label">Input</p>
                                <pre className="pd-tr-output">{testInput || '(empty)'}</pre>
                              </div>
                              <div className="pd-tr-col">
                                <p className="pd-tr-col-label">Your Output</p>
                                <pre className={`pd-tr-output ${wrongAnswer ? 'pd-tr-wrong' : ''}`}>{testOutput}</pre>
                              </div>
                              {hasExpected && (
                                <div className="pd-tr-col">
                                  <p className="pd-tr-col-label">Expected</p>
                                  <pre className="pd-tr-output pd-tr-expected-out">{expected}</pre>
                                </div>
                              )}
                            </div>
                          </>
                        )
                      })()}
                    </>
                  ) : (
                    <p className="pd-tr-pending">You must run your code first</p>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Code viewer modal */}
      {expandedCode && (
        <div className="pd-code-modal-overlay" onClick={() => setExpandedCode(null)}>
          <div className="pd-code-modal" onClick={e => e.stopPropagation()}>
            <div className="pd-code-modal-header">
              <span>{expandedCode.label}</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="pd-sub-view-btn" onClick={() => { setCode(expandedCode.code); const langMap = { python: 'Python', javascript: 'JavaScript', cpp: 'C++', java: 'Java', go: 'Go' }; setLanguage(langMap[expandedCode.language] || 'Python'); setExpandedCode(null) }}>
                  Load into Editor
                </button>
                <button className="pd-code-modal-close" onClick={() => setExpandedCode(null)}>✕</button>
              </div>
            </div>
            <pre className="pd-code-modal-body"><code>{expandedCode.code}</code></pre>
          </div>
        </div>
      )}
    </div>
  )
}
