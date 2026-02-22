import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import { connectSocket } from '../services/socket'
import './PairDashboard.css'

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python',     label: 'Python' },
  { value: 'java',       label: 'Java' },
  { value: 'cpp',        label: 'C++' },
  { value: 'c',          label: 'C' },
]

export default function PairDashboard() {
  const navigate = useNavigate()
  const [user, setUser]         = useState(null)
  const [tab, setTab]           = useState('create')   // 'create' | 'join'
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  // Create form
  const [roomName, setRoomName]     = useState('')
  const [capacity, setCapacity]     = useState(2)
  const [language, setLanguage]     = useState('javascript')

  // Join form
  const [joinCode, setJoinCode]     = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  /* ── CREATE ROOM ── */
  const handleCreate = () => {
    if (!user) { setError('You must be logged in to create a room.'); return }
    setError('')
    setLoading(true)

    const socket = connectSocket()

    // Clean up any old listeners first
    socket.off('pair:created')
    socket.off('pair:error')

    socket.once('pair:created', ({ roomCode }) => {
      setLoading(false)
      navigate(`/pair-programming/room/${roomCode}`)
    })

    socket.once('pair:error', ({ message }) => {
      setLoading(false)
      setError(message)
    })

    socket.emit('pair:create', {
      name: roomName.trim() || undefined,
      capacity,
      language,
      user: { id: user.id, username: user.username },
    })
  }

  /* ── JOIN ROOM ── */
  const handleJoin = () => {
    const code = joinCode.trim().toUpperCase()
    if (!code) { setError('Please enter a room code.'); return }
    if (!code.startsWith('IC-') || code.length !== 7) {
      setError('Room codes look like IC-ABCD. Please check and try again.')
      return
    }
    setError('')
    navigate(`/pair-programming/room/${code}`)
  }

  return (
    <div className="pd-page">
      <AppNavbar />

      {/* Hero */}
      <section className="pd-hero">
        <div className="pd-hero-badge">NEW</div>
        <h1 className="pd-hero-title">
          <span className="pd-hero-icon">👥</span> Code Together
        </h1>
        <p className="pd-hero-sub">
          Solve problems side-by-side in real-time private rooms.
          Collaborate, chat, and run code together.
        </p>
      </section>

      {/* Card */}
      <div className="pd-card">
        {/* Tabs */}
        <div className="pd-tabs">
          <button
            className={`pd-tab${tab === 'create' ? ' pd-tab--active' : ''}`}
            onClick={() => { setTab('create'); setError('') }}
          >
            ✨ Create Room
          </button>
          <button
            className={`pd-tab${tab === 'join' ? ' pd-tab--active' : ''}`}
            onClick={() => { setTab('join'); setError('') }}
          >
            🚪 Join Room
          </button>
        </div>

        {/* Error */}
        {error && <div className="pd-error">{error}</div>}

        {/* Create form */}
        {tab === 'create' && (
          <div className="pd-form">
            <div className="pd-field">
              <label className="pd-label">Room Name <span className="pd-optional">(optional)</span></label>
              <input
                className="pd-input"
                placeholder="e.g. Sunday Grind Session"
                value={roomName}
                onChange={e => setRoomName(e.target.value)}
                maxLength={60}
              />
            </div>

            <div className="pd-row">
              <div className="pd-field">
                <label className="pd-label">Members (2–5)</label>
                <div className="pd-capacity-row">
                  {[2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      className={`pd-cap-btn${capacity === n ? ' pd-cap-btn--active' : ''}`}
                      onClick={() => setCapacity(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pd-field">
                <label className="pd-label">Language</label>
                <select
                  className="pd-select"
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                >
                  {LANGUAGES.map(l => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              className="pd-btn-primary"
              onClick={handleCreate}
              disabled={loading}
            >
              {loading ? 'Creating…' : '🚀 Create Room'}
            </button>

            <p className="pd-hint">
              A unique room code will be generated. Share it with your friends!
            </p>
          </div>
        )}

        {/* Join form */}
        {tab === 'join' && (
          <div className="pd-form">
            <div className="pd-field">
              <label className="pd-label">Room Code</label>
              <input
                className="pd-input pd-input--code"
                placeholder="IC-ABCD"
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                maxLength={7}
                onKeyDown={e => e.key === 'Enter' && handleJoin()}
              />
            </div>

            <button
              className="pd-btn-primary"
              onClick={handleJoin}
              disabled={!joinCode.trim()}
            >
              🚪 Join Room
            </button>

            <p className="pd-hint">
              Ask your friend for the <strong>IC-XXXX</strong> room code.
            </p>
          </div>
        )}
      </div>

      {/* Features */}
      <div className="pd-features">
        {[
          { icon: '⚡', title: 'Real-time sync',    desc: 'Everyone sees your keystrokes instantly.' },
          { icon: '💬', title: 'Room chat',          desc: 'Discuss problems without leaving the page.' },
          { icon: '▶️', title: 'Shared execution',  desc: 'Run code once, output seen by all members.' },
          { icon: '🔒', title: 'Host controls',     desc: 'Lock editing, kick members, transfer host.' },
        ].map(f => (
          <div key={f.title} className="pd-feat">
            <span className="pd-feat-icon">{f.icon}</span>
            <h3 className="pd-feat-title">{f.title}</h3>
            <p className="pd-feat-desc">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
