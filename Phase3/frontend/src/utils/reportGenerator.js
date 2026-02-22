/**
 * Post-Contest Performance Report Generator
 * Generates a rich HTML report and triggers browser download to the user's Downloads folder.
 */

/* ── Helpers ───────────────────────────────────────────────── */

function pad(n) { return String(n).padStart(2, '0') }

function formatDuration(ms) {
  if (ms <= 0) return '0s'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return [h && `${h}h`, m && `${m}m`, `${s}s`].filter(Boolean).join(' ')
}

function focusScore(violations, maxViolations = 3) {
  return Math.max(0, 100 - Math.round((violations / maxViolations) * 100))
}

function accuracyScore(solved, total) {
  if (!total) return 0
  return Math.round((solved / total) * 100)
}

function speedRating(avgSolveMs) {
  if (!avgSolveMs) return { label: 'N/A', color: '#64748b' }
  const min = avgSolveMs / 60000
  if (min < 10) return { label: 'Blazing Fast ⚡', color: '#10b981' }
  if (min < 20) return { label: 'Fast 🚀',        color: '#06b6d4' }
  if (min < 35) return { label: 'Steady 👍',       color: '#f59e0b' }
  return         { label: 'Slow 🐢',              color: '#ef4444' }
}

function getGrade(score) {
  if (score >= 90) return { letter: 'S', color: '#a78bfa' }
  if (score >= 75) return { letter: 'A', color: '#10b981' }
  if (score >= 55) return { letter: 'B', color: '#06b6d4' }
  if (score >= 35) return { letter: 'C', color: '#f59e0b' }
  return                  { letter: 'D', color: '#ef4444' }
}

/* ── Smart Suggestions ────────────────────────────────────── */

function buildSuggestions({ violations, solved, total, avgSolveMs, endReason }) {
  const tips = []

  if (violations >= 3)
    tips.push({ icon: '🔒', text: 'You were auto-submitted due to violations. Practice staying on the contest window to avoid penalties.' })
  else if (violations === 2)
    tips.push({ icon: '⚠️', text: 'You received 2 violation warnings. Improve focus by closing distractions before the contest.' })
  else if (violations === 1)
    tips.push({ icon: '👁️', text: 'One focus violation recorded. Try fullscreen mode and silence notifications next time.' })
  else
    tips.push({ icon: '🎯', text: 'Perfect focus — zero violations! You stayed disciplined throughout the contest.' })

  if (solved === 0)
    tips.push({ icon: '📚', text: 'No problems solved this time. Start with the easiest problem (Problem A) to build momentum.' })
  else if (solved < total / 2)
    tips.push({ icon: '⚡', text: `You solved ${solved}/${total} problems. Target at least 50% next contest by focusing on medium-difficulty first.` })
  else if (solved === total)
    tips.push({ icon: '🏆', text: 'All problems solved! Work on speed to improve your ranking further.' })

  if (avgSolveMs && avgSolveMs > 30 * 60000)
    tips.push({ icon: '⏱️', text: 'Average solve time over 30 min. Practice timed problem sets daily to build speed.' })
  else if (avgSolveMs && avgSolveMs < 10 * 60000)
    tips.push({ icon: '🚀', text: 'Excellent speed! Maintain quality — quick solves with wrong attempts hurt your score.' })

  if (endReason === 'auto_submit')
    tips.push({ icon: '💡', text: 'Auto-submit triggered early. Use a dedicated browser profile for contests to prevent accidental tab switches.' })

  tips.push({ icon: '📈', text: 'Consistency beats talent. Participating in every weekly contest compounds your growth over time.' })

  return tips
}

/* ── Problem Row HTML ──────────────────────────────────────── */

function problemRows(problems, solvedIds = []) {
  return problems.map((p, i) => {
    const isSolved = solvedIds.includes(p.id)
    const statusIcon = isSolved ? '✅' : '⬜'
    const statusBg   = isSolved ? 'rgba(16,185,129,0.1)' : 'transparent'
    const diffColor  = p.difficulty === 'Easy' ? '#10b981' : p.difficulty === 'Medium' ? '#f59e0b' : '#ef4444'
    return `
      <tr style="background:${statusBg};">
        <td style="padding:10px 14px; font-weight:700; color:#94a3b8;">${p.label || String.fromCharCode(65 + i)}</td>
        <td style="padding:10px 14px; color:#e2e8f0;">${p.title}</td>
        <td style="padding:10px 14px;">
          <span style="background:${diffColor}22;color:${diffColor};padding:2px 10px;border-radius:20px;font-size:0.75rem;font-weight:700;">${p.difficulty}</span>
        </td>
        <td style="padding:10px 14px; font-weight:700; color:#c4b5fd;">${p.points} pts</td>
        <td style="padding:10px 14px; font-size:1.1rem;">${statusIcon}</td>
      </tr>`
  }).join('')
}

