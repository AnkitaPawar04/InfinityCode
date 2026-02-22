import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './PremiumPage.css'

const FAQS = [
  { q: 'What do I get with a Premium subscription?',           a: 'You get priority judging, AI code assistance, company-specific questions, premium solutions, mock interviews, cloud storage, visual debugger, and unlimited playgrounds.' },
  { q: 'Can I cancel anytime?',                                a: 'Yes. You can cancel your subscription at any time. You will retain access until the end of your billing period.' },
  { q: 'Is there a free trial?',                               a: 'We offer a 7-day free trial for new users on the Annual plan. No credit card required to start.' },
  { q: 'What payment methods are accepted?',                   a: 'We accept all major credit/debit cards, UPI, and net banking (India). International cards are supported worldwide.' },
  { q: 'Do you offer student discounts?',                      a: 'Yes! Verify your student email and get 50% off the Annual plan.' },
]

const PremiumPage = () => {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [billing, setBilling] = useState('annual') // 'monthly' | 'annual'
  const [openFaq, setOpenFaq] = useState(null)

  const monthly = 39
  const annual  = 14.92

  return (
    <div className="pp-root">

      {/* ── NAV ── */}
      <header className="pp-nav">
        <div className="pp-nav-inner">
          <Link to="/" className="pp-logo">
            <img src="/logo.svg" alt="InfinityCode" />
            <span>InfinityCode</span>
          </Link>
          <div className="pp-nav-right">
            <button className="pp-theme-btn" onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
            <Link to="/login"  className="pp-signin-btn">Sign In</Link>
            <Link to="/signup" className="pp-signup-btn">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="pp-hero">
        <div className="pp-hero-glow" />
        <h1 className="pp-hero-title">Unlock Your Full Potential</h1>
        <p className="pp-hero-sub">Go beyond free. Get the tools that top engineers use to land offers at FAANG and beyond.</p>

        {/* Billing toggle */}
        <div className="pp-toggle">
          <button
            className={`pp-toggle-btn ${billing === 'monthly' ? 'active' : ''}`}
            onClick={() => setBilling('monthly')}
          >Monthly</button>
          <button
            className={`pp-toggle-btn ${billing === 'annual' ? 'active' : ''}`}
            onClick={() => setBilling('annual')}
          >
            Annual
            <span className="pp-save-badge">Save 62%</span>
          </button>
        </div>

        {/* Pricing cards */}
        <div className="pp-plans">

          {/* Free */}
          <div className="pp-plan pp-plan-free">
            <div className="pp-plan-label">Free</div>
            <div className="pp-plan-price"><span className="pp-price-num">$0</span><span className="pp-price-per">/mo</span></div>
            <p className="pp-plan-desc">Great for beginners exploring the platform and practicing fundamentals.</p>
            <ul className="pp-plan-perks">
              <li>✓ 150+ free problems</li>
              <li>✓ Basic code editor</li>
              <li>✓ Community discussions</li>
              <li>✗ No AI assistant</li>
              <li>✗ No company questions</li>
            </ul>
            <Link to="/signup" className="pp-plan-btn pp-plan-btn-outline">Get Started Free</Link>
          </div>

          {/* Premium */}
          <div className="pp-plan pp-plan-premium">
            <div className="pp-plan-popular">★ Most Popular</div>
            <div className="pp-plan-label">Premium</div>
            <div className="pp-plan-price">
              <span className="pp-price-num">${billing === 'annual' ? annual : monthly}</span>
              <span className="pp-price-per">/mo</span>
            </div>
            <p className="pp-plan-desc">
              {billing === 'annual'
                ? 'Billed annually ($179/yr). Save 62% versus monthly billing.'
                : 'Billed monthly. Switch to annual to save 62%.'}
            </p>
            <ul className="pp-plan-perks">
              <li>✓ Everything in Free</li>
              <li>✓ Priority judge (10× faster)</li>
              <li>✓ AI code assistant</li>
              <li>✓ Company-tagged questions</li>
              <li>✓ Premium solutions & hints</li>
              <li>✓ Mock interviews</li>
              <li>✓ Visual debugger</li>
              <li>✓ Unlimited playgrounds</li>
            </ul>
            <button className="pp-plan-btn pp-plan-btn-filled" onClick={() => navigate('/login')}>
              Subscribe
            </button>
          </div>

        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="pp-faq">
        <div className="pp-faq-inner">
          <div className="pp-faq-left">
            <h2 className="pp-faq-title">Frequently<br />Asked<br />Questions</h2>
            <button className="pp-plan-btn pp-plan-btn-filled pp-faq-cta" onClick={() => navigate('/login')}>
              Start Free Trial →
            </button>
          </div>
          <div className="pp-faq-list">
            {FAQS.map((f, i) => (
              <div key={i} className={`pp-faq-item ${openFaq === i ? 'open' : ''}`}>
                <button className="pp-faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{f.q}</span>
                  <span className="pp-faq-icon">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <div className="pp-faq-a">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="pp-footer">
        <p>© 2026 InfinityCode. All rights reserved.</p>
        <div className="pp-footer-links">
          <Link to="/">Home</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/signup">Sign Up</Link>
        </div>
      </footer>

    </div>
  )
}

export default PremiumPage
