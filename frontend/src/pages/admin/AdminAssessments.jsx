import { useState, useEffect, useCallback } from 'react'
import AdminNavbar from '../../components/AdminNavbar'
import { useTheme } from '../../context/ThemeContext'
import '../admin/AdminDashboard.css'

const API = (path, opts = {}) => {
  const token = localStorage.getItem('token')
  return fetch('/api/admin' + path, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...opts
  }).then(r => r.json())
}

const DIFF_CLR = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

/* ─────────────────────── Category Config ─────────────────────── */
const CATEGORIES = [
  {
    key: 'java',
    label: 'Java',
    icon: '☕',
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.12)',
    desc: 'OOP, collections, threads, JVM concepts',
    qTypes: ['mcq', 'output', 'true-false', 'coding', 'short-answer'],
    suggestedDifficulty: 'Medium',
    duration: 45,
    placeholders: {
      mcq:    'e.g. Which keyword is used to inherit a class in Java?',
      output: 'What will be the output of this Java snippet?\n```java\nSystem.out.println(10 / 3);\n```',
      coding: 'Explain the difference between ArrayList and LinkedList.',
    },
    templates: [
      { type: 'mcq', question: 'Which keyword is used to inherit a class in Java?', options: ['extends', 'implements', 'inherits', 'super'], correct: 0, marks: 1 },
      { type: 'true-false', question: 'Java supports multiple inheritance through classes.', options: ['True', 'False'], correct: 1, marks: 1 },
      { type: 'output', question: 'What is the output of: System.out.println(5 % 2);', options: ['0', '1', '2', '2.5'], correct: 1, marks: 2 },
    ],
  },
  {
    key: 'cpp',
    label: 'C++',
    icon: '⚙️',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.12)',
    desc: 'Pointers, STL, memory management, templates',
    qTypes: ['mcq', 'output', 'true-false', 'coding', 'short-answer'],
    suggestedDifficulty: 'Hard',
    duration: 60,
    placeholders: {
      mcq:    'e.g. What does the `virtual` keyword do in C++?',
      output: 'What is the output of this C++ code?\n```cpp\nint x = 5; cout << x++;\n```',
      coding: 'Explain the difference between stack and heap memory.',
    },
    templates: [
      { type: 'mcq', question: 'What does the `virtual` keyword enable in C++?', options: ['Polymorphism', 'Encapsulation', 'Abstraction', 'Inheritance'], correct: 0, marks: 1 },
      { type: 'output', question: 'What is the output of: int x=5; cout << x++;', options: ['5', '6', 'Error', '0'], correct: 0, marks: 2 },
      { type: 'true-false', question: 'A destructor can be overloaded in C++.', options: ['True', 'False'], correct: 1, marks: 1 },
    ],
  },
  {
    key: 'python',
    label: 'Python',
    icon: '🐍',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.12)',
    desc: 'Syntax, data types, comprehensions, OOP, libraries',
    qTypes: ['mcq', 'output', 'true-false', 'short-answer', 'coding'],
    suggestedDifficulty: 'Easy',
    duration: 30,
    placeholders: {
      mcq:    'e.g. Which data type is immutable in Python?',
      output: 'What will print([1,2,3][::-1]) output?',
      coding: 'What is a list comprehension? Give an example.',
    },
    templates: [
      { type: 'mcq', question: 'Which of the following is immutable in Python?', options: ['List', 'Dictionary', 'Tuple', 'Set'], correct: 2, marks: 1 },
      { type: 'output', question: 'What is the output of: print(type(5/2))', options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", 'Error'], correct: 1, marks: 1 },
      { type: 'true-false', question: 'Python is a statically typed language.', options: ['True', 'False'], correct: 1, marks: 1 },
    ],
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    icon: '🟨',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)',
    desc: 'DOM, closures, async/await, ES6+, callbacks',
    qTypes: ['mcq', 'output', 'true-false', 'coding', 'short-answer'],
    suggestedDifficulty: 'Medium',
    duration: 40,
    placeholders: {
      mcq:    'e.g. What does `===` check in JavaScript?',
      output: 'What is the output of: console.log(typeof null)?',
      coding: 'Explain event bubbling in JavaScript.',
    },
    templates: [
      { type: 'mcq', question: 'What does === check in JavaScript?', options: ['Value only', 'Type only', 'Value and type', 'Reference'], correct: 2, marks: 1 },
      { type: 'output', question: 'What is the output of: console.log(typeof null)', options: ["'null'", "'object'", "'undefined'", 'Error'], correct: 1, marks: 2 },
      { type: 'true-false', question: 'var declarations are block-scoped in JavaScript.', options: ['True', 'False'], correct: 1, marks: 1 },
    ],
  },
  {
    key: 'cs',
    label: 'Core CS',
    icon: '🖥️',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.12)',
    desc: 'DS & Algo, OS, DBMS, Computer Networks',
    qTypes: ['mcq', 'true-false', 'short-answer', 'coding'],
    suggestedDifficulty: 'Medium',
    duration: 60,
    placeholders: {
      mcq:    'e.g. Which sorting algorithm has O(n log n) worst-case complexity?',
      coding: 'Explain the difference between a process and a thread.',
      'short-answer': 'What is deadlock? State its necessary conditions.',
    },
    templates: [
      { type: 'mcq', question: 'Which sorting algorithm guarantees O(n log n) in the worst case?', options: ['Quick Sort', 'Merge Sort', 'Bubble Sort', 'Insertion Sort'], correct: 1, marks: 2 },
      { type: 'mcq', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], correct: 2, marks: 1 },
      { type: 'true-false', question: 'A binary tree with n nodes has exactly n-1 edges.', options: ['True', 'False'], correct: 0, marks: 1 },
    ],
  },
  {
    key: 'aptitude',
    label: 'Aptitude',
    icon: '🧮',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.12)',
    desc: 'Quantitative, logical reasoning, verbal ability',
    qTypes: ['mcq', 'true-false', 'short-answer'],
    suggestedDifficulty: 'Medium',
    duration: 30,
    placeholders: {
      mcq:    'e.g. A train travels 60 km in 45 minutes. What is its speed in km/h?',
      'short-answer': 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    },
    templates: [
      { type: 'mcq', question: 'A train travels 90 km in 60 minutes. What is its speed in km/h?', options: ['60', '90', '120', '150'], correct: 1, marks: 2 },
      { type: 'mcq', question: 'What comes next: 1, 4, 9, 16, 25, ?', options: ['30', '36', '49', '32'], correct: 1, marks: 1 },
      { type: 'true-false', question: 'If A > B and B > C, then A > C.', options: ['True', 'False'], correct: 0, marks: 1 },
    ],
  },
  {
    key: 'general',
    label: 'General',
    icon: '🌐',
    color: '#64748b',
    bg: 'rgba(100,116,139,0.12)',
    desc: 'Mixed topics, general knowledge, HR round',
    qTypes: ['mcq', 'true-false', 'short-answer'],
    suggestedDifficulty: 'Easy',
    duration: 20,
    placeholders: {
      mcq:    'e.g. Which company developed the React framework?',
      'short-answer': 'Describe yourself in 3 words.',
    },
    templates: [
      { type: 'mcq', question: 'Which company developed the React library?', options: ['Google', 'Facebook (Meta)', 'Microsoft', 'Twitter'], correct: 1, marks: 1 },
      { type: 'true-false', question: 'An API is a set of rules allowing programs to communicate.', options: ['True', 'False'], correct: 0, marks: 1 },
    ],
  },
]

