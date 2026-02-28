import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNavbar from '../../components/AppNavbar'
import LanguageCard from '../../components/assessment/LanguageCard'
import { useTheme } from '../../context/ThemeContext'
import './AssessmentHome.css'

const LANGUAGES = [
  {
    id: 'java',
    label: 'Java',
    icon: '☕',
    color: '#f97316',
    gradient: 'linear-gradient(135deg,#f97316,#dc2626)',
    desc: 'OOP, Collections, Streams, Concurrency',
    topics: ['OOP Concepts', 'Data Structures', 'Threads', 'Spring Basics']
  },
  {
    id: 'cpp',
    label: 'C++',
    icon: '⚙️',
    color: '#60a5fa',
    gradient: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
    desc: 'STL, Pointers, Memory Management, Templates',
    topics: ['Pointers', 'STL', 'OOPS', 'Templates']
  },
  {
    id: 'python',
    label: 'Python',
    icon: '🐍',
    color: '#facc15',
    gradient: 'linear-gradient(135deg,#eab308,#16a34a)',
    desc: 'Data types, Comprehensions, Libraries, OOP',
    topics: ['Lists & Dicts', 'Decorators', 'Generators', 'NumPy Basics']
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    icon: '🟨',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg,#f59e0b,#d97706)',
    desc: 'ES6+, Async/Await, DOM, React Concepts',
    topics: ['Closures', 'Promises', 'Event Loop', 'Prototype']
  },
  {
    id: 'cs',
    label: 'Core CS',
    icon: '🖥️',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    desc: 'OS, DBMS, Networks, Algorithms',
    topics: ['OS Concepts', 'SQL Queries', 'Networking', 'Algorithms']
  },
  {
    id: 'aptitude',
    label: 'Aptitude',
    icon: '🧮',
    color: '#34d399',
    gradient: 'linear-gradient(135deg,#10b981,#0891b2)',
    desc: 'Quantitative, Logical, Verbal Reasoning',
    topics: ['Percentages', 'Puzzles', 'Series', 'Analogy']
  },
  {
    id: 'general',
    label: 'General',
    icon: '📚',
    color: '#94a3b8',
    gradient: 'linear-gradient(135deg,#64748b,#475569)',
    desc: 'Mixed topics, general knowledge, HR rounds',
    topics: ['Mixed', 'Trivia', 'Soft Skills', 'HR']
  },
]

const authGet = path =>
  fetch('/api' + path, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    .then(r => r.json())

export default function AssessmentHome() {
  const { theme }  = useTheme()
  const navigate   = useNavigate()
  const [counts,       setCounts]       = useState({})
  const [successRates, setSuccessRates] = useState({})
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    // Fetch assessments (for counts) + user analytics in parallel
    Promise.all([
      authGet('/assessments'),
      authGet('/assessments/analytics/me'),
    ]).then(([rl, ra]) => {
      if (rl.success) {
        const map = {}
        rl.data.forEach(a => {
          const lang = a.language || 'general'
          map[lang] = (map[lang] || 0) + 1
        })
        setCounts(map)
      }
      if (ra.success && ra.data?.weakTopics) {
        const rateMap = {}
        ra.data.weakTopics.forEach(t => { rateMap[t.language] = t.successRate })
        setSuccessRates(rateMap)
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const totalTests = Object.values(counts).reduce((s, v) => s + v, 0)

  return (
    <div className="ah-root" data-theme={theme}>
      <AppNavbar />

      {/* ── Hero ── */}
      <div className="ah-hero">
        <div className="ah-hero-badge">Assessment Center</div>
        <h1 className="ah-hero-title">Test Your Skills.<br/>Prove Your Expertise.</h1>
        <p className="ah-hero-sub">
          Attempt monitored skill assessments with anti-cheat, live camera, and auto-evaluation.
        </p>
        <div className="ah-hero-stats">
          <div className="ah-hs-item"><span className="ah-hs-val">{totalTests}</span><span className="ah-hs-label">Tests Available</span></div>
          <div className="ah-hs-sep" />
          <div className="ah-hs-item"><span className="ah-hs-val">6</span><span className="ah-hs-label">Categories</span></div>
          <div className="ah-hs-sep" />
          <div className="ah-hs-item"><span className="ah-hs-val">MCQ</span><span className="ah-hs-label">Format</span></div>
          <div className="ah-hs-sep" />
          <div className="ah-hs-item"><span className="ah-hs-val">Auto</span><span className="ah-hs-label">Evaluated</span></div>
        </div>
      </div>

      {/* ── Feature chips ── */}
      <div className="ah-features">
        {['📷 Camera Monitoring', '🔒 Tab Lock', '⛶ Fullscreen Mode', '⏱ Auto Timer', '📊 Instant Results', '🎯 Skill Tracking'].map(f => (
          <span key={f} className="ah-feat-chip">{f}</span>
        ))}
      </div>

      {/* ── Language grid ── */}
      <div className="ah-container">
        <h2 className="ah-section-title">Choose Your Category</h2>

        {loading ? (
          <div className="ah-loading">Loading assessments…</div>
        ) : (
          <div className="ah-grid">
            {LANGUAGES.map(lang => (
              <LanguageCard
                key={lang.id}
                icon={lang.icon}
                title={lang.label}
                language={lang.id}
                gradient={lang.gradient}
                color={lang.color}
                topics={lang.topics}
                count={counts[lang.id] || 0}
                successRate={successRates[lang.id] ?? null}
                onClick={id => navigate(`/assessments/${id}`)}
              />
            ))}
          </div>
        )}

        {/* ── How it works ── */}
        <div className="ah-how">
          <h2 className="ah-section-title">How It Works</h2>
          <div className="ah-steps">
            {[
              { num: '01', icon: '🎯', title: 'Choose Category', desc: 'Select language or subject area' },
              { num: '02', icon: '📋', title: 'Pick Assessment', desc: 'Filter by difficulty, duration' },
              { num: '03', icon: '🔒', title: 'Enter Test Room', desc: 'Camera, fullscreen, tab-lock enabled' },
              { num: '04', icon: '⏱', title: 'Answer Questions', desc: 'MCQ, debug, output prediction' },
              { num: '05', icon: '📊', title: 'View Results', desc: 'Score, percentage, feedback' },
            ].map(s => (
              <div key={s.num} className="ah-step">
                <div className="ah-step-num">{s.num}</div>
                <div className="ah-step-icon">{s.icon}</div>
                <h4 className="ah-step-title">{s.title}</h4>
                <p className="ah-step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
