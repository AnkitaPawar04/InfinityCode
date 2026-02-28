import { useState, useEffect, useRef } from 'react'

/**
 * ContestTimer
 * Counts down from endTime to now.
 * Turns red when < 5 minutes remain.
 * Calls onExpire() when time hits zero.
 *
 * Props:
 *   endTime   – Date | string  (ISO or Date object)
 *   onExpire  – () => void
 */
export default function ContestTimer({ endTime, onExpire }) {
  const [remaining, setRemaining] = useState(0)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire  // keep ref fresh without re-running effect

  useEffect(() => {
    const target = new Date(endTime).getTime()

    const tick = () => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setRemaining(0)
        onExpireRef.current?.()
        return
      }
      setRemaining(diff)
    }

    tick()  // run immediately
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endTime])

  const totalSecs  = Math.max(0, Math.floor(remaining / 1000))
  const hours      = Math.floor(totalSecs / 3600)
  const minutes    = Math.floor((totalSecs % 3600) / 60)
  const seconds    = totalSecs % 60

  const pad = n => String(n).padStart(2, '0')
  const isCritical = remaining > 0 && remaining < 5 * 60 * 1000  // < 5 min
  const isExpired  = remaining === 0

  return (
    <div className={`ct-root ${isCritical ? 'ct-critical' : ''} ${isExpired ? 'ct-expired' : ''}`}>
      <span className="ct-icon">{isExpired ? '⏰' : '⏱️'}</span>
      <span className="ct-time">
        {hours > 0 && <>{pad(hours)}<span className="ct-sep">:</span></>}
        {pad(minutes)}<span className="ct-sep">:</span>{pad(seconds)}
      </span>
      {isCritical && !isExpired && <span className="ct-pulse" />}
    </div>
  )
}