const CAT_BY_KEY = Object.fromEntries(CATEGORIES.map(c => [c.key, c]))

const TYPE_LABELS = {
  mcq: 'MCQ', 'true-false': 'True / False', 'short-answer': 'Short Answer',
  output: 'Output Prediction', debug: 'Debugging', coding: 'Coding Concept',
}

/* ─────────────────────── Step 1: Category Picker ─────────────────────── */
function CategoryPicker({ onSelect }) {
  const [hovered, setHovered] = useState(null)
  return (
    <div className="ad-modal-overlay">
      <div className="ad-modal" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <h2>📝 New Assessment — Choose Category</h2>
        </div>
        <div className="ad-modal-body">
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Select a category to get tailored question types and starter templates.
          </p>
          <div className="ad-cat-grid">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`ad-cat-card ${hovered === cat.key ? 'ad-cat-card--hov' : ''}`}
                style={{ '--cat-color': cat.color, '--cat-bg': cat.bg }}
                onMouseEnter={() => setHovered(cat.key)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect(cat.key)}
              >
                <span className="ad-cat-icon">{cat.icon}</span>
                <span className="ad-cat-label">{cat.label}</span>
                <span className="ad-cat-desc">{cat.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────── Step 2: Quiz Builder ─────────────────────── */
function AssessmentModal({ initial, categoryKey, onClose, onSave }) {
  const cat = CAT_BY_KEY[categoryKey || initial?.language || 'general']

  const makeBlank = () => ({
    title: '', description: '',
    difficulty: cat.suggestedDifficulty,
    language: cat.key,
    duration: cat.duration,
    totalMarks: 0, passingMarks: 0,
    questions: cat.templates.map(t => ({ ...t }))
  })

  const [form, setForm]     = useState(() => initial
    ? { ...initial, questions: initial.questions?.map(q => ({ ...q })) || [] }
    : makeBlank()
  )
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  // recalc marks whenever questions change
  useEffect(() => {
    const totalMarks = form.questions.reduce((s, q) => s + (Number(q.marks) || 0), 0)
    setForm(f => ({ ...f, totalMarks, passingMarks: Math.round(totalMarks * 0.4) }))
  }, [form.questions.length, form.questions.map(q => q.marks).join(',')])

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const setQ = (i, k, v) => setForm(f => {
    const qs = [...f.questions]; qs[i] = { ...qs[i], [k]: v }
    const totalMarks = qs.reduce((s, q) => s + (Number(q.marks) || 0), 0)
    return { ...f, questions: qs, totalMarks, passingMarks: Math.round(totalMarks * 0.4) }
  })

  const setOpt = (qi, oi, v) => setForm(f => {
    const qs = [...f.questions]
    const opts = [...(qs[qi].options || [])]
    opts[oi] = v
    qs[qi] = { ...qs[qi], options: opts }
    return { ...f, questions: qs }
  })

  const addQ = (type) => {
    const base = { question: '', correct: 0, marks: 1, type }
    let newQ
    if (type === 'true-false')   newQ = { ...base, options: ['True', 'False'] }
    else if (type === 'short-answer') newQ = { ...base, answer: '' }
    else newQ = { ...base, options: ['', '', '', ''] }
    setForm(f => {
      const qs = [...f.questions, newQ]
      const totalMarks = qs.reduce((s, q) => s + (Number(q.marks) || 0), 0)
      return { ...f, questions: qs, totalMarks, passingMarks: Math.round(totalMarks * 0.4) }
    })
  }

  const removeQ = i => setForm(f => {
    const qs = f.questions.filter((_, j) => j !== i)
    const totalMarks = qs.reduce((s, q) => s + (Number(q.marks) || 0), 0)
    return { ...f, questions: qs, totalMarks, passingMarks: Math.round(totalMarks * 0.4) }
  })

  const handleSave = async () => {
    if (!form.title.trim()) return setError('Title is required')
    if (form.questions.length === 0) return setError('Add at least one question')
    if (form.questions.some(q => !q.question.trim())) return setError('All questions need text')
    setSaving(true); setError('')
    try {
      const url    = initial ? `/assessments/${initial.id}` : '/assessments'
      const method = initial ? 'PUT' : 'POST'
      const res    = await API(url, { method, body: JSON.stringify(form) })
      if (res.success) { onSave(res.data); onClose() }
      else setError(res.message || 'Server error')
    } catch { setError('Failed to save') }
    setSaving(false)
  }

  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal ad-modal--quiz" onClick={e => e.stopPropagation()}>
        {/* Header with category badge */}
        <div className="ad-modal-header" style={{ borderBottom: `2px solid ${cat.color}30` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1.4rem' }}>{cat.icon}</span>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.05rem' }}>
                {initial ? 'Edit' : 'Create'} Assessment
              </h2>
              <span className="ad-cat-pill" style={{ '--cat-color': cat.color, '--cat-bg': cat.bg }}>
                {cat.label}
              </span>
            </div>
          </div>
          <button className="ad-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="ad-modal-body">
          {error && <div className="ad-error">{error}</div>}

          {/* Row 1: Title + settings */}
          <div className="ad-form-row">
            <div className="ad-form-group" style={{ flex: 2 }}>
              <label>Title *</label>
              <input
                value={form.title}
                onChange={e => setField('title', e.target.value)}
                placeholder={`e.g. ${cat.label} Fundamentals Quiz`}
              />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => setField('difficulty', e.target.value)}>
                {['Easy','Medium','Hard'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Duration (min)</label>
              <input type="number" min="5" value={form.duration} onChange={e => setField('duration', Number(e.target.value))} />
            </div>
          </div>

          <div className="ad-form-group">
            <label>Description</label>
            <textarea rows={2} value={form.description}
              onChange={e => setField('description', e.target.value)}
              placeholder={`A ${cat.label} assessment covering: ${cat.desc}`} />
          </div>

          {/* Marks summary */}
          <div className="ad-form-row">
            <div className="ad-form-group ad-form-sm">
              <label>Total Marks</label>
              <input type="number" value={form.totalMarks} readOnly />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Passing Marks (40%)</label>
              <input type="number" value={form.passingMarks} readOnly />
            </div>
            <div className="ad-form-group ad-form-sm">
              <label>Questions</label>
              <input type="number" value={form.questions.length} readOnly />
            </div>
          </div>

          {/* Add-question toolbar — category-filtered */}
          <div className="ad-qbar" style={{ borderColor: `${cat.color}40` }}>
            <span className="ad-qbar-label" style={{ color: cat.color }}>
              {cat.icon} Add Question
            </span>
            <div className="ad-qbar-btns">
              {cat.qTypes.map(type => (
                <button
                  key={type}
                  className="ad-act-btn ad-qtype-btn"
                  style={{ '--q-color': cat.color }}
                  onClick={() => addQ(type)}
                >
                  + {TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          {/* Questions list */}
          {form.questions.length === 0 && (
            <div className="ad-empty" style={{ padding: '1.5rem', fontSize: '0.85rem' }}>
              No questions yet. Use the buttons above to add questions.
            </div>
          )}

          {form.questions.map((q, i) => {
            const isTF = q.type === 'true-false'
            const isSA = q.type === 'short-answer'
            const opts = isTF ? ['True', 'False'] : (q.options || ['','','',''])
            const placeholder = cat.placeholders?.[q.type] || cat.placeholders?.mcq || 'Question text…'

            return (
              <div key={i} className="ad-q-block" style={{ borderLeftColor: cat.color }}>
                <div className="ad-q-header">
                  <span className="ad-q-num" style={{ background: `${cat.color}22`, color: cat.color }}>
                    Q{i + 1}
                  </span>
                  <span className="ad-q-type-badge" style={{ background: `${cat.color}18`, color: cat.color }}>
                    {TYPE_LABELS[q.type] || q.type}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginLeft: 'auto' }}>
                    <label style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Marks</label>
                    <input
                      type="number" min="1" value={q.marks}
                      onChange={e => setQ(i, 'marks', Number(e.target.value))}
                      style={{ width: 52, textAlign: 'center', padding: '0.2rem 0.3rem' }}
                    />
                    {form.questions.length > 1 && (
                      <button onClick={() => removeQ(i)}
                        style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', lineHeight: 1 }}>
                        🗑
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  rows={isSA ? 2 : 2}
                  value={q.question}
                  onChange={e => setQ(i, 'question', e.target.value)}
                  placeholder={placeholder}
                />

                {isSA ? (
                  <div className="ad-sa-block">
                    <label style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      Expected / Model Answer
                    </label>
                    <textarea
                      rows={2}
                      value={q.answer || ''}
                      onChange={e => setQ(i, 'answer', e.target.value)}
                      placeholder="Model answer for this question…"
                    />
                  </div>
                ) : (
                  opts.map((opt, oi) => (
                    <div key={oi} className="ad-opt-row">
                      <input
                        type="radio" name={`q${i}`} checked={q.correct === oi}
                        onChange={() => setQ(i, 'correct', oi)}
                      />
                      <span className="ad-opt-lbl" style={{ color: q.correct === oi ? cat.color : undefined }}>
                        {isTF ? (oi === 0 ? '✓' : '✗') : String.fromCharCode(65 + oi)}
                      </span>
                      {isTF ? (
                        <span className="ad-tf-opt" style={{ borderColor: q.correct === oi ? cat.color : undefined }}>
                          {opt}
                        </span>
                      ) : (
                        <input
                          value={opt}
                          onChange={e => setOpt(i, oi, e.target.value)}
                          placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                          style={{ borderColor: q.correct === oi ? `${cat.color}80` : undefined }}
                        />
                      )}
                      {q.correct === oi && (
                        <span style={{ fontSize: '0.7rem', color: cat.color, fontWeight: 700 }}>✓ correct</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )
          })}
        </div>

        <div className="ad-modal-footer">
          <button className="ad-btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="ad-btn-save"
            style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}cc)` }}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : initial ? '💾 Update Assessment' : `${cat.icon} Create ${cat.label} Quiz`}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Results Modal ── */
function ResultsModal({ assessment, onClose }) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    API(`/assessments/${assessment.id}/results`).then(r => {
      if (r.success) setResults(r.data)
      setLoading(false)
    })
  }, [assessment.id])
  return (
    <div className="ad-modal-overlay" onClick={onClose}>
      <div className="ad-modal ad-modal--sm" onClick={e => e.stopPropagation()}>
        <div className="ad-modal-header">
          <h2>📊 Results — {assessment.title}</h2>
          <button className="ad-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ad-modal-body">
          {loading ? <div className="ad-loading">Loading…</div> : results.length === 0 ? (
            <div className="ad-empty"><p>No submissions yet.</p></div>
          ) : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>User</th><th>Score</th><th>%</th><th>Rank</th><th>Passed</th><th>Violations</th><th>Time</th></tr></thead>
                <tbody>
                  {results.map(r => (
                    <tr key={r.id}>
                      <td className="ad-td-name">{r.userId?.slice(0, 8)}…</td>
                      <td>{r.score}</td>
                      <td>{r.percentage ?? '—'}%</td>
                      <td style={{ color: '#a78bfa', fontWeight: 700 }}>{r.rank || '—'}</td>
                      <td><span className={`ad-bool-badge ${r.passed ? 'ad-bool-yes' : 'ad-bool-no'}`}>{r.passed ? '✓' : '✗'}</span></td>
                      <td className="ad-td-muted">{r.violations ?? 0}</td>
                      <td className="ad-td-muted">{r.timeTaken ? `${Math.floor(r.timeTaken / 60)}m${r.timeTaken % 60}s` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="ad-modal-footer"><button className="ad-btn-cancel" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}

/* ── Main Page ── */
export default function AdminAssessments() {
  const { theme }    = useTheme()
  const [assessments, setAssessments] = useState([])
  const [loading,     setLoading]     = useState(true)
  // modal: null | 'pick-category' | { categoryKey, initial }
  const [modal,    setModal]    = useState(null)
  const [resModal, setResModal] = useState(null)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    const r = await API('/assessments').catch(() => null)
    if (r?.success) setAssessments(r.data)
    setLoading(false)
  }, [])

  useEffect(() => { fetch_() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this assessment?')) return
    const r = await API(`/assessments/${id}`, { method: 'DELETE' })
    if (r.success) fetch_()
  }

  const handleToggle = async (a) => {
    await API(`/assessments/${a.id}`, { method: 'PUT', body: JSON.stringify({ isActive: !a.isActive }) })
    fetch_()
  }

  const openCreate = () => setModal('pick-category')
  const openEdit   = (a)  => setModal({ categoryKey: a.language, initial: a })
  const closeModal = ()   => setModal(null)
  const afterSave  = ()   => { fetch_(); closeModal() }

  return (
    <div className="ad-root" data-theme={theme}>
      <AdminNavbar />
      <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto', paddingTop: '80px' }}>

        <div className="ad-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="ad-page-title">📝 Assessments</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
              {assessments.length} total assessments
            </p>
          </div>
          <button className="ad-create-btn" onClick={openCreate}>+ Create Assessment</button>
        </div>

        {loading ? (
          <div className="ad-loading">Loading…</div>
        ) : assessments.length === 0 ? (
          <div className="ad-empty">
            <div className="ad-empty-icon">📝</div>
            <p>No assessments yet. Create your first one!</p>
            <button className="ad-create-btn" onClick={openCreate}>+ Create Assessment</button>
          </div>
        ) : (
          <div className="ad-assess-grid">
            {assessments.map(a => {
              const cat = CAT_BY_KEY[a.language] || CAT_BY_KEY.general
              return (
                <div key={a.id} className="ad-assess-card" style={{ borderTop: `3px solid ${cat.color}` }}>
                  <div className="ad-assess-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '1.1rem' }}>{cat.icon}</span>
                      <span className="ad-assess-title">{a.title}</span>
                    </div>
                    <span className="ad-diff-badge" style={{ color: DIFF_CLR[a.difficulty] }}>{a.difficulty}</span>
                  </div>
                  {a.description && <p className="ad-assess-desc">{a.description}</p>}
                  <div className="ad-assess-meta">
                    <span className="ad-cat-pill" style={{ '--cat-color': cat.color, '--cat-bg': cat.bg, fontSize: '0.7rem' }}>{cat.label}</span>
                    <span>⏱ {a.duration}min</span>
                    <span>📝 {(a.questions || []).length} Qs</span>
                    <span>🎯 {a.totalMarks}pts</span>
                    <span>👥 {a.attempts ?? 0} attempts</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                    <button
                      className={`ad-bool-badge ${a.isActive ? 'ad-bool-yes' : 'ad-bool-no'}`}
                      onClick={() => handleToggle(a)}
                      style={{ cursor: 'pointer', border: 'none', background: 'inherit', fontSize: '0.75rem' }}
                    >
                      {a.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </button>
                  </div>
                  <div className="ad-assess-actions">
                    <button className="ad-act-btn" onClick={() => setResModal(a)}>📊 Results</button>
                    <button className="ad-act-btn" onClick={() => openEdit(a)}>✏️ Edit</button>
                    <button className="ad-act-btn ad-act-danger" onClick={() => handleDelete(a.id)}>🗑 Delete</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Step 1: Pick category */}
      {modal === 'pick-category' && (
        <div onClick={closeModal}>
          <CategoryPicker onSelect={key => setModal({ categoryKey: key, initial: null })} />
        </div>
      )}

      {/* Step 2: Quiz builder */}
      {modal && modal !== 'pick-category' && (
        <AssessmentModal
          key={modal.categoryKey}
          categoryKey={modal.categoryKey}
          initial={modal.initial}
          onClose={closeModal}
          onSave={afterSave}
        />
      )}

      {resModal && <ResultsModal assessment={resModal} onClose={() => setResModal(null)} />}
    </div>
  )
}
