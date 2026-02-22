import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './Navbar.css'

const Navbar = () => {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const p = location.pathname

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Left: Logo */}
        <Link to="/" className="navbar-logo">
          <img src="/logo.svg" alt="InfinityCode" className="logo-img" />
          <span className="logo-text">InfinityCode</span>
        </Link>

        {/* Center: Nav links */}
        <ul className="navbar-menu">
          <li><Link to="/explore"  className={`nav-link ${p === '/explore'  ? 'active' : ''}`}>Explore</Link></li>
          <li><Link to="/practice" className={`nav-link ${p === '/practice' ? 'active' : ''}`}>Problems</Link></li>
          <li><Link to="/contests" className={`nav-link ${p === '/contests' ? 'active' : ''}`}>Contests</Link></li>
          <li><Link to="/discuss"  className={`nav-link ${p === '/discuss'  ? 'active' : ''}`}>Discuss</Link></li>
          <li><Link to="/roadmap"  className={`nav-link ${p === '/roadmap'  ? 'active' : ''}`}>Roadmap</Link></li>
        </ul>

        {/* Right: actions */}
        <div className="navbar-right">
          <button className="nav-icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link to="/login"  className="navbar-btn-login">Sign In</Link>
          <Link to="/signup" className="navbar-btn-premium">Sign Up</Link>
        </div>

      </div>
    </nav>
  )
}

export default Navbar
