/**
 * CameraMonitor – shows a small webcam preview in the corner.
 * Reports violations via onViolation(reason) callback.
 * Props:
 *   active        – boolean, whether monitoring is on
 *   onViolation   – fn(reason: string)
 *   expanded      – show larger preview (default: false / corner chip)
 */
import { useEffect, useRef, useState } from 'react'
import './assessment.css'

export default function CameraMonitor({ active, onViolation, expanded = false }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [status, setStatus] = useState('idle')  // idle | requesting | active | denied | off
  const [minimized, setMinimized] = useState(false)

  useEffect(() => {
    if (!active) {
      stopStream()
      setStatus('off')
      return
    }
    startCamera()
    return stopStream
  }, [active]) // eslint-disable-line

  const startCamera = async () => {
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setStatus('active')

      // Detect if camera is disabled mid-exam
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        setStatus('denied')
        onViolation?.('Camera turned off during exam')
      })
    } catch (err) {
      setStatus('denied')
      onViolation?.('Camera access denied')
      console.warn('Camera error:', err.message)
    }
  }

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
  }

  if (!active) return null

  return (
    <div className={`cam-monitor ${expanded ? 'cam-expanded' : 'cam-chip'} ${minimized ? 'cam-hidden' : ''}`}>
      <div className="cam-header">
        <span className={`cam-dot cam-dot--${status === 'active' ? 'green' : 'red'}`} />
        <span className="cam-label">
          {status === 'requesting' && 'Camera…'}
          {status === 'active'     && 'Live'}
          {status === 'denied'     && '⚠ Camera off'}
          {status === 'off'        && 'Off'}
        </span>
        <button className="cam-min-btn" onClick={() => setMinimized(p => !p)} title="Minimize">
          {minimized ? '▲' : '▼'}
        </button>
      </div>

      {!minimized && (
        <>
          {status === 'active' ? (
            <video
              ref={videoRef}
              className="cam-video"
              autoPlay
              muted
              playsInline
            />
          ) : status === 'denied' ? (
            <div className="cam-denied">
              <span>📷</span>
              <p>{status === 'requesting' ? 'Accessing…' : 'Camera unavailable'}</p>
            </div>
          ) : (
            <div className="cam-denied">
              <span>⏳</span>
              <p>Requesting camera…</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
