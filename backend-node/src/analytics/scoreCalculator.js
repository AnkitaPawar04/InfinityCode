/**
 * scoreCalculator.js
 * ─────────────────────────────────────────────────────────────
 * Analytics engine for InfinityCode Assessment Center.
 *
 * Handles:
 *   - Per-question scoring (full / partial / zero)
 *   - Violation penalty deduction
 *   - Time bonus for fast completion
 *   - Percentage + rank + feedback generation
 *
 * Usage:
 *   import { calculate } from './scoreCalculator.js';
 *   const result = calculate({ questions, answers, timeTaken, violations, totalDuration });
 */

/**
 * Rank thresholds
 * S ≥ 90  A ≥ 75  B ≥ 60  C ≥ 45  D ≥ 30  F < 30
 */
const RANK_THRESHOLDS = [
  { min: 90, rank: 'S', label: 'Outstanding! 🌟'        },
  { min: 75, rank: 'A', label: 'Great performance! 🎉'  },
  { min: 60, rank: 'B', label: 'Good job! 👍'            },
  { min: 45, rank: 'C', label: 'Average performance'    },
  { min: 30, rank: 'D', label: 'Below average'          },
  { min:  0, rank: 'F', label: 'Needs improvement 📚'   },
];

/**
 * Per-violation penalty: percentage points deducted from final score.
 * E.g. 2 violations → 2 × VIOLATION_PENALTY_PCT = deduction applied.
 */
const VIOLATION_PENALTY_PCT = 3;   // 3% per violation

/**
 * Time bonus: at most TIME_BONUS_MAX_PCT added when finishing very early.
 * Bonus = TIME_BONUS_MAX_PCT × (1 - timeTaken / totalDuration)
 * Only awarded when pct ≥ 50 (passing attempt).
 */
const TIME_BONUS_MAX_PCT = 5;      // up to 5% bonus

// ─────────────────────────────────────────────────────────────
// Core calculation
// ─────────────────────────────────────────────────────────────

/**
 * @param {object}  opts
 * @param {Array}   opts.questions      - full question objects (with .correct, .marks)
 * @param {object}  opts.answers        - { [qIndex]: selectedOptionIndex }
 * @param {number}  opts.timeTaken      - seconds taken to complete
 * @param {number}  opts.violations     - number of anti-cheat violations recorded
 * @param {number}  opts.totalDuration  - total allowed seconds (assessment.duration * 60)
 * @returns {ScoreResult}
 */
export function calculate({ questions = [], answers = {}, timeTaken = 0, violations = 0, totalDuration = 3600 }) {

  let rawScore   = 0;   // marks earned
  let totalMarks = 0;   // max possible marks
  let correct    = 0;
  let wrong      = 0;
  let skipped    = 0;

  questions.forEach((q, i) => {
    const marks      = Number(q.marks) || 1;
    totalMarks      += marks;

    const answered   = answers[i] !== undefined && answers[i] !== null && answers[i] !== '';
    if (!answered) {
      skipped++;
      return;
    }

    // support both numeric index and string option comparison
    const userAns    = answers[i];
    const correctAns = q.correct;

    if (String(userAns) === String(correctAns)) {
      rawScore += marks;
      correct++;
    } else {
      wrong++;
      // Optional negative marking: uncomment below to subtract ¼ mark per wrong
      // rawScore = Math.max(0, rawScore - (marks * 0.25));
    }
  });

  // Base percentage (before penalties/bonuses)
  const basePct = totalMarks > 0 ? (rawScore / totalMarks) * 100 : 0;

  // ── Violation penalty ──────────────────────────────────────
  const penaltyPct  = Math.min(violations * VIOLATION_PENALTY_PCT, 20); // cap at 20%
  const penaltyMark = Math.round((penaltyPct / 100) * totalMarks);

  // ── Time bonus ────────────────────────────────────────────
  let timeBonusMark = 0;
  if (basePct >= 50 && totalDuration > 0 && timeTaken < totalDuration) {
    const fraction   = 1 - (timeTaken / totalDuration);          // 0..1
    const bonusPct   = Math.min(fraction * TIME_BONUS_MAX_PCT, TIME_BONUS_MAX_PCT);
    timeBonusMark    = Math.round((bonusPct / 100) * totalMarks);
  }

  // ── Final score ────────────────────────────────────────────
  const finalScore = Math.max(0, rawScore - penaltyMark + timeBonusMark);
  const finalPct   = totalMarks > 0 ? Math.min(100, (finalScore / totalMarks) * 100) : 0;
  const pctRounded = Math.round(finalPct);

  // ── Rank + feedback ────────────────────────────────────────
  const { rank, label: feedback } = RANK_THRESHOLDS.find(t => pctRounded >= t.min) || RANK_THRESHOLDS.at(-1);

  return {
    score:          finalScore,
    rawScore,
    totalMarks,
    percentage:     pctRounded,
    correct,
    wrong,
    skipped,
    totalQuestions: questions.length,
    violations,
    penaltyMark,
    timeBonusMark,
    rank,
    feedback,
  };
}

/**
 * Analyse topic-level weak areas for a user across multiple results.
 *
 * @param {Array} resultRows  - AssessmentResult records joined with Assessment
 * @returns {Array}           - [{ language, successRate, attempts, avgScore }] sorted by successRate ASC
 */
export function analyseWeakTopics(resultRows) {
  const map = {};  // keyed by language

  resultRows.forEach(row => {
    const lang  = row.language || 'general';
    if (!map[lang]) map[lang] = { attempts: 0, passed: 0, totalPct: 0 };
    map[lang].attempts++;
    if (row.passed) map[lang].passed++;
    map[lang].totalPct += row.percentage || 0;
  });

  return Object.entries(map)
    .map(([language, d]) => ({
      language,
      attempts:    d.attempts,
      successRate: d.attempts ? Math.round((d.passed / d.attempts) * 100) : 0,
      avgScore:    d.attempts ? Math.round(d.totalPct / d.attempts) : 0,
    }))
    .sort((a, b) => a.successRate - b.successRate);  // weakest first
}

/**
 * Build a growth curve: monthly average score for charting.
 *
 * @param {Array} resultRows  - AssessmentResult records with createdAt + percentage
 * @returns {Array}           - [{ month: 'Jan 2025', avgPct: 72 }, ...]
 */
export function growthCurve(resultRows) {
  const monthly = {};

  resultRows.forEach(row => {
    const d     = new Date(row.createdAt);
    const key   = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
    if (!monthly[key]) monthly[key] = { label, total: 0, count: 0 };
    monthly[key].total += row.percentage || 0;
    monthly[key].count++;
  });

  return Object.keys(monthly)
    .sort()
    .map(k => ({
      month:  monthly[k].label,
      avgPct: Math.round(monthly[k].total / monthly[k].count),
    }));
}
