import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './LandingPage.css'

const LandingPage = () => {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="lp2-root">

      {/* ══════════ NAV ══════════ */}
      <header className="lp2-nav">
        <div className="lp2-nav-inner">
          <Link to="/" className="lp2-logo">
            <img src="/logo.svg" alt="InfinityCode" />
            <span>InfinityCode</span>
          </Link>
          <nav className="lp2-nav-links">
            <Link to="/premium"       className="lp2-nav-link lp2-nav-premium">Premium</Link>
            <a href="#lp2-explore"    className="lp2-nav-link">Explore</a>
            <a href="#lp2-features"  className="lp2-nav-link">Features</a>
            <a href="#lp2-community" className="lp2-nav-link">Community</a>
            <a href="#lp2-join"      className="lp2-nav-link">Join</a>
          </nav>
          <div className="lp2-nav-right">
            <button className="lp2-theme-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <Link to="/login"  className="lp2-signin-btn">Sign In</Link>
            <Link to="/signup" className="lp2-signup-btn">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* ══════════ HERO ══════════ */}
      <section className="lp2-hero">
        <div className="lp2-hero-inner">

          {/* ── Code Editor Illustration ── */}
          <div className="lp2-hero-left">
            <div className="lp2-editor">
              <div className="lp2-editor-titlebar">
                <div className="lp2-dot lp2-dot-r" />
                <div className="lp2-dot lp2-dot-y" />
                <div className="lp2-dot lp2-dot-g" />
                <div className="lp2-editor-tabs">
                  <span className="lp2-editor-tab lp2-editor-tab-active">solution.js</span>
                  <span className="lp2-editor-tab">problem.md</span>
                </div>
              </div>
              <div className="lp2-editor-body">
                <div className="lp2-editor-nums">
                  {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => <span key={n}>{n}</span>)}
                </div>
                <div className="lp2-editor-code">
                  <div className="lp2-code-line">
                    <span className="lp2-kw">function</span>
                    <span className="lp2-fn"> twoSum</span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-param">nums, target</span>
                    <span className="lp2-punc">) {'{'}</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent">
                    <span className="lp2-kw">const</span>
                    <span className="lp2-var"> map </span>
                    <span className="lp2-op">=</span>
                    <span className="lp2-kw"> new </span>
                    <span className="lp2-fn">Map</span>
                    <span className="lp2-punc">();</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent">
                    <span className="lp2-kw">for </span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-kw">let </span>
                    <span className="lp2-var">i </span>
                    <span className="lp2-op">= </span>
                    <span className="lp2-num">0</span>
                    <span className="lp2-punc">; </span>
                    <span className="lp2-var">i </span>
                    <span className="lp2-op">&lt; </span>
                    <span className="lp2-var">nums</span>
                    <span className="lp2-punc">.</span>
                    <span className="lp2-prop">length</span>
                    <span className="lp2-punc">; </span>
                    <span className="lp2-var">i</span>
                    <span className="lp2-op">++</span>
                    <span className="lp2-punc">) {'{'}</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent2">
                    <span className="lp2-kw">const</span>
                    <span className="lp2-var"> comp </span>
                    <span className="lp2-op">=</span>
                    <span className="lp2-var"> target </span>
                    <span className="lp2-op">-</span>
                    <span className="lp2-var"> nums</span>
                    <span className="lp2-punc">[</span>
                    <span className="lp2-var">i</span>
                    <span className="lp2-punc">];</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent2">
                    <span className="lp2-kw">if </span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-var">map</span>
                    <span className="lp2-punc">.</span>
                    <span className="lp2-fn">has</span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-var">comp</span>
                    <span className="lp2-punc">) ) {'{'}</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent3">
                    <span className="lp2-kw">return </span>
                    <span className="lp2-punc">[</span>
                    <span className="lp2-var">map</span>
                    <span className="lp2-punc">.</span>
                    <span className="lp2-fn">get</span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-var">comp</span>
                    <span className="lp2-punc">), </span>
                    <span className="lp2-var">i</span>
                    <span className="lp2-punc">];</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent2"><span className="lp2-punc">{'}'}</span></div>
                  <div className="lp2-code-line lp2-code-indent2">
                    <span className="lp2-var">map</span>
                    <span className="lp2-punc">.</span>
                    <span className="lp2-fn">set</span>
                    <span className="lp2-punc">(</span>
                    <span className="lp2-var">nums</span>
                    <span className="lp2-punc">[</span>
                    <span className="lp2-var">i</span>
                    <span className="lp2-punc">], </span>
                    <span className="lp2-var">i</span>
                    <span className="lp2-punc">);</span>
                  </div>
                  <div className="lp2-code-line lp2-code-indent"><span className="lp2-punc">{'}'}</span></div>
                  <div className="lp2-code-line lp2-code-indent">
                    <span className="lp2-kw">return </span>
                    <span className="lp2-punc">[</span>
                    <span className="lp2-op">-</span>
                    <span className="lp2-num">1</span>
                    <span className="lp2-punc">, </span>
                    <span className="lp2-op">-</span>
                    <span className="lp2-num">1</span>
                    <span className="lp2-punc">];</span>
                  </div>
                  <div className="lp2-code-line"><span className="lp2-punc">{'}'}</span></div>
                  <div className="lp2-code-line lp2-code-cursor"><span className="lp2-cursor-blink">|</span></div>
                </div>
              </div>
              <div className="lp2-editor-status">
                <span className="lp2-status-ok">✓ Accepted</span>
                <span className="lp2-status-info">Runtime: 72ms · Memory: 41MB</span>
              </div>
            </div>
          </div>

          {/* ── Text ── */}
          <div className="lp2-hero-right">
            <div className="lp2-hero-badge">🚀 Start Coding Today</div>
            <h1 className="lp2-hero-title">A New Way to Learn</h1>
            <p className="lp2-hero-sub">
              InfinityCode is the best platform to help you enhance your skills,
              expand your knowledge and prepare for technical interviews.
            </p>
            <div className="lp2-hero-actions">
              <Link to="/signup" className="lp2-cta-btn">Create Account &nbsp;›</Link>
              <Link to="/explore" className="lp2-cta-btn-ghost">Explore Problems →</Link>
            </div>
          </div>
        </div>

        {/* Diagonal divider */}
        <div className="lp2-hero-divider" />
      </section>

      {/* ══════════ START EXPLORING ══════════ */}
      <section className="lp2-explore-sec" id="lp2-explore">
        <div className="lp2-explore-inner">
          <div className="lp2-explore-text">
            <div className="lp2-hex-wrap">
              <div className="lp2-hex-badge">🎓</div>
            </div>
            <h2 className="lp2-explore-title">Start Exploring</h2>
            <p className="lp2-explore-desc">
              Explore is a well-organized tool that helps you get the most out of
              InfinityCode by providing structure to guide your progress towards
              the next step in your programming career.
            </p>
            <Link to="/login" className="lp2-explore-btn">Get Started →</Link>
          </div>

          <div className="lp2-explore-visual">
            <div className="lp2-card-stack">
              <div className="lp2-stack-card lp2-sc-3">
                <div className="lp2-sc-header" />
                <div className="lp2-sc-bar lp2-sc-bar-wide" />
                <div className="lp2-sc-bar" />
              </div>
              <div className="lp2-stack-card lp2-sc-2">
                <div className="lp2-sc-header" />
                <div className="lp2-sc-bar lp2-sc-bar-wide" />
                <div className="lp2-sc-bar" />
              </div>
              <div className="lp2-stack-card lp2-sc-1">
                <div className="lp2-sc-header" />
                <div className="lp2-sc-bar lp2-sc-bar-wide" />
                <div className="lp2-sc-bar" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section className="lp2-features-sec" id="lp2-features">
        <div className="lp2-features-inner">
          <h2 className="lp2-feat-heading">Everything You Need to Win</h2>
          <p className="lp2-feat-sub">From your first algorithm to your first placement — all in one place.</p>
          <div className="lp2-feat-grid">
            {[
              { icon: '🗺️', title: 'Structured Roadmap',  desc: 'Follow a curated topic-by-topic roadmap built by competitive programmers.' },
              { icon: '🏆', title: 'Real-Time Contests',  desc: 'Compete in weekly contests with live leaderboards and global ranking.' },
              { icon: '🤖', title: 'Smart Code Feedback', desc: 'Get instant feedback on correctness, complexity, and style after every submission.' },
              { icon: '📊', title: 'Progress Analytics',  desc: 'Track your growth across topics, difficulty levels, and contest performance.' },
            ].map(f => (
              <div key={f.title} className="lp2-feat-card">
                <span className="lp2-feat-icon">{f.icon}</span>
                <h3 className="lp2-feat-title">{f.title}</h3>
                <p className="lp2-feat-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ STATS ══════════ */}
      <section className="lp2-stats-sec" id="lp2-community">
        <div className="lp2-stats-inner">
          {[
            { value: '5,000+', label: 'Problems' },
            { value: '100+',   label: 'Contests' },
            { value: '10K+',   label: 'Active Users' },
            { value: '20+',    label: 'Topics' },
          ].map(s => (
            <div key={s.label} className="lp2-stat">
              <span className="lp2-stat-val">{s.value}</span>
              <span className="lp2-stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="lp2-cta-sec" id="lp2-join">
        <div className="lp2-cta-inner">
          <div className="lp2-cta-glow" />
          <h2 className="lp2-cta-title">Start Your Journey Today</h2>
          <p className="lp2-cta-sub">Join thousands of developers already sharpening their skills. It's free to start.</p>
          <Link to="/signup" className="lp2-cta-btn lp2-cta-btn-lg">Create Free Account →</Link>
        </div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="lp2-footer">
        <div className="lp2-footer-inner">
          <div className="lp2-footer-brand">
            <img src="/logo.svg" alt="InfinityCode" className="lp2-footer-logo" />
            <span className="lp2-footer-name">InfinityCode</span>
          </div>
          <p className="lp2-footer-copy">© 2026 InfinityCode. All rights reserved.</p>
          <div className="lp2-footer-links">
            <Link to="/problems">Problems</Link>
            <Link to="/contests">Contest</Link>
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default LandingPage
