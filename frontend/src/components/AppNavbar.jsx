import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './AppNavbar.css'

const NAV_LINKS = [
  { to: '/explore',           label: 'Explore' },
  { to: '/problems',          label: 'Problems' },
  { to: '/contests',          label: 'Contest' },
  { to: '/leaderboard',       label: 'Leaderboard' },
  { to: '/assessments',       label: 'Assessment' },
]

export default function AppNavbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [user, setUser]               = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  useEffect(() => {
    const handler = e => {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <header className="app-nav">
      <div className="app-nav-inner">

        {/* Logo */}
        <Link to="/" className="app-nav-logo">
          <img src="/logo.svg" alt="InfinityCode" />
          <span>InfinityCode</span>
        </Link>

        {/* Nav links — active link auto-detected by current path */}
        <nav className="app-nav-links">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`app-nav-link${location.pathname === to || location.pathname.startsWith(to + '/') ? ' active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="app-nav-right">
          <button className="app-icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="app-icon-btn" title="Notifications">🔔</button>
          <div className="app-streak" title="Daily streak">
            <span>🔥</span>
            <span className="app-streak-count">0</span>
          </div>

          {/* Profile dropdown */}
          <div className="app-profile-wrap" ref={profileRef}>
            <button
              className="app-avatar-btn"
              onClick={() => setProfileOpen(o => !o)}
            >
              <span className="app-avatar-sm">
                {(user?.username?.[0] || 'U').toUpperCase()}
              </span>
            </button>

            {profileOpen && (
              <div className="app-profile-dropdown">
                {/* Header */}
                <Link
                  to="/profile"
                  className="apd-header apd-header-link"
                  onClick={() => setProfileOpen(false)}
                >
                  <div className="apd-avatar-circle">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="apd-avatar-icon">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                    </svg>
                  </div>
                  <div className="apd-header-info">
                    <p className="apd-name">{user?.username || 'Coder'}</p>
                    <p className="apd-sub-text">Access all features with our<br/>Premium subscription!</p>
                  </div>
                </Link>

                {/* Feature grid */}
                <div className="apd-feature-grid">
                  <button className="apd-feat-btn">
                    <span className="apd-feat-icon">📋</span>
                    <span>My Lists</span>
                  </button>
                  <button className="apd-feat-btn">
                    <span className="apd-feat-icon">📘</span>
                    <span>Notebook</span>
                  </button>
                  <button className="apd-feat-btn">
                    <span className="apd-feat-icon">📊</span>
                    <span>Progress</span>
                  </button>
                  <button className="apd-feat-btn">
                    <span className="apd-feat-icon">🪙</span>
                    <span>Points</span>
                  </button>
                </div>

                {/* Menu items */}
                <div className="apd-menu">
                  <Link
                    to="/profile"
                    className="apd-menu-item"
                    onClick={() => setProfileOpen(false)}
                    style={{ textDecoration: 'none' }}
                  >
                    <span className="apd-menu-icon">👤</span>
                    <span>View Profile</span>
                  </Link>

                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="apd-menu-item apd-admin-link"
                      onClick={() => setProfileOpen(false)}
                      style={{ textDecoration: 'none' }}
                    >
                      <span className="apd-menu-icon">🛡️</span>
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    className="apd-menu-item"
                    onClick={() => setProfileOpen(false)}
                    style={{ textDecoration: 'none' }}
                  >
                    <span className="apd-menu-icon">📊</span>
                    <span>Dashboard</span>
                  </Link>
                  <button className="apd-menu-item">
                    <span className="apd-menu-icon">⚙️</span>
                    <span>Settings</span>
                  </button>
                  <button className="apd-menu-item apd-signout" onClick={handleLogout}>
                    <span className="apd-menu-icon">↪️</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {user?.role === 'admin' && (
            <button
              className="app-admin-btn"
              onClick={() => navigate('/admin')}
              title="Admin Panel"
            >
              ⚙️ Admin
            </button>
          )}
          <button className="app-premium-btn" onClick={() => navigate('/premium')}>
            Premium
          </button>
        </div>

      </div>
    </header>
  )
}
