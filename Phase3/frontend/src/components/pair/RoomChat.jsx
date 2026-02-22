// ──────────────────────────────────────────────
// RoomChat — real-time chat for coding rooms
// Props: messages, onSend, user
// ──────────────────────────────────────────────
import { useState, useEffect, useRef } from 'react'

export default function RoomChat({ messages, onSend, user }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = () => {
    const msg = input.trim()
    if (!msg) return
    onSend(msg)
    setInput('')
  }

  const formatTime = ts => {
    const d = new Date(ts)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="rc-wrap">
      <div className="rc-header">💬 Room Chat</div>

      <div className="rc-messages">
        {messages.length === 0 && (
          <p className="rc-empty">No messages yet. Say hi! 👋</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rc-msg ${m.type === 'system' ? 'rc-msg--system' : m.user === user?.username ? 'rc-msg--self' : 'rc-msg--other'}`}
          >
            {m.type === 'system' ? (
              <span className="rc-sys-text">{m.message}</span>
            ) : (
              <>
                <div className="rc-msg-meta">
                  <span className="rc-msg-user">
                    {m.user === user?.username ? 'You' : m.user}
                  </span>
                  <span className="rc-msg-time">{formatTime(m.timestamp)}</span>
                </div>
                <div className="rc-msg-body">{m.message}</div>
              </>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="rc-input-row">
        <input
          className="rc-input"
          placeholder="Type a message…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          maxLength={500}
        />
        <button className="rc-send-btn" onClick={send} disabled={!input.trim()}>
          ➤
        </button>
      </div>
    </div>
  )
}
