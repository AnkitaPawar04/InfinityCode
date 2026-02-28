/**
 * LanguageCard.jsx
 * ─────────────────────────────────────────────────────────────
 * Reusable card for the Assessment Center language/category hub.
 *
 * Props:
 *   icon        – emoji or image URL
 *   title       – language name  (e.g. "Java")
 *   language    – route key      (e.g. "java")
 *   gradient    – CSS gradient string
 *   color       – accent hex color
 *   topics      – string[]  (chip labels)
 *   count       – number of available assessments
 *   successRate – 0-100 (optional, from analytics)
 *   onClick     – callback(language)
 */
import React from 'react'
import './LanguageCard.css'

export default function LanguageCard({
  icon,
  title,
  language,
  gradient,
  color       = '#7c3aed',
  topics      = [],
  count       = 0,
  successRate = null,
  onClick,
}) {
  const handleClick = () => onClick?.(language)

  return (
    <button
      className="lc-card"
      style={{ '--lc-gradient': gradient, '--lc-color': color }}
      onClick={handleClick}
      aria-label={`Open ${title} assessments`}
    >
      {/* Coloured top-band */}
      <div className="lc-band" />

      {/* Icon + header */}
      <div className="lc-header">
        <span className="lc-icon">{icon}</span>
        <div className="lc-title-wrap">
          <span className="lc-title">{title}</span>
          <span className="lc-count">{count} test{count !== 1 ? 's' : ''}</span>
        </div>

        {/* Optional success rate badge */}
        {successRate !== null && (
          <span
            className="lc-rate"
            style={{ color, background: `${color}22` }}
          >
            {successRate}% pass
          </span>
        )}
      </div>

      {/* Topic chips */}
      {topics.length > 0 && (
        <div className="lc-chips">
          {topics.slice(0, 5).map(t => (
            <span key={t} className="lc-chip">{t}</span>
          ))}
        </div>
      )}

      {/* CTA arrow */}
      <div className="lc-footer">
        <span className="lc-explore" style={{ color }}>Explore →</span>
      </div>
    </button>
  )
}
