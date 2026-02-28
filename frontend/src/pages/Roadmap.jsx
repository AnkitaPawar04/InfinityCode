import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import { useTheme } from '../context/ThemeContext'
import './Roadmap.css'

/* ─────────────────────────────────────────────
   QUESTIONS per topic — difficulty + free flag
   (first 1–2 questions are free-to-view;
    Solve / Solution always needs premium)
───────────────────────────────────────────── */
const QUESTIONS = {
  // Beginner
  b1: [
    { id: 'b1q1', title: 'Swap Two Variables',         diff: 'Easy'   },
    { id: 'b1q2', title: 'Check Integer or Float',     diff: 'Easy'   },
    { id: 'b1q3', title: 'Type Conversion Chain',      diff: 'Easy'   },
    { id: 'b1q4', title: 'Overflow Detection',         diff: 'Medium' },
  ],
  b2: [
    { id: 'b2q1', title: 'Read Two Numbers and Add',   diff: 'Easy'   },
    { id: 'b2q2', title: 'Print Pattern',              diff: 'Easy'   },
    { id: 'b2q3', title: 'Format a Receipt',           diff: 'Easy'   },
    { id: 'b2q4', title: 'Multi-line Input Parser',    diff: 'Medium' },
  ],
  b3: [
    { id: 'b3q1', title: 'FizzBuzz',                   diff: 'Easy'   },
    { id: 'b3q2', title: 'Age Classifier',             diff: 'Easy'   },
    { id: 'b3q3', title: 'Leap Year Check',            diff: 'Easy'   },
    { id: 'b3q4', title: 'Calculator with Switch',     diff: 'Easy'   },
    { id: 'b3q5', title: 'Grade Evaluator',            diff: 'Medium' },
  ],
  b4: [
    { id: 'b4q1', title: 'Sum of First N Numbers',     diff: 'Easy'   },
    { id: 'b4q2', title: 'Multiplication Table',       diff: 'Easy'   },
    { id: 'b4q3', title: 'Count Digits',               diff: 'Easy'   },
    { id: 'b4q4', title: 'Fibonacci Sequence',         diff: 'Easy'   },
    { id: 'b4q5', title: 'Nested Loop Star Pattern',   diff: 'Medium' },
  ],
  b5: [
    { id: 'b5q1', title: 'Factorial Function',         diff: 'Easy'   },
    { id: 'b5q2', title: 'Power without Exponent',     diff: 'Easy'   },
    { id: 'b5q3', title: 'Is Prime Checker',           diff: 'Easy'   },
    { id: 'b5q4', title: 'Higher-Order Functions',     diff: 'Medium' },
  ],
  b6: [
    { id: 'b6q1', title: 'Find Maximum in Array',      diff: 'Easy'   },
    { id: 'b6q2', title: 'Reverse an Array',           diff: 'Easy'   },
    { id: 'b6q3', title: 'Rotate Array by K Steps',    diff: 'Medium' },
    { id: 'b6q4', title: 'Remove Duplicates (Sorted)', diff: 'Medium' },
    { id: 'b6q5', title: 'Merge Two Sorted Arrays',    diff: 'Medium' },
  ],
  b7: [
    { id: 'b7q1', title: 'Reverse a String',           diff: 'Easy'   },
    { id: 'b7q2', title: 'Check Palindrome',           diff: 'Easy'   },
    { id: 'b7q3', title: 'Anagram Detection',          diff: 'Easy'   },
    { id: 'b7q4', title: 'Longest Common Prefix',      diff: 'Medium' },
    { id: 'b7q5', title: 'Roman to Integer',           diff: 'Medium' },
  ],
  // Intermediate
  i1: [
    { id: 'i1q1', title: 'Fibonacci (Recursive)',      diff: 'Easy'   },
    { id: 'i1q2', title: 'Tower of Hanoi',             diff: 'Medium' },
    { id: 'i1q3', title: 'Flatten Nested List',        diff: 'Medium' },
    { id: 'i1q4', title: 'Permutations of a String',  diff: 'Medium' },
    { id: 'i1q5', title: 'N-Queens Problem',           diff: 'Hard'   },
  ],
  i2: [
    { id: 'i2q1', title: 'Two Sum',                    diff: 'Easy'   },
    { id: 'i2q2', title: 'Group Anagrams',             diff: 'Medium' },
    { id: 'i2q3', title: 'Longest Unique Substring',   diff: 'Medium' },
    { id: 'i2q4', title: 'Top K Frequent Elements',    diff: 'Medium' },
    { id: 'i2q5', title: 'Subarray Sum Equals K',      diff: 'Medium' },
  ],
  i3: [
    { id: 'i3q1', title: 'Sort Colors (Dutch Flag)',   diff: 'Medium' },
    { id: 'i3q2', title: 'Merge Intervals',            diff: 'Medium' },
    { id: 'i3q3', title: 'Counting Sort',              diff: 'Easy'   },
    { id: 'i3q4', title: 'Kth Largest Element',        diff: 'Medium' },
  ],
  i4: [
    { id: 'i4q1', title: 'Binary Search',              diff: 'Easy'   },
    { id: 'i4q2', title: 'Search in Rotated Array',    diff: 'Medium' },
    { id: 'i4q3', title: 'Find Peak Element',          diff: 'Medium' },
    { id: 'i4q4', title: 'Median of Two Sorted Arrays',diff: 'Hard'   },
  ],
  i5: [
    { id: 'i5q1', title: 'Valid Palindrome II',        diff: 'Easy'   },
    { id: 'i5q2', title: 'Container With Most Water',  diff: 'Medium' },
    { id: 'i5q3', title: '3Sum',                       diff: 'Medium' },
    { id: 'i5q4', title: 'Trapping Rain Water',        diff: 'Hard'   },
  ],
  i6: [
    { id: 'i6q1', title: 'Valid Parentheses',          diff: 'Easy'   },
    { id: 'i6q2', title: 'Implement Queue using Stacks',diff: 'Easy'  },
    { id: 'i6q3', title: 'Largest Rectangle in Histogram', diff: 'Hard' },
    { id: 'i6q4', title: 'Sliding Window Maximum',     diff: 'Hard'   },
  ],
  i7: [
    { id: 'i7q1', title: 'Climbing Stairs',            diff: 'Easy'   },
    { id: 'i7q2', title: 'Coin Change',                diff: 'Medium' },
    { id: 'i7q3', title: 'Longest Increasing Subseq.', diff: 'Medium' },
    { id: 'i7q4', title: '0/1 Knapsack',               diff: 'Medium' },
    { id: 'i7q5', title: 'Edit Distance',              diff: 'Hard'   },
  ],
  i8: [
    { id: 'i8q1', title: 'Jump Game',                  diff: 'Medium' },
    { id: 'i8q2', title: 'Gas Station',                diff: 'Medium' },
    { id: 'i8q3', title: 'Task Scheduler',             diff: 'Medium' },
    { id: 'i8q4', title: 'Minimum Platforms',          diff: 'Medium' },
  ],
  // Expert
  e1: [
    { id: 'e1q1', title: 'Longest Path in Grid (Bitmask)',diff: 'Hard' },
    { id: 'e1q2', title: 'Burst Balloons',             diff: 'Hard'   },
    { id: 'e1q3', title: 'Palindrome Partitioning II', diff: 'Hard'   },
    { id: 'e1q4', title: 'Count Numbers with Digit Sum', diff: 'Hard' },
  ],
  e2: [
    { id: 'e2q1', title: 'Number of Islands',          diff: 'Medium' },
    { id: 'e2q2', title: 'Network Delay Time',         diff: 'Medium' },
    { id: 'e2q3', title: 'Critical Connections',       diff: 'Hard'   },
    { id: 'e2q4', title: 'Cheapest Flights ≤ K Stops', diff: 'Medium' },
    { id: 'e2q5', title: 'Minimum Spanning Tree',      diff: 'Hard'   },
  ],
  e3: [
    { id: 'e3q1', title: 'Lowest Common Ancestor',     diff: 'Medium' },
    { id: 'e3q2', title: 'Binary Tree Maximum Path',   diff: 'Hard'   },
    { id: 'e3q3', title: 'Serialize & Deserialize BT', diff: 'Hard'   },
    { id: 'e3q4', title: 'Heavy-Light Decomposition',  diff: 'Hard'   },
  ],
  e4: [
    { id: 'e4q1', title: 'Range Sum Query (Mutable)',  diff: 'Medium' },
    { id: 'e4q2', title: 'Range Minimum Query',        diff: 'Hard'   },
    { id: 'e4q3', title: 'Count of Smaller Numbers',   diff: 'Hard'   },
  ],
  e5: [
    { id: 'e5q1', title: 'Implement Trie',             diff: 'Medium' },
    { id: 'e5q2', title: 'Word Search II',             diff: 'Hard'   },
    { id: 'e5q3', title: 'Auto-Complete System',       diff: 'Hard'   },
  ],
  e6: [
    { id: 'e6q1', title: 'Single Number',              diff: 'Easy'   },
    { id: 'e6q2', title: 'Counting Bits',              diff: 'Easy'   },
    { id: 'e6q3', title: 'Maximum XOR of Two Numbers', diff: 'Medium' },
    { id: 'e6q4', title: 'Sum of Two Integers (no +)', diff: 'Medium' },
  ],
  e7: [
    { id: 'e7q1', title: 'Count Primes (Sieve)',       diff: 'Medium' },
    { id: 'e7q2', title: 'Pow(x, n) — Fast Exponent',  diff: 'Medium' },
    { id: 'e7q3', title: 'GCD of Strings',             diff: 'Easy'   },
    { id: 'e7q4', title: 'Modular Inverse',            diff: 'Hard'   },
  ],
  e8: [
    { id: 'e8q1', title: 'Convex Hull',                diff: 'Hard'   },
    { id: 'e8q2', title: 'Divide & Conquer DP',        diff: 'Hard'   },
    { id: 'e8q3', title: 'SOS DP (Sum over Subsets)',  diff: 'Hard'   },
    { id: 'e8q4', title: 'Li Chao Tree',               diff: 'Hard'   },
  ],
}

