import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './AdminNavbar.css'

const ADMIN_NAV = [
  { to: '/admin',              label: '📊 Dashboard',   exact: true },
  { to: '/admin/problems',     label: '💡 Problems' },
  { to: '/admin/assessments',  label: '📝 Assessments' },
  { to: '/admin/contests',     label: '🏆 Contests' },
  { to: '/admin/users',        label: '👥 Users' },
  { to: '/admin/submissions',  label: '📬 Submissions' },
]

export default function AdminNavbar() {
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

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to)

  return (
    <header className="admin-nav">
      <div className="admin-nav-inner">

        {/* Logo + admin badge */}
        <Link to="/admin" className="admin-nav-logo">
          <img src="/logo.svg" alt="InfinityCode" />
          <span className="admin-nav-brand">InfinityCode</span>
          <span className="admin-badge">ADMIN</span>
        </Link>

        {/* Nav links */}
        <nav className="admin-nav-links">
          {ADMIN_NAV.map(({ to, label, exact }) => (
            <Link
              key={to}
              to={to}
              className={`admin-nav-link${isActive(to, exact) ? ' active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right */}
        <div className="admin-nav-right">
          <button className="admin-icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <Link to="/dashboard" className="admin-switch-btn" title="Switch to user view">
            👤 User View
          </Link>

          {/* Profile */}
          <div className="admin-profile-wrap" ref={profileRef}>
            <button className="admin-avatar-btn" onClick={() => setProfileOpen(o => !o)}>
              <span className="admin-avatar-sm">
                {(user?.username?.[0] || 'A').toUpperCase()}
              </span>
              <span className="admin-avatar-role">Admin</span>
            </button>
            {profileOpen && (
              <div className="admin-profile-dropdown">
                <div className="admin-pd-header">
                  <div className="admin-pd-avatar">{(user?.username?.[0] || 'A').toUpperCase()}</div>
                  <div>
                    <p className="admin-pd-name">{user?.username || 'Admin'}</p>
                    <p className="admin-pd-email">{user?.email || ''}</p>
                  </div>
                </div>
                <div className="admin-pd-menu">
                  <button className="admin-pd-item admin-pd-signout" onClick={handleLogout}>
                    ↪️ Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  )
}