/* ── Violation Row HTML ───────────────────────────────────── */

function violationRows(log = []) {
  if (!log.length)
    return `<tr><td colspan="3" style="text-align:center;color:#475569;padding:14px;">No violations recorded 🎯</td></tr>`
  return log.map((v, i) => `
    <tr>
      <td style="padding:8px 14px;color:#94a3b8;">${pad(i + 1)}</td>
      <td style="padding:8px 14px;color:#e2e8f0;">${v.type.replace(/_/g, ' ')}</td>
      <td style="padding:8px 14px;color:${v.action === 'auto_submit' ? '#ef4444' : v.action === 'final_warning' ? '#f97316' : '#f59e0b'};">
        ${v.action.replace(/_/g, ' ')}
      </td>
    </tr>`).join('')
}

/* ── Timeline Bar ─────────────────────────────────────────── */

function timelineBar(startMs, endMs, problems, solvedIds) {
  const duration = endMs - startMs
  if (!duration) return '<p style="color:#475569;">No timeline data.</p>'

  const segments = problems.map((p, i) => {
    const solved = solvedIds.includes(p.id)
    const left   = (i / problems.length) * 100
    const width  = (1 / problems.length) * 100 - 1
    const color  = solved ? '#10b981' : '#334155'
    return `<div style="position:absolute;left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;height:100%;background:${color};border-radius:4px;" title="${p.title}"></div>`
  }).join('')

  return `
    <div style="position:relative;width:100%;height:28px;background:rgba(255,255,255,0.04);border-radius:6px;overflow:hidden;margin:0.5rem 0;">
      ${segments}
    </div>
    <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#475569;margin-top:4px;">
      <span>Start</span><span>Mid</span><span>End</span>
    </div>`
}

/* ── Main HTML Template ──────────────────────────────────────── */