/* ─────────────────── LEVELS ─────────────────── */
const LEVELS = [
  {
    id: 'beginner',
    label: 'Beginner',
    icon: '🟢',
    color: '#10b981',
    bg: 'linear-gradient(135deg,#10b981 0%,#059669 100%)',
    tagline: 'Programming Basics',
    duration: '2–3 weeks',
    steps: [
      { id: 'b1', topic: 'Variables & Data Types',  icon: '📦', desc: 'Learn how to store and work with different kinds of data.' },
      { id: 'b2', topic: 'Input / Output',           icon: '⌨️', desc: 'Read from stdin and print results back to the user.' },
      { id: 'b3', topic: 'Conditions',               icon: '🔀', desc: 'Control flow with if/else and switch statements.' },
      { id: 'b4', topic: 'Loops',                    icon: '🔁', desc: 'Repeat operations with for, while, and do-while loops.' },
      { id: 'b5', topic: 'Functions',                icon: '🔧', desc: 'Break code into reusable blocks. Understand scope.' },
      { id: 'b6', topic: 'Arrays',                   icon: '📋', desc: 'Store collections of data and iterate over them.' },
      { id: 'b7', topic: 'Strings',                  icon: '🔤', desc: 'Manipulate text — reverse, search, parse, format.' },
    ],
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    icon: '🔵',
    color: '#3b82f6',
    bg: 'linear-gradient(135deg,#3b82f6 0%,#2563eb 100%)',
    tagline: 'Problem Solving',
    duration: '4–6 weeks',
    steps: [
      { id: 'i1', topic: 'Recursion',      icon: '🌀', desc: 'Solve problems by having functions call themselves.' },
      { id: 'i2', topic: 'Hashing',        icon: '🗄️', desc: 'Use HashMaps and HashSets for O(1) lookup.' },
      { id: 'i3', topic: 'Sorting',        icon: '📊', desc: 'Master merge sort, quick sort, and counting sort.' },
      { id: 'i4', topic: 'Searching',      icon: '🔍', desc: 'Binary search and its applications on sorted data.' },
      { id: 'i5', topic: 'Two Pointers',   icon: '👆', desc: 'Efficiently scan arrays with two moving indices.' },
      { id: 'i6', topic: 'Stack / Queue',  icon: '📚', desc: 'LIFO and FIFO structures — monotonic stacks, BFS.' },
      { id: 'i7', topic: 'Basic DP',       icon: '🧮', desc: 'Memoization and tabulation for overlapping subproblems.' },
      { id: 'i8', topic: 'Greedy',         icon: '💰', desc: 'Make locally optimal choices that lead to global optimum.' },
    ],
  },
  {
    id: 'expert',
    label: 'Expert',
    icon: '🔴',
    color: '#ef4444',
    bg: 'linear-gradient(135deg,#ef4444 0%,#b91c1c 100%)',
    tagline: 'Competitive Mastery',
    duration: '2–3 months',
    steps: [
      { id: 'e1', topic: 'Advanced DP',        icon: '🧩', desc: 'Bitmask DP, interval DP, digit DP, and optimizations.' },
      { id: 'e2', topic: 'Graph Algorithms',   icon: '🕸️', desc: 'DFS/BFS, Dijkstra, Bellman-Ford, Floyd-Warshall.' },
      { id: 'e3', topic: 'Trees',              icon: '🌳', desc: 'Tree DP, LCA, HLD, Euler tour, centroid decomposition.' },
      { id: 'e4', topic: 'Segment Trees',      icon: '🏗️', desc: 'Range queries and point updates in O(log n).' },
      { id: 'e5', topic: 'Tries',              icon: '📖', desc: 'Prefix trees for fast string operations.' },
      { id: 'e6', topic: 'Bit Manipulation',   icon: '⚙️', desc: 'Powerful tricks using bitwise AND/OR/XOR and shifts.' },
      { id: 'e7', topic: 'Number Theory',      icon: '🔢', desc: 'GCD, primes, modular arithmetic, Euler\'s theorem.' },
      { id: 'e8', topic: 'Optimization',       icon: '🚀', desc: 'Convex hull trick, divide & conquer DP, SOS DP.' },
    ],
  },
]

