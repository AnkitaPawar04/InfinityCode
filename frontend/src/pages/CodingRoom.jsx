import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar'
import SharedEditor from '../components/pair/SharedEditor'
import RoomChat from '../components/pair/RoomChat'
import MemberList from '../components/pair/MemberList'
import RunPanel from '../components/pair/RunPanel'
import { connectSocket } from '../services/socket'
import api from '../services/api'
import '../components/pair/pair.css'
import './CodingRoom.css'



const LANGUAGES = [
  { value: 'javascript', label: 'JS' },
  { value: 'python',     label: 'PY' },
  { value: 'java',       label: 'Java' },
  { value: 'cpp',        label: 'C++' },
  { value: 'c',          label: 'C' },
]

export default function CodingRoom() {
  const { roomCode } = useParams()
  const navigate     = useNavigate()

  const [user, setUser]         = useState(null)
  const [room, setRoom]         = useState(null)     // sanitized room info
  const [members, setMembers]   = useState([])
  const [code, setCode]         = useState('')
  const [language, setLanguage] = useState('javascript')
  const [messages, setMessages] = useState([])
  const [isLocked, setIsLocked] = useState(false)

  const [runOutput, setRunOutput]   = useState('')
  const [runError, setRunError]     = useState('')
  const [running, setRunning]       = useState(false)
  const [runBy, setRunBy]           = useState('')

  const [status, setStatus]     = useState('connecting')  // connecting | joined | error
  const [errorMsg, setErrorMsg] = useState('')

  // Keep stable ref to socket
  const socketRef    = useRef(null)
  const codeRef      = useRef(code)
  const debounceRef  = useRef(null)
  codeRef.current = code

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Load user on mount
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { navigate('/login'); return }
    setUser(JSON.parse(stored))
  }, [navigate])

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Connect socket + join room
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  useEffect(() => {
    if (!user) return

    const socket = connectSocket()
    socketRef.current = socket

    // â”€â”€ Event handlers â”€â”€
    socket.on('pair:joined', ({ room, code, language, chat, members }) => {
      setRoom(room)
      setCode(code)
      setLanguage(language)
      setMessages(chat || [])
      setMembers(members || [])
      setIsLocked(room.isLocked)
      setStatus('joined')
    })

    socket.on('pair:created', ({ room, code, language, chat, members }) => {
      setRoom(room)
      setCode(code)
      setLanguage(language)
      setMessages(chat || [])
      setMembers(members || [])
      setIsLocked(room.isLocked)
      setStatus('joined')
    })

    socket.on('pair:error', ({ message }) => {
      setErrorMsg(message)
      setStatus('error')
    })

    // Remote code update (from other members)
    socket.on('pair:updateCode', ({ code }) => {
      setCode(code)
    })

    // Language change
    socket.on('pair:updateLanguage', ({ language }) => {
      setLanguage(language)
    })

    // New chat message
    socket.on('pair:message', (msg) => {
      setMessages(prev => [...prev, msg])
    })

    // Member joined
    socket.on('pair:memberJoined', ({ members }) => {
      setMembers(members)
    })

    // Member left
    socket.on('pair:memberLeft', ({ members }) => {
      setMembers(members)
    })

    // Host changed
    socket.on('pair:hostChanged', ({ host }) => {
      setRoom(prev => prev ? { ...prev, host } : prev)
    })

    // Lock changed
    socket.on('pair:lockChanged', ({ isLocked }) => {
      setIsLocked(isLocked)
    })

    // Kicked by host
    socket.on('pair:kicked', ({ message }) => {
      alert(message)
      navigate('/pair-programming')
    })

    // Shared run result
    socket.on('pair:runBroadcast', ({ output, error, by }) => {
      setRunOutput(output || '')
      setRunError(error || '')
      setRunning(false)
      setRunBy(by || '')
    })

    // Join the room
    socket.emit('pair:join', {
      roomCode,
      user: { id: user.id, username: user.username },
    })

    // Cleanup on unmount
    return () => {
      socket.off('pair:joined')
      socket.off('pair:created')
      socket.off('pair:error')
      socket.off('pair:updateCode')
      socket.off('pair:updateLanguage')
      socket.off('pair:message')
      socket.off('pair:memberJoined')
      socket.off('pair:memberLeft')
      socket.off('pair:hostChanged')
      socket.off('pair:lockChanged')
      socket.off('pair:kicked')
      socket.off('pair:runBroadcast')
    }
  }, [user, roomCode, navigate])

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Local code edit â†’ debounced socket
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleCodeChange = (newCode) => {
    setCode(newCode)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      socketRef.current?.emit('pair:code', { roomCode, code: newCode })
    }, 150)
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Language change
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleLanguageChange = (lang) => {
    setLanguage(lang)
    socketRef.current?.emit('pair:language', { roomCode, language: lang })
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Run code
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleRun = async () => {
    if (running) return
    setRunning(true)
    setRunOutput('')
    setRunError('')
    setRunBy(user.username)

    try {
      const res = await api.post('/run', { code: codeRef.current, language })
      const { output, error } = res.data

      // Broadcast result to the room
      socketRef.current?.emit('pair:runResult', {
        roomCode,
        output: output || '',
        error:  error  || '',
        language,
        by: user.username,
      })

      setRunOutput(output || '')
      setRunError(error   || '')
    } catch (err) {
      const msg = err.response?.data?.error || 'Run failed. Is the backend running?'
      setRunError(msg)
      socketRef.current?.emit('pair:runResult', {
        roomCode,
        output: '',
        error:  msg,
        language,
        by: user.username,
      })
    } finally {
      setRunning(false)
    }
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Chat send
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleSendChat = (message) => {
    socketRef.current?.emit('pair:chat', { roomCode, message, user })
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Lock toggle (host only)
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleToggleLock = () => {
    socketRef.current?.emit('pair:lock', { roomCode })
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Kick member (host only)
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleKick = (memberId) => {
    socketRef.current?.emit('pair:kick', { roomCode, memberId })
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Leave room
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleLeave = () => {
    navigate('/pair-programming')
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Copy room code
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const [copied, setCopied] = useState(false)
  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const isHost = user && room && user.id === room.host?.id

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Render states
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  if (status === 'connecting') {
    return (
      <div className="cr-page">
        <AppNavbar />
        <div className="cr-state-center">
          <div className="cr-spinner" />
          <p className="cr-state-msg">Joining room <strong>{roomCode}</strong>â€¦</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="cr-page">
        <AppNavbar />
        <div className="cr-state-center">
          <div className="cr-state-icon">âŒ</div>
          <h2 className="cr-state-title">Couldn't join room</h2>
          <p className="cr-state-msg">{errorMsg}</p>
          <button className="cr-back-btn" onClick={() => navigate('/pair-programming')}>
            â† Back to Pair Programming
          </button>
        </div>
      </div>
    )
  }

  /* â”€â”€ Main room UI â”€â”€ */
  return (
    <div className="cr-page">
      <AppNavbar />

      {/* Room toolbar */}
      <div className="cr-toolbar">
        <div className="cr-toolbar-left">
          {/* Room code pill */}
          <button className="cr-code-pill" onClick={handleCopyCode} title="Click to copy">
            <span className="cr-code-label">ROOM</span>
            <span className="cr-code-val">{roomCode}</span>
            <span className="cr-code-copy">{copied ? 'âœ“' : 'âŽ˜'}</span>
          </button>

          {/* Member count */}
          <span className="cr-member-badge">
            ðŸ‘¥ {members.length} / {room?.capacity || '?'}
          </span>

          {/* Language selector */}
          <div className="cr-lang-row">
            {LANGUAGES.map(l => (
              <button
                key={l.value}
                className={`cr-lang-btn${language === l.value ? ' cr-lang-btn--active' : ''}`}
                onClick={() => handleLanguageChange(l.value)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cr-toolbar-right">
          {/* Lock button (host only) */}
          {isHost && (
            <button
              className={`cr-icon-btn${isLocked ? ' cr-icon-btn--warn' : ''}`}
              onClick={handleToggleLock}
              title={isLocked ? 'Unlock editing' : 'Lock editing'}
            >
              {isLocked ? 'ðŸ”’' : 'ðŸ”“'}
            </button>
          )}

          {/* Leave */}
          <button className="cr-leave-btn" onClick={handleLeave}>
            â† Leave
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="cr-grid">
        {/* Editor column */}
        <div className="cr-editor-col">
          <SharedEditor
            code={code}
            language={language}
            isLocked={isLocked}
            isHost={isHost}
            onChange={handleCodeChange}
          />
        </div>

        {/* Right sidebar */}
        <div className="cr-sidebar">
          {/* Output */}
          <div className="cr-run-section">
            <RunPanel
              output={runOutput}
              error={runError}
              running={running}
              runBy={runBy}
              onRun={handleRun}
              language={language}
            />
          </div>

          {/* Members */}
          <div className="cr-members-section">
            <MemberList
              members={members}
              host={room?.host}
              user={user}
              isHost={isHost}
              onKick={handleKick}
            />
          </div>

          {/* Chat */}
          <div className="cr-chat-section">
            <RoomChat
              messages={messages}
              onSend={handleSendChat}
              user={user}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
