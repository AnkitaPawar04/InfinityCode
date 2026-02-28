/**
 * CircularScore – SVG ring chart.
 * Props:
 *   percentage  – 0..100
 *   score       – raw score (displayed inside)
 *   total       – max marks (displayed inside)
 *   size        – px (default 160)
 *   label       – text below percentage
 *   passed      – boolean (affects color)
 */
import './assessment.css'

export default function CircularScore({ percentage = 0, score, total, size = 160, label, passed }) {
  const radius  = (size / 2) - 14
  const circumf = 2 * Math.PI * radius
  const offset  = circumf - (percentage / 100) * circumf
  const pct     = Math.round(percentage)

  const color = passed == null
    ? pct >= 75 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#ef4444'
    : passed ? '#10b981' : '#ef4444'

  const feedback =
    pct >= 90 ? 'Outstanding! 🌟' :
    pct >= 75 ? 'Great performance! 🎉' :
    pct >= 60 ? 'Good job! 👍' :
    pct >= 40 ? 'Average performance' :
    'Needs improvement'

  return (
    <div className="cs-root" style={{ width: size, textAlign: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10"
        />
        {/* Progress arc */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumf}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
        />
        {/* Center text */}
        <text x="50%" y="46%" textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize={size * 0.18} fontWeight="800" fontFamily="Inter,sans-serif">
          {pct}%
        </text>
        {score != null && total != null && (
          <text x="50%" y="64%" textAnchor="middle" dominantBaseline="middle"
            fill="rgba(255,255,255,0.5)" fontSize={size * 0.1} fontFamily="Inter,sans-serif">
            {score}/{total}
          </text>
        )}
      </svg>

      {label && <div className="cs-label" style={{ color }}>{label}</div>}
      <div className="cs-feedback" style={{ color }}>{feedback}</div>
    </div>
  )
}