export function buildReportHTML({
  contestTitle   = 'Contest',
  contestId      = '',
  userName       = 'Participant',
  startTime      = Date.now() - 90 * 60000,
  endTime        = Date.now(),
  endReason      = 'completed',       // 'completed' | 'time_up' | 'auto_submit'
  violations     = 0,
  maxViolations  = 3,
  violationLog   = [],                // [{type, action}]
  problems       = [],
  solvedIds      = [],                // problem ids solved
  rank           = null,
  totalParticipants = null,
  language       = 'Unknown',
}) {
  const now         = new Date()
  const dateStr     = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const timeStr     = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  const duration    = endTime - startTime
  const solved      = solvedIds.length
  const total       = problems.length || 4
  const totalScore  = problems.filter(p => solvedIds.includes(p.id)).reduce((s, p) => s + (p.points || 0), 0)
  const maxScore    = problems.reduce((s, p) => s + (p.points || 0), 0) || 900

  const avgSolveMs  = solved ? Math.round(duration / solved) : 0
  const focusPct    = focusScore(violations, maxViolations)
  const accuracyPct = accuracyScore(solved, total)
  const overallPct  = Math.round((focusPct * 0.35) + (accuracyPct * 0.45) + (Math.min(100, (totalScore / maxScore) * 100) * 0.20))
  const grade       = getGrade(overallPct)
  const speed       = speedRating(avgSolveMs)
  const suggestions = buildSuggestions({ violations, solved, total, avgSolveMs, endReason })

  const endReasonLabel = {
    completed:   '✅ Completed',
    time_up:     '⏰ Time Expired',
    auto_submit: '🔒 Auto-Submitted (Violations)',
  }[endReason] || endReason

  const rankStr = rank && totalParticipants ? `#${rank} / ${totalParticipants}` : 'N/A'

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${contestTitle} – Performance Report</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', 'Inter', system-ui, sans-serif;
      background: #0e0e16;
      color: #e2e8f0;
      padding: 0;
      min-width: 800px;
    }
    a { color: #a78bfa; }

    /* header */
    .rp-header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      border-bottom: 2px solid rgba(167,139,250,0.3);
      padding: 2rem 3rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
    }
    .rp-brand { font-size: 1.3rem; font-weight: 900; color: #a78bfa; letter-spacing: -0.02em; }
    .rp-contest-name { font-size: 1.6rem; font-weight: 800; color: #fff; margin-top: 0.2rem; }
    .rp-meta { font-size: 0.82rem; color: #94a3b8; margin-top: 0.4rem; }
    .rp-grade-circle {
      width: 90px; height: 90px; border-radius: 50%;
      border: 4px solid ${grade.color};
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: 0 0 24px ${grade.color}55;
      flex-shrink: 0;
    }
    .rp-grade-letter { font-size: 2.2rem; font-weight: 900; color: ${grade.color}; line-height: 1; }
    .rp-grade-sub    { font-size: 0.65rem; color: #94a3b8; margin-top: 2px; }

    /* section */
    .rp-body { padding: 2rem 3rem; max-width: 960px; margin: 0 auto; }
    .rp-section { margin-bottom: 2rem; }
    .rp-section-title {
      font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.1em; color: #64748b;
      margin-bottom: 1rem; padding-bottom: 6px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }

    /* stat cards */
    .rp-cards { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
    .rp-card {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 12px; padding: 1rem 1.2rem;
    }
    .rp-card-label { font-size: 0.7rem; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    .rp-card-value { font-size: 1.8rem; font-weight: 900; margin: 0.2rem 0 0.1rem; }
    .rp-card-sub   { font-size: 0.75rem; color: #64748b; }

    /* table */
    table { width: 100%; border-collapse: collapse; background: rgba(255,255,255,0.02); border-radius: 10px; overflow: hidden; }
    thead tr { background: rgba(255,255,255,0.05); }
    thead th { padding: 10px 14px; text-align: left; font-size: 0.72rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    tbody tr { border-top: 1px solid rgba(255,255,255,0.04); }
    tbody tr:hover { background: rgba(255,255,255,0.04); }

    /* progress bar */
    .rp-bar-wrap { background: rgba(255,255,255,0.06); border-radius: 999px; height: 10px; overflow: hidden; }
    .rp-bar-fill { height: 100%; border-radius: 999px; transition: width 0.3s; }

    /* suggestions */
    .rp-tip {
      display: flex; align-items: flex-start; gap: 0.8rem;
      background: rgba(255,255,255,0.03); border-radius: 10px;
      padding: 0.8rem 1rem; margin-bottom: 0.6rem;
      border-left: 3px solid rgba(167,139,250,0.4);
    }
    .rp-tip-icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
    .rp-tip-text { font-size: 0.87rem; color: #cbd5e1; line-height: 1.55; }

    /* footer */
    .rp-footer {
      text-align: center; padding: 1.5rem; font-size: 0.78rem; color: #334155;
      border-top: 1px solid rgba(255,255,255,0.05); margin-top: 1rem;
    }
    .rp-end-reason {
      display: inline-block;
      background: rgba(255,255,255,0.06);
      border-radius: 20px; padding: 3px 14px;
      font-size: 0.8rem; font-weight: 700; color: #94a3b8;
    }
  </style>
</head>
<body>

  <!-- HEADER -->
  <div class="rp-header">
    <div>
      <div class="rp-brand">∞ InfinityCode</div>
      <div class="rp-contest-name">${contestTitle}</div>
      <div class="rp-meta">
        ${userName} &nbsp;·&nbsp; ${dateStr}, ${timeStr} &nbsp;·&nbsp;
        <span class="rp-end-reason">${endReasonLabel}</span>
      </div>
    </div>
    <div class="rp-grade-circle">
      <div class="rp-grade-letter">${grade.letter}</div>
      <div class="rp-grade-sub">Overall</div>
    </div>
  </div>

  <div class="rp-body">

    <!-- SUMMARY CARDS -->
    <div class="rp-section">
      <div class="rp-section-title">Overall Summary</div>
      <div class="rp-cards">
        <div class="rp-card">
          <div class="rp-card-label">Score</div>
          <div class="rp-card-value" style="color:#c4b5fd;">${totalScore}</div>
          <div class="rp-card-sub">/ ${maxScore} pts</div>
        </div>
        <div class="rp-card">
          <div class="rp-card-label">Problems Solved</div>
          <div class="rp-card-value" style="color:#10b981;">${solved}</div>
          <div class="rp-card-sub">/ ${total} problems</div>
        </div>
        <div class="rp-card">
          <div class="rp-card-label">Duration</div>
          <div class="rp-card-value" style="color:#06b6d4;">${formatDuration(duration)}</div>
          <div class="rp-card-sub">total contest time</div>
        </div>
        <div class="rp-card">
          <div class="rp-card-label">Rank</div>
          <div class="rp-card-value" style="color:#f59e0b;">${rankStr}</div>
          <div class="rp-card-sub">participants</div>
        </div>
      </div>
    </div>

    <!-- METRICS BARS -->
    <div class="rp-section">
      <div class="rp-section-title">Performance Metrics</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem;">

        <!-- Speed -->
        <div class="rp-card">
          <div class="rp-card-label">Speed</div>
          <div style="font-size:1.3rem;font-weight:800;color:${speed.color};margin:0.4rem 0 0.3rem;">${speed.label}</div>
          <div style="font-size:0.8rem;color:#64748b;">Avg solve: ${avgSolveMs ? formatDuration(avgSolveMs) : 'N/A'}</div>
        </div>

        <!-- Accuracy -->
        <div class="rp-card">
          <div class="rp-card-label" style="margin-bottom:0.5rem;">Accuracy</div>
          <div style="font-size:1.6rem;font-weight:900;color:#10b981;">${accuracyPct}%</div>
          <div class="rp-bar-wrap" style="margin-top:0.5rem;">
            <div class="rp-bar-fill" style="width:${accuracyPct}%;background:linear-gradient(90deg,#059669,#10b981);"></div>
          </div>
        </div>

        <!-- Focus -->
        <div class="rp-card">
          <div class="rp-card-label" style="margin-bottom:0.5rem;">Focus Score</div>
          <div style="font-size:1.6rem;font-weight:900;color:${focusPct >= 80 ? '#10b981' : focusPct >= 50 ? '#f59e0b' : '#ef4444'};">${focusPct}</div>
          <div class="rp-bar-wrap" style="margin-top:0.5rem;">
            <div class="rp-bar-fill" style="width:${focusPct}%;background:linear-gradient(90deg,${focusPct >= 80 ? '#059669,#10b981' : focusPct >= 50 ? '#d97706,#f59e0b' : '#dc2626,#ef4444'});"></div>
          </div>
          <div style="font-size:0.75rem;color:#64748b;margin-top:0.4rem;">${violations} violation${violations !== 1 ? 's' : ''} recorded</div>
        </div>
      </div>
    </div>

    <!-- PROBLEMS TABLE -->
    <div class="rp-section">
      <div class="rp-section-title">Problem Breakdown</div>
      <table>
        <thead><tr>
          <th>#</th><th>Problem</th><th>Difficulty</th><th>Points</th><th>Status</th>
        </tr></thead>
        <tbody>${problemRows(problems, solvedIds)}</tbody>
      </table>
    </div>

    <!-- PROGRESS TIMELINE -->
    <div class="rp-section">
      <div class="rp-section-title">Progress Timeline</div>
      ${timelineBar(startTime, endTime, problems, solvedIds)}
      <p style="font-size:0.78rem;color:#475569;margin-top:0.5rem;">Green segments = solved problems &nbsp;|&nbsp; Gray = unsolved</p>
    </div>

    <!-- VIOLATIONS TABLE -->
    <div class="rp-section">
      <div class="rp-section-title">Focus & Discipline Log</div>
      <table>
        <thead><tr>
          <th>#</th><th>Violation Type</th><th>Action Taken</th>
        </tr></thead>
        <tbody>${violationRows(violationLog)}</tbody>
      </table>
    </div>

    <!-- LANGUAGE / SESSION -->
    <div class="rp-section">
      <div class="rp-section-title">Session Info</div>
      <div style="display:flex;gap:1rem;flex-wrap:wrap;">
        <div class="rp-card" style="flex:1;min-width:180px;">
          <div class="rp-card-label">Language Used</div>
          <div style="font-size:1.1rem;font-weight:700;color:#a78bfa;margin-top:0.4rem;">${language}</div>
        </div>
        <div class="rp-card" style="flex:1;min-width:180px;">
          <div class="rp-card-label">Contest End Reason</div>
          <div style="font-size:0.9rem;font-weight:700;color:#94a3b8;margin-top:0.4rem;">${endReasonLabel}</div>
        </div>
        <div class="rp-card" style="flex:1;min-width:180px;">
          <div class="rp-card-label">Overall Score</div>
          <div style="font-size:1.6rem;font-weight:900;color:${grade.color};margin-top:0.3rem;">${overallPct}% · ${grade.letter}</div>
        </div>
      </div>
    </div>

    <!-- SUGGESTIONS -->
    <div class="rp-section">
      <div class="rp-section-title">🧠 Smart Suggestions</div>
      ${suggestions.map(s => `
        <div class="rp-tip">
          <span class="rp-tip-icon">${s.icon}</span>
          <span class="rp-tip-text">${s.text}</span>
        </div>`).join('')}
    </div>

  </div>

  <div class="rp-footer">
    Generated by ∞ InfinityCode &nbsp;·&nbsp; ${dateStr} at ${timeStr}
    &nbsp;·&nbsp; Contest ID: ${contestId}
  </div>

</body>
</html>`
}


/* ── Download trigger ────────────────────────────────────── */

/**
 * Generate the report HTML and download it as a .html file.
 * The browser saves it to the user's Downloads folder automatically.
 *
 * @param {Object} data  Same params as buildReportHTML
 */
export function downloadContestReport(data) {
  try {
    const html    = buildReportHTML(data)
    const blob    = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url     = URL.createObjectURL(blob)
    const anchor  = document.createElement('a')
    const safe    = (data.contestTitle || 'contest').replace(/[^a-z0-9]/gi, '_')
    anchor.href     = url
    anchor.download = `InfinityCode_${safe}_Report.html`
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  } catch (err) {
    console.error('[ReportGenerator] Download failed:', err)
  }
}
