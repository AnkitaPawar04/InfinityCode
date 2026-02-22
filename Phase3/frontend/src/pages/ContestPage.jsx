import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import './ContestPage.css'


/* ── mock data (replace with API when ready) ── */
const UPCOMING = [
  {
    id: 1,
    type: 'Weekly',
    name: 'Weekly Contest #12',
    startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    color: 'orange',
  },
  {
    id: 2,
    type: 'Biweekly',
    name: 'Biweekly Contest #6',
    startTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
    color: 'purple',
  },
]

const PAST_CONTESTS = [
  { id: 11, name: 'Weekly Contest #11',    date: 'Sun, Feb 15, 08:00',  score: '0/4', type: 'weekly' },
  { id: 10, name: 'Biweekly Contest #5',   date: 'Sat, Feb 14, 20:00',  score: '0/4', type: 'biweekly' },
  { id: 9,  name: 'Weekly Contest #10',    date: 'Sun, Feb 8, 08:00',   score: '0/4', type: 'weekly' },
  { id: 8,  name: 'Weekly Contest #9',     date: 'Sun, Feb 1, 08:00',   score: '0/4', type: 'weekly' },
  { id: 7,  name: 'Biweekly Contest #4',   date: 'Sat, Jan 31, 20:00',  score: '0/4', type: 'biweekly' },
  { id: 6,  name: 'Weekly Contest #8',     date: 'Sun, Jan 25, 08:00',  score: '0/4', type: 'weekly' },
]

/* ── countdown helper ── */
function useCountdown(targetDate) {
  const calc = () => {
    const diff = targetDate - Date.now()
    if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 }
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
  }, [targetDate])
  return t
}

/* ── Contest card with live countdown ── */
function UpcomingCard({ contest }) {
  const navigate = useNavigate()
  const t = useCountdown(contest.startTime)
  const pad = n => String(n).padStart(2, '0')
  const hasStarted = contest.startTime <= new Date()

  const handleEnter = () => navigate(`/contest/${contest.id}/room`)

  return (
    <div
      className={`upcoming-card upcoming-card--${contest.color}`}
      onClick={handleEnter}
      style={{ cursor: 'pointer' }}
    >
      <div className="uc-top">
        <span className={`uc-badge uc-badge--${contest.color}`}>
          {contest.type === 'Weekly' ? '⚡ Weekly' : '🌙 Biweekly'}
        </span>
        <span className="uc-timer">
          {t.d > 0 ? `${t.d}d ` : ''}
          {pad(t.h)}:{pad(t.m)}:{pad(t.s)}
        </span>
      </div>
      <div className="uc-icon">{contest.type === 'Weekly' ? '📦' : '💠'}</div>
      <p className="uc-name">{contest.name}</p>
      <p className="uc-start">
        {contest.startTime.toLocaleDateString('en-US', {
          weekday: 'short', month: 'short', day: 'numeric',
          hour: '2-digit', minute: '2-digit'
        })}
      </p>
      <button
        className={`uc-register-btn ${hasStarted ? 'uc-register-btn--enter' : ''}`}
        onClick={e => { e.stopPropagation(); handleEnter() }}
      >
        {hasStarted ? '▶ Enter Contest' : 'Register & Enter'}
      </button>
    </div>
  )
}

export default function ContestPage() {
  const navigate = useNavigate()
  const [pastTab, setPastTab] = useState('past')   // 'past' | 'my'

  return (
    <div className="cp-root">

      <AppNavbar />

      {/* ── HERO ── */}
      <section className="cp-hero">
        <p className="cp-hero-tagline">✨ Wish you first to AC 🎉</p>
        <div className="cp-trophy">🏆</div>
        <h1 className="cp-hero-title">InfinityCode Contest</h1>
        <p className="cp-hero-sub">Contest every week. Compete and see your ranking!</p>

        {/* Upcoming contest cards */}
        <div className="cp-upcoming-row">
          {UPCOMING.map(c => <UpcomingCard key={c.id} contest={c} />)}
        </div>

        <a href="#" className="cp-sponsor-link">📡 Sponsor a Contest</a>
      </section>

      {/* ── PAST CONTESTS ── */}
      <section className="cp-lower">
        <div className="cp-past">
          <div className="past-tabs">
            <button
              className={`past-tab ${pastTab === 'past' ? 'active' : ''}`}
              onClick={() => setPastTab('past')}
            >
              Past Contests
            </button>
            <button
              className={`past-tab ${pastTab === 'my' ? 'active' : ''}`}
              onClick={() => setPastTab('my')}
            >
              My Contests
            </button>
          </div>

          <div className="past-list">
            {PAST_CONTESTS.map(c => (
              <div
                key={c.id}
                className="past-row"
                onClick={() => navigate(`/contest/${c.id}/room`)}
                style={{ cursor: 'pointer' }}
              >
                <div className={`past-row-icon past-row-icon--${c.type}`}>
                  {c.type === 'weekly' ? '📦' : '💠'}
                </div>
                <div className="past-row-info">
                  <p className="past-row-name">{c.name}</p>
                  <p className="past-row-date">{c.date}</p>
                </div>
                <div className="past-row-right">
                  <span className="past-score">{c.score}</span>
                  <button
                    className="past-virtual-btn"
                    onClick={e => { e.stopPropagation(); navigate(`/contest/${c.id}/room`) }}
                  >
                    Virtual
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>
    </div>
  )
}
