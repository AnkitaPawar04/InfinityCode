import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './Navbar.css'

const Navbar = () => {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <img src="/logo.svg" alt="InfinityCode" className="logo-img" />
          <span className="logo-text">InfinityCode</span>
        </Link>
        <ul className="navbar-menu">
          <li><Link to="/practice" className={`navbar-link ${location.pathname === '/practice' ? 'active' : ''}`}>Practice</Link></li>
          <li><Link to="/contests" className={`navbar-link ${location.pathname === '/contests' ? 'active' : ''}`}>Contests</Link></li>
          <li><Link to="/roadmap" className={`navbar-link ${location.pathname === '/roadmap' ? 'active' : ''}`}>Roadmap</Link></li>
          <li>
            <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </li>
          <li><Link to="/login" className="navbar-btn-login">Login</Link></li>
          <li><Link to="/signup" className="navbar-btn-signup">Sign Up</Link></li>
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
