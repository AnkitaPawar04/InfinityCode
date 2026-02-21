import { Link } from 'react-router-dom'
import './LandingPage.css'

const features = [
  {
    icon: '🗺️',
    title: 'Structured Learning Roadmap',
    description:
      'Follow a curated, topic-by-topic roadmap from arrays to advanced dynamic programming — built by competitive programmers for competitive programmers.',
  },
  {
    icon: '🏆',
    title: 'Real-Time Contests',
    description:
      'Compete in weekly and monthly contests with live leaderboards. Get ranked globally and track your progress over time.',
  },
  {
    icon: '🤖',
    title: 'AI Code Feedback',
    description:
      'Submit your solution and get instant AI-powered feedback on correctness, complexity, and style to level up faster.',
  },
]

const stats = [
  { value: '5000+', label: 'Problems' },
  { value: '100+', label: 'Contests' },
  { value: '10K+', label: 'Active Users' },
  { value: '20+', label: 'Topics Covered' },
]

const LandingPage = () => {
  return (
    <div className="landing">

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-glow hero-glow-left" />
        <div className="hero-glow hero-glow-right" />
        <div className="hero-content">
          <span className="hero-badge">🚀 The next-gen competitive coding platform</span>
          <h1 className="hero-title">
            Level Up Your<br />
            <span className="hero-title-gradient">Coding Skills</span>
          </h1>
          <p className="hero-subtitle">
            Practice structured problems, compete in real-time contests, and get
            AI-powered feedback — all in one place. Built for coders who mean business.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn-primary">Start Practicing</Link>
            <Link to="/contests" className="btn-outline">Explore Contests</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="code-card">
            <div className="code-card-header">
              <span className="dot red" /><span className="dot yellow" /><span className="dot green" />
              <span className="code-card-title">solution.cpp</span>
            </div>
            <pre className="code-card-body">{`#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& nums) {
  int n = nums.size();
  vector<int> dp(n, 1);

  for (int i = 1; i < n; i++)
    for (int j = 0; j < i; j++)
      if (nums[j] < nums[i])
        dp[i] = max(dp[i], dp[j]+1);

  return *max_element(
    dp.begin(), dp.end()
  );
}

// Accepted ✓  Runtime: 12ms`}</pre>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="features" id="features">
        <div className="section-container">
          <span className="section-label">Why InfinityCode?</span>
          <h2 className="section-title">Everything You Need to Win</h2>
          <p className="section-sub">
            From your first algorithm to your first placement — we have you covered.
          </p>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="stats">
        <div className="section-container">
          <div className="stats-grid">
            {stats.map((s) => (
              <div key={s.label} className="stat-item">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta">
        <div className="section-container cta-inner">
          <div className="cta-glow" />
          <span className="section-label">Get Started Today</span>
          <h2 className="section-title">Start Your Journey Today</h2>
          <p className="section-sub">
            Join thousands of developers who are already sharpening their skills
            on InfinityCode. It's free to start.
          </p>
          <Link to="/signup" className="btn-primary btn-large">
            Create Free Account →
          </Link>
        </div>
      </section>

    </div>
  )
}

export default LandingPage
