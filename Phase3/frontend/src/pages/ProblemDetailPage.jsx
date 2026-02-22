import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './ProblemDetailPage.css'

const LANGUAGES = ['C++', 'Python', 'Java', 'JavaScript', 'Go']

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

function LineNumbers({ code }) {
  const lines = code.split('\n').length
  return (
    <div className="line-nums" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i + 1}>{i + 1}</span>
      ))}
    </div>
  )
}

// Accordion component for collapsible sections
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
  const textareaRef = useRef(null)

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

  function handleSubmit() {
    setRunStatus('running')
    setBottomTab('testresult')
    setTimeout(() => {
      setTestOutput('// Submission received.\n// Judging... (execution engine coming soon)')
      setRunStatus('done')
    }, 1000)
  }

  // handle Tab key inside textarea
  function handleKeyDown(e) {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = textareaRef.current
      const start = ta.selectionStart
      const end   = ta.selectionEnd
      const next  = code.substring(0, start) + '    ' + code.substring(end)
      setCode(next)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4
      })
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
        <div className="pd-left">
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

            {activeTab === 'solutions' && (
              <div className="pd-placeholder">
                <p>Community solutions coming soon.</p>
              </div>
            )}

            {activeTab === 'submissions' && (
              <div className="pd-placeholder">
                <p>Your submissions will appear here.</p>
              </div>
            )}
          </div>
        </div>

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

          {/* Code editor */}
          <div className="pd-editor-area">
            <LineNumbers code={code} />
            <textarea
              ref={textareaRef}
              className="pd-editor-textarea"
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
            />
          </div>

          {/* Bottom: testcase / result */}
          <div className="pd-bottom">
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
                    <p className="pd-tr-pending pd-tr-running">⏳ Running...</p>
                  ) : runStatus === 'done' ? (
                    <>
                      {/* Status badge + optional match indicator */}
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
    </div>
  )
}
