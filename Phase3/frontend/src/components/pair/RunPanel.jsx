// ──────────────────────────────────────────────
// RunPanel — shows execution output for the room
// Props: output, error, running, runBy, onRun, language
// ──────────────────────────────────────────────
export default function RunPanel({ output, error, running, runBy, onRun, language }) {
  return (
    <div className="rp-wrap">
      <div className="rp-header">
        <span>▶ Output</span>
        {running && (
          <span className="rp-running">
            <span className="rp-spinner" />
            {runBy ? `${runBy} is running…` : 'Running…'}
          </span>
        )}
        <button
          className="rp-run-btn"
          onClick={onRun}
          disabled={running}
        >
          {running ? '…' : '▶ Run'}
        </button>
      </div>

      <div className="rp-output">
        {!output && !error && !running && (
          <span className="rp-placeholder">Click ▶ Run to execute code.<br/>Output is shared with all members.</span>
        )}
        {error && <span className="rp-error">{error}</span>}
        {output && <span className="rp-text">{output}</span>}
        {running && !output && !error && (
          <span className="rp-placeholder">Executing…</span>
        )}
      </div>

      {runBy && !running && (
        <div className="rp-meta">Last run by <strong>{runBy}</strong></div>
      )}
    </div>
  )
}
