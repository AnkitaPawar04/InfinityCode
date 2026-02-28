import './../../styles/contest.css'

/**
 * ContestHeader
 * The top banner shown inside the locked contest room.
 * Displays locked-mode status, violation count, and a warning bar.
 *
 * Props:
 *   contestTitle   – string
 *   violationCount – number  (0-3)
 *   maxViolations  – number  (default 3)
 *   isAutoSubmitted – bool
 */
export default function ContestHeader({
  contestTitle = 'Live Contest',
  violationCount = 0,
  maxViolations = 3,
  isAutoSubmitted = false
}) {
  const getWarningLevel = () => {
    if (violationCount === 0)          return null
    if (violationCount === 1)          return 'warning'
    if (violationCount === 2)          return 'final'
    return 'submitted'
  }
  const level = getWarningLevel()

  const warningMessages = {
    warning:   '⚠️  Warning 1/3 – Do not switch tabs or minimize!',
    final:     '🚨  Final Warning 2/3 – Next violation will auto-submit!',
    submitted: '🔒  Auto-submitted – You have exceeded the violation limit.'
  }

  return (
    <div className="ch-root">
      <div className="ch-inner">
        {/* Left – lock icon + contest title */}
        <div className="ch-left">
          <span className="ch-lock-icon">🔒</span>
          <span className="ch-mode-label">Contest Mode Active</span>
          <span className="ch-sep">|</span>
          <span className="ch-title">{contestTitle}</span>
        </div>

        {/* Right – violation dots */}
        <div className="ch-right">
          <span className="ch-viol-label">Violations:</span>
          <div className="ch-dots">
            {Array.from({ length: maxViolations }).map((_, i) => (
              <span
                key={i}
                className={`ch-dot ${i < violationCount ? 'ch-dot--filled' : ''}`}
              />
            ))}
          </div>
          <span className="ch-viol-count">{violationCount}/{maxViolations}</span>
        </div>
      </div>

      {/* Warning banner */}
      {level && (
        <div className={`ch-warning-bar ch-warning-bar--${level}`}>
          {warningMessages[level]}
        </div>
      )}
    </div>
  )
}
