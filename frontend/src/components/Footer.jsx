import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <img src="/logo.svg" alt="InfinityCode" className="footer-logo" />
          <span className="footer-brand-name">InfinityCode</span>
        </div>
        <p className="footer-copy">&copy; {new Date().getFullYear()} InfinityCode. All rights reserved.</p>
        <div className="footer-links">
          <a href="#">About</a>
          <a href="#">Privacy</a>
          <a href="#">Contact</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
