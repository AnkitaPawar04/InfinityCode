import { useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const MAX_VIOLATIONS = 3

/**
 * ContestGuard
 * Wraps the contest room and enforces Locked Mode:
 *  - Fullscreen enforcement
 *  - Tab / window blur detection
 *  - Back/refresh blocking
 *  - Violation counter → auto-submit at limit
 *
 * Props:
 *   contestId     – UUID of the running contest
 *   onViolation   – (count, action) => void  called on every violation
 *   onAutoSubmit  – ()              => void  called when limit is reached
 */
export default function ContestGuard({ contestId, onViolation, onAutoSubmit, children }) {
  const navigate         = useNavigate()
  const violationCount   = useRef(0)
  const isAutoSubmitted  = useRef(false)

  /* ── helpers ── */
  const postViolation = useCallback(async (type) => {
    if (isAutoSubmitted.current) return
    violationCount.current += 1
    const count = violationCount.current

    let action = 'warning'
    if (count === 2)          action = 'final_warning'
    else if (count >= MAX_VIOLATIONS) action = 'auto_submit'

    // Notify parent
    onViolation?.(count, action)

    // Persist to backend (fire-and-forget – don't block UI)
    try {
      const token = localStorage.getItem('token')
      await fetch(`/api/contests/${contestId}/violation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ violationType: type, timestamp: new Date().toISOString() })
      })
    } catch (_) { /* silent – client-side tracking is authoritative */ }

    if (count >= MAX_VIOLATIONS) {
      isAutoSubmitted.current = true
      onAutoSubmit?.()
    }
  }, [contestId, onViolation, onAutoSubmit])

  const requestFullscreen = useCallback(() => {
    const el = document.documentElement
    if (el.requestFullscreen)            el.requestFullscreen().catch(() => {})
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
    else if (el.mozRequestFullScreen)    el.mozRequestFullScreen()
  }, [])

  /* ── enter fullscreen on mount ── */
  useEffect(() => {
    requestFullscreen()
  }, [requestFullscreen])

  /* ── fullscreen exit detection ── */
  useEffect(() => {
    const onFsChange = () => {
      const isFs = !!(
        document.fullscreenElement     ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement
      )
      if (!isFs && !isAutoSubmitted.current) {
        postViolation('fullscreen_exit')
        // Attempt re-entry
        setTimeout(() => requestFullscreen(), 500)
      }
    }
    document.addEventListener('fullscreenchange',       onFsChange)
    document.addEventListener('webkitfullscreenchange', onFsChange)
    document.addEventListener('mozfullscreenchange',    onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange',       onFsChange)
      document.removeEventListener('webkitfullscreenchange', onFsChange)
      document.removeEventListener('mozfullscreenchange',    onFsChange)
    }
  }, [postViolation, requestFullscreen])

  /* ── tab switch / visibility change ── */
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !isAutoSubmitted.current) {
        postViolation('tab_switch')
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [postViolation])

  /* ── window blur ── */
  useEffect(() => {
    const onBlur = () => {
      if (!isAutoSubmitted.current) postViolation('blur')
    }
    window.addEventListener('blur', onBlur)
    return () => window.removeEventListener('blur', onBlur)
  }, [postViolation])

  /* ── page refresh / close prevention ── */
  useEffect(() => {
    const onBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''   // Chrome requires this
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  /* ── browser back button ── */
  useEffect(() => {
    // Push a dummy entry so popping it doesn't leave the page
    window.history.pushState(null, '', window.location.href)
    const onPopState = () => {
      window.history.pushState(null, '', window.location.href)
      if (!isAutoSubmitted.current) postViolation('route_change')
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [postViolation])

  /* ── cleanup fullscreen on unmount ── */
  useEffect(() => {
    return () => {
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
    }
  }, [])

  return <>{children}</>
}
