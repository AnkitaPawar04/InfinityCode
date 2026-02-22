// ──────────────────────────────────────────────
// SharedEditor — real-time collaborative code textarea
// Props: code, language, isLocked, isHost, onChange
// ──────────────────────────────────────────────
import { useRef } from 'react'

const LANG_STARTERS = {
  javascript: '// Start coding together!\n\nfunction solution() {\n  \n}\n',
  python:     '# Start coding together!\n\ndef solution():\n    pass\n',
  java:       '// Start coding together!\n\nclass Solution {\n    public void solve() {\n        \n    }\n}\n',
  cpp:        '// Start coding together!\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n',
  c:          '// Start coding together!\n#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n',
}

export default function SharedEditor({ code, language, isLocked, isHost, onChange }) {
  const taRef = useRef(null)

  // Tab-key support inside textarea
  const handleKeyDown = e => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = taRef.current
      const start = ta.selectionStart
      const end   = ta.selectionEnd
      const newCode = code.substring(0, start) + '  ' + code.substring(end)
      onChange(newCode)
      // Restore cursor
      requestAnimationFrame(() => {
        ta.selectionStart = start + 2
        ta.selectionEnd   = start + 2
      })
    }
  }

  const locked = isLocked && !isHost

  return (
    <div className="se-wrap">
      {locked && (
        <div className="se-locked-banner">
          🔒 Editing is locked by the host
        </div>
      )}
      <textarea
        ref={taRef}
        className={`se-textarea${locked ? ' se-textarea--locked' : ''}`}
        value={code}
        onChange={e => !locked && onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        readOnly={locked}
        placeholder={LANG_STARTERS[language] || '// Start coding...'}
      />
    </div>
  )
}
