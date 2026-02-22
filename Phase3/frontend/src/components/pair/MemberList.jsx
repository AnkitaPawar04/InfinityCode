// ──────────────────────────────────────────────
// MemberList — shows connected room members
// Props: members, host, user, onKick, isHost
// ──────────────────────────────────────────────
export default function MemberList({ members, host, user, onKick, isHost }) {
  return (
    <div className="ml-wrap">
      <div className="ml-header">
        👥 Members
        <span className="ml-count">{members.length}</span>
      </div>

      <div className="ml-list">
        {members.map(m => {
          const isCurrentUser = m.id === user?.id
          const isMemberHost  = m.id === host?.id

          return (
            <div key={m.id} className={`ml-member${isCurrentUser ? ' ml-member--you' : ''}`}>
              <div className="ml-avatar">
                {(m.username?.[0] || '?').toUpperCase()}
              </div>
              <div className="ml-info">
                <span className="ml-name">
                  {m.username}
                  {isCurrentUser && <span className="ml-you-tag">You</span>}
                </span>
                {isMemberHost && <span className="ml-host-tag">Host</span>}
              </div>

              {/* Kick button — host can kick non-host members */}
              {isHost && !isCurrentUser && !isMemberHost && (
                <button
                  className="ml-kick-btn"
                  onClick={() => onKick(m.id)}
                  title={`Remove ${m.username}`}
                >
                  ✕
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
