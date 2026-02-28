/**
 * QuestionPanel – renders a single question.
 * Supports: mcq, output, true-false, short-answer, coding, debug
 *
 * Props:
 *   question      – { question, options[], type, code }
 *   index         – 0-based
 *   total         – total questions
 *   selected      – currently selected value (option index OR text string)
 *   onSelect      – fn(value)  — option index for mcq/output/true-false, string for text types
 *   marks         – marks for this question
 */
import './assessment.css'

const TYPE_LABELS = {
  mcq:           '◉ MCQ',
  output:        '⌨ Output Prediction',
  debug:         '🐛 Debugging',
  coding:        '💻 Coding Concept',
  'true-false':  '✓✗ True / False',
  'short-answer':'✏ Short Answer',
}

export default function QuestionPanel({ question: q, index, total, selected, onSelect, marks }) {
  if (!q) return null
  const type = q.type || 'mcq'

  /* Determine if this type uses free-text input */
  const isTextType = type === 'short-answer' || type === 'coding'

  return (
    <div className="qp-root">
      {/* ── Meta row ── */}
      <div className="qp-meta">
        <span className="qp-num">Q{index + 1} / {total}</span>
        <span className={`qp-type qp-type--${type}`}>
          {TYPE_LABELS[type] || '◉ MCQ'}
        </span>
        <span className="qp-marks">{marks ?? 1} mark{marks !== 1 ? 's' : ''}</span>
      </div>

      {/* ── Question text ── */}
      <div className="qp-question">{q.question}</div>

      {/* ── Optional code block (for debug / output questions) ── */}
      {q.code && (
        <pre className="qp-code"><code>{q.code}</code></pre>
      )}

      {/* ── True / False ── */}
      {type === 'true-false' && (
        <div className="qp-options qp-tf-row">
          {(q.options || ['True', 'False']).map((opt, i) => (
            <button
              key={i}
              className={`qp-option qp-tf-btn${selected === i ? ' qp-option--selected' : ''}`}
              onClick={() => onSelect(i)}
            >
              <span className="qp-tf-icon">{opt === 'True' || i === 0 ? '✓' : '✗'}</span>
              <span className="qp-option-text">{opt}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── MCQ / Output / Debug (option buttons) ── */}
      {!isTextType && type !== 'true-false' && q.options && q.options.length > 0 && (
        <div className="qp-options">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className={`qp-option${selected === i ? ' qp-option--selected' : ''}`}
              onClick={() => onSelect(i)}
            >
              <span className="qp-option-letter">{String.fromCharCode(65 + i)}</span>
              <span className="qp-option-text">{opt}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Short Answer / Coding (text area) ── */}
      {isTextType && (
        <div className="qp-text-wrap">
          <textarea
            className="qp-textarea"
            rows={type === 'coding' ? 8 : 4}
            placeholder={type === 'coding' ? 'Write your code / explanation here…' : 'Type your answer here…'}
            value={typeof selected === 'string' ? selected : ''}
            onChange={e => onSelect(e.target.value)}
          />
          <span className="qp-text-hint">
            {type === 'coding' ? '💡 Explain concepts or write pseudocode' : '💡 Keep your answer concise'}
          </span>
        </div>
      )}
    </div>
  )
}
