import React, { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom'
import CircularScore from '../../components/assessment/CircularScore'
import api from '../../services/api'
import './ResultPage.css'

const fmtTime = secs => {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}m ${s}s`
}

const DIFF_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#ef4444',
}

export default function ResultPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [result, setResult] = useState(location.state?.result || null)
  const [assessment, setAssessment] = useState(location.state?.assessment || null)
  const [loading, setLoading] = useState(!result)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (result) return
    const fetchResult = async () => {
      try {
        setLoading(true)
        const [resR, assR] = await Promise.all([
          api.get(`/assessments/${id}/result`),
          api.get(`/assessments/${id}`),
        ])
        setResult(resR.data.result || resR.data)
        setAssessment(assR.data.assessment || assR.data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load result')
      } finally {
        setLoading(false)
      }
    }
    fetchResult()
  }, [id, result])

  if (loading) return (
    <div className="rp-root">
      <div className="rp-center">
        <div className="rp-spinner" />
        <p>Loading result…</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="rp-root">
      <div className="rp-center rp-error">
        <span style={{ fontSize: '3rem' }}>⚠️</span>
        <p>{error}</p>
        <button className="rp-btn rp-btn--ghost" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    </div>
  )

  if (!result) return null

  const score        = result.score || 0
  const total        = result.totalMarks || assessment?.totalMarks || 100
  const passed       = result.passed ?? (score >= (assessment?.passingMarks ?? total * 0.5))
  const pct          = result.percentage ?? Math.round((score / total) * 100)
  const timeTaken    = result.timeTaken || 0
  const violations   = result.violations || 0
  const correct      = result.correct || 0
  const wrong        = result.wrong || 0
  const skipped      = result.skipped || 0
  const totalQ       = result.totalQuestions || (correct + wrong + skipped) || assessment?.questions?.length || 0
  const language     = assessment?.language || result.assessment?.language || 'general'
  const rank         = result.rank || null
  const feedbackText = result.feedback || null

  const tips = []
  if (pct < 50)  tips.push('Review core concepts for this topic', 'Practice with easier questions first', 'Re-read the study material carefully')
  if (pct < 75)  tips.push('Focus on areas where you made mistakes', 'Practice timed quizzes to improve speed')
  if (violations > 0) tips.push(`${violations} violation(s) were recorded — avoid switching tabs or leaving fullscreen`)
  if (skipped > 0) tips.push(`You skipped ${skipped} question(s) — attempt all questions next time`)
  if (tips.length === 0) tips.push('Excellent performance! Stay consistent.', 'You can now explore advanced topics.')

  return (
    <div className="rp-root">
      {/* Header */}
      <div className="rp-header">
        <Link className="rp-logo" to="/assessments">⚡ Assessment Center</Link>
        <span className="rp-header-title">{assessment?.title || 'Assessment'}</span>
        <div />
      </div>

      <div className="rp-content">
        {/* Hero card */}
        <div className={`rp-hero ${passed ? 'rp-hero--pass' : 'rp-hero--fail'}`}>
          <div className="rp-hero-badge">
            {passed ? '🏆 PASSED' : '❌ FAILED'}
          </div>
          <h1 className="rp-hero-title">
            {passed ? 'Congratulations!' : 'Better luck next time!'}
          </h1>
          {feedbackText && <p className="rp-hero-feedback">{feedbackText}</p>}
          <p className="rp-hero-sub">
            {assessment?.title || result.assessment?.title} · {language.charAt(0).toUpperCase() + language.slice(1)}
            {(assessment?.difficulty || result.assessment?.difficulty) && (
              <span className="rp-diff-chip" style={{ background: DIFF_COLORS[(assessment?.difficulty || result.assessment?.difficulty)] + '22', color: DIFF_COLORS[(assessment?.difficulty || result.assessment?.difficulty)] }}>
                {assessment?.difficulty || result.assessment?.difficulty}
              </span>
            )}
            {rank && <span className="rp-rank-badge">Rank {rank}</span>}
          </p>
        </div>

        {/* Score + stats row */}
        <div className="rp-score-row">
          {/* Circular score */}
          <div className="rp-score-card">
            <CircularScore score={score} total={total} passed={passed} size={180} />
            <div className="rp-score-pct">{pct}%</div>
            <div className="rp-score-label">{passed ? 'Passing' : 'Minimum'} score: {assessment?.passingMarks ?? Math.round(total * 0.5)}</div>
          </div>

          {/* Stats grid */}
          <div className="rp-stats-grid">
            {[
              { icon: '✅', label: 'Correct',    val: correct,   color: '#10b981' },
              { icon: '❌', label: 'Wrong',      val: wrong,     color: '#ef4444' },
              { icon: '⏭️', label: 'Skipped',   val: skipped,   color: '#94a3b8' },
              { icon: '📝', label: 'Total Qs',  val: totalQ,    color: '#60a5fa' },
              { icon: '⏱️', label: 'Time Taken', val: fmtTime(timeTaken), color: '#a78bfa' },
              { icon: '⚠️', label: 'Violations', val: violations, color: violations > 0 ? '#ef4444' : '#94a3b8' },
            ].map(({ icon, label, val, color }) => (
              <div className="rp-stat" key={label}>
                <span className="rp-stat-icon">{icon}</span>
                <span className="rp-stat-val" style={{ color }}>{val}</span>
                <span className="rp-stat-lbl">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Q breakdown bar */}
        {totalQ > 0 && (
          <div className="rp-breakdown">
            <h3 className="rp-section-title">Question Breakdown</h3>
            <div className="rp-bar-track">
              {correct > 0 && <div className="rp-bar-seg rp-bar-seg--c" style={{ width: `${(correct / totalQ) * 100}%` }} title={`Correct: ${correct}`} />}
              {wrong > 0   && <div className="rp-bar-seg rp-bar-seg--w" style={{ width: `${(wrong   / totalQ) * 100}%` }} title={`Wrong: ${wrong}`} />}
              {skipped > 0 && <div className="rp-bar-seg rp-bar-seg--s" style={{ width: `${(skipped / totalQ) * 100}%` }} title={`Skipped: ${skipped}`} />}
            </div>
            <div className="rp-bar-legend">
              {correct > 0 && <span className="rp-leg rp-leg--c">✔ Correct ({correct})</span>}
              {wrong > 0   && <span className="rp-leg rp-leg--w">✘ Wrong ({wrong})</span>}
              {skipped > 0 && <span className="rp-leg rp-leg--s">— Skipped ({skipped})</span>}
            </div>
          </div>
        )}

        {/* Improvement tips */}
        <div className="rp-tips">
          <h3 className="rp-section-title">
            {passed ? '💡 Keep it up' : '💡 Improvement Tips'}
          </h3>
          <ul className="rp-tips-list">
            {tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>

        {/* Actions */}
        <div className="rp-actions">
          <button className="rp-btn rp-btn--ghost" onClick={() => navigate(`/assessments/${language}`)}>
            ← Back to Assignments
          </button>
          <button className="rp-btn rp-btn--ghost" onClick={() => navigate('/assessments')}>
            Browse Languages
          </button>
          {!passed && (
            <button className="rp-btn rp-btn--primary" onClick={() => navigate(`/assessments/test/${id}`)}>
              Retry Test
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
