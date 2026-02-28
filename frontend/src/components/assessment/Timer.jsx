/**
 * Timer – plain countdown display.
 * Props:
 *   totalSeconds  – initial seconds
 *   onTick        – fn(secondsLeft) optional
 *   onExpire      – fn() called when reaches 0
 *   running       – boolean
 */
import { useEffect, useRef, useState } from 'react'
import './assessment.css'

export default function Timer({ totalSeconds, onTick, onExpire, running }) {
  const [left, setLeft] = useState(totalSeconds)
  const intervalRef = useRef(null)

  // Reset when totalSeconds changes
  useEffect(() => { setLeft(totalSeconds) }, [totalSeconds])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setLeft(prev => {
          const next = prev - 1
          onTick?.(next)
          if (next <= 0) {
            clearInterval(intervalRef.current)
            onExpire?.()
            return 0
          }
          return next
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running]) // eslint-disable-line

  const h  = Math.floor(left / 3600)
  const m  = Math.floor((left % 3600) / 60)
  const s  = left % 60
  const pct = (left / totalSeconds) * 100

  const warn   = left <= totalSeconds * 0.25 && left > totalSeconds * 0.1
  const danger = left <= totalSeconds * 0.1

  return (
    <div className={`timer-wrap ${warn ? 'timer-warn' : ''} ${danger ? 'timer-danger' : ''}`}>
      <div className="timer-bar-bg">
        <div className="timer-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="timer-digits">
        {h > 0 && `${String(h).padStart(2,'0')}:`}
        {String(m).padStart(2,'0')}:{String(s).padStart(2,'0')}
      </span>
    </div>
  )
}