const DIFF_CLS = { Easy: 'diff-easy', Medium: 'diff-medium', Hard: 'diff-hard' }

/* ─────────────────── PROGRESS HELPERS ─────────────────── */
const STORAGE_KEY = 'rm_progress_v1'
function loadProgress() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} } catch { return {} } }
function saveProgress(p) { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)) }

/* ─────────────────── PREMIUM GATE MODAL ─────────────────── */
function PremiumModal({ action, onClose, onUpgrade }) {
  return (
    <div className="rm-modal-overlay" onClick={onClose}>
      <div className="rm-modal" onClick={e => e.stopPropagation()}>
        <div className="rm-modal-icon">🔒</div>
        <h3 className="rm-modal-title">Premium Required</h3>
        <p className="rm-modal-desc">
          {action === 'solve'
            ? 'Solving problems in the roadmap is a Premium feature. Upgrade to get full access to the editor, test cases, and submissions.'
            : 'Viewing community solutions is a Premium feature. Upgrade to see optimal approaches and explanations.'}
        </p>
        <div className="rm-modal-actions">
          <button className="rm-modal-upgrade" onClick={onUpgrade}>⚡ Upgrade to Premium</button>
          <button className="rm-modal-cancel"  onClick={onClose}>Maybe later</button>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────── QUESTION ROW ─────────────────── */
function QuestionRow({ q, onSolve, onSolution }) {
  return (
    <div className="rm-qrow">
      <span className={`rm-qdiff ${DIFF_CLS[q.diff]}`}>{q.diff}</span>
      <span className="rm-qtitle">{q.title}</span>
      <div className="rm-qbtns">
        <button className="rm-qbtn rm-qbtn--solve" onClick={() => onSolve(q)}>
          ▶ Solve
        </button>
        <button className="rm-qbtn rm-qbtn--solution" onClick={() => onSolution(q)}>
          🔒 Solution
        </button>
      </div>
    </div>
  )
}

/* ─────────────────── STEP ITEM ─────────────────── */
function StepItem({ step, levelColor, completed, onToggle, isLast, index, onSolve, onSolution }) {
  const [expanded, setExpanded] = useState(false)
  const qs = QUESTIONS[step.id] || []

  return (
    <div className={`rm-step ${completed ? 'rm-step--done' : ''}`}>
      {/* Timeline spine */}
      <div className="rm-step-spine">
        <button
          className="rm-step-dot"
          style={completed ? { background: levelColor, borderColor: levelColor } : {}}
          onClick={onToggle}
          title={completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {completed ? '✓' : index + 1}
        </button>
        {!isLast && <div className="rm-spine-line" style={completed ? { background: levelColor } : {}} />}
      </div>

      {/* Content */}
      <div className="rm-step-body">
        {/* Header row */}
        <div className="rm-step-header">
          <span className="rm-step-icon">{step.icon}</span>
          <span className="rm-step-topic">{step.topic}</span>
          <span className="rm-step-problems">{qs.length} problems</span>
          {completed && <span className="rm-step-badge" style={{ background: levelColor }}>Done ✓</span>}
        </div>
        <p className="rm-step-desc">{step.desc}</p>

        {/* Expand / collapse questions */}
        <button
          className="rm-expand-btn"
          style={{ borderColor: expanded ? levelColor : undefined, color: expanded ? levelColor : undefined }}
          onClick={() => setExpanded(e => !e)}
        >
          {expanded ? '▲ Hide Problems' : `▼ View ${qs.length} Problems`}
        </button>

        {/* Question list */}
        {expanded && (
          <div className="rm-qlist">
            {qs.map(q => (
              <QuestionRow key={q.id} q={q} onSolve={onSolve} onSolution={onSolution} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────── LEVEL CARD ─────────────────── */
function LevelCard({ level, progress, active, onClick }) {
  const done = level.steps.filter(s => progress[s.id]).length
  const pct  = Math.round((done / level.steps.length) * 100)
  return (
    <button
      className={`rm-level-card ${active ? 'rm-level-card--active' : ''}`}
      style={active ? { borderColor: level.color, boxShadow: `0 0 0 2px ${level.color}44` } : {}}
      onClick={onClick}
    >
      <div className="rm-lc-icon">{level.icon}</div>
      <div className="rm-lc-info">
        <span className="rm-lc-label">{level.label}</span>
        <span className="rm-lc-tagline">{level.tagline}</span>
      </div>
      <div className="rm-lc-progress">
        <span className="rm-lc-pct" style={{ color: level.color }}>{pct}%</span>
        <div className="rm-lc-bar-wrap">
          <div className="rm-lc-bar" style={{ width: `${pct}%`, background: level.color }} />
        </div>
      </div>
    </button>
  )
}

/* ─────────────────── MAIN PAGE ─────────────────── */
export default function Roadmap() {
  const { theme } = useTheme()
  const navigate  = useNavigate()

  const [activeId,    setActiveId]    = useState('beginner')
  const [progress,    setProgress]    = useState(loadProgress)
  const [modal,       setModal]       = useState(null) // null | 'solve' | 'solution'

  const level = LEVELS.find(l => l.id === activeId)

  const stats = LEVELS.map(l => ({
    ...l,
    done:  l.steps.filter(s => progress[s.id]).length,
    total: l.steps.length,
  }))
  const totalDone  = stats.reduce((a, b) => a + b.done,  0)
  const totalSteps = stats.reduce((a, b) => a + b.total, 0)

  function toggleStep(stepId) {
    setProgress(prev => {
      const next = { ...prev, [stepId]: !prev[stepId] }
      saveProgress(next)
      return next
    })
  }

  const recommendation = (() => {
    for (const lv of LEVELS) {
      const step = lv.steps.find(s => !progress[s.id])
      if (step) return { level: lv, step }
    }
    return null
  })()

  return (
    <div className="rm-root" data-theme={theme}>
      <AppNavbar />

      {/* Premium gate modal */}
      {modal && (
        <PremiumModal
          action={modal}
          onClose={() => setModal(null)}
          onUpgrade={() => { setModal(null); navigate('/premium') }}
        />
      )}

      {/* ── HERO ── */}
      <div className="rm-hero">
        <div className="rm-hero-inner">
          <h1 className="rm-hero-title">🗺️ Learning Roadmap</h1>
          <p className="rm-hero-sub">Beginner → Expert. One step at a time.</p>
          <div className="rm-overall">
            <div className="rm-overall-nums">
              <span className="rm-overall-val">{totalDone}</span>
              <span className="rm-overall-sep"> / </span>
              <span className="rm-overall-total">{totalSteps}</span>
              <span className="rm-overall-lbl"> topics completed</span>
            </div>
            <div className="rm-overall-bar-wrap">
              <div className="rm-overall-bar" style={{ width: `${Math.round((totalDone / totalSteps) * 100)}%` }} />
            </div>
            <span className="rm-overall-pct">{Math.round((totalDone / totalSteps) * 100)}%</span>
          </div>
        </div>
      </div>

      <div className="rm-body">

        {/* Recommendation */}
        {recommendation && (
          <div className="rm-suggest" style={{ borderLeftColor: recommendation.level.color }}>
            <span className="rm-suggest-icon">💡</span>
            <div className="rm-suggest-text">
              <strong>Recommended next:</strong> Practice <em>{recommendation.step.topic}</em>
                in the <strong>{recommendation.level.label}</strong> track.
            </div>
            <button className="rm-suggest-btn" style={{ background: recommendation.level.color }}
              onClick={() => setActiveId(recommendation.level.id)}>Go →</button>
          </div>
        )}

        {/* Level tabs */}
        <div className="rm-level-tabs">
          {LEVELS.map(lv => (
            <LevelCard key={lv.id} level={lv} progress={progress}
              active={activeId === lv.id} onClick={() => setActiveId(lv.id)} />
          ))}
        </div>

        {/* Level header */}
        <div className="rm-level-header" style={{ borderLeftColor: level.color }}>
          <div className="rm-lh-left">
            <div className="rm-lh-badge" style={{ background: level.bg }}>{level.icon} {level.label}</div>
            <div className="rm-lh-meta">
              <span className="rm-lh-tagline">{level.tagline}</span>
              <span className="rm-lh-dot">·</span>
              <span className="rm-lh-duration">⏱️ {level.duration}</span>
              <span className="rm-lh-dot">·</span>
              <span className="rm-lh-count">{stats.find(s => s.id === level.id).done} / {level.steps.length} done</span>
            </div>
          </div>
          {(() => {
            const st = stats.find(s => s.id === level.id)
            const pct = Math.round((st.done / st.total) * 100)
            return (
              <div className="rm-lh-bar-wrap">
                <div className="rm-lh-bar-track">
                  <div className="rm-lh-bar" style={{ width: `${pct}%`, background: level.color }} />
                </div>
                <span className="rm-lh-pct" style={{ color: level.color }}>{pct}%</span>
              </div>
            )
          })()}
        </div>

        {/* Timeline */}
        <div className="rm-timeline">
          {level.steps.map((step, i) => (
            <StepItem
              key={step.id}
              step={step}
              index={i}
              levelColor={level.color}
              completed={!!progress[step.id]}
              onToggle={() => toggleStep(step.id)}
              isLast={i === level.steps.length - 1}
              onSolve={() => setModal('solve')}
              onSolution={() => setModal('solution')}
            />
          ))}
        </div>

        {/* Stats footer */}
        <div className="rm-stats-row">
          {stats.map(st => {
            const pct = Math.round((st.done / st.total) * 100)
            return (
              <div key={st.id} className="rm-stat-card">
                <div className="rm-stat-icon">{st.icon}</div>
                <div className="rm-stat-info">
                  <span className="rm-stat-label">{st.label}</span>
                  <span className="rm-stat-nums" style={{ color: st.color }}>{st.done}/{st.total}</span>
                </div>
                <div className="rm-stat-ring-wrap">
                  <svg viewBox="0 0 36 36" className="rm-stat-ring">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke={st.color} strokeWidth="3"
                      strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset="25" strokeLinecap="round" />
                  </svg>
                  <span className="rm-stat-ring-pct" style={{ color: st.color }}>{pct}%</span>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </div>
  )
}
