import AppNavbar from '../components/AppNavbar'
import './ExplorePage.css'

/* ─────────────────── CARD DATA ─────────────────── */
const SECTIONS = [
  {
    id: 'featured',
    title: 'Featured',
    cards: [
      { id: 'dsa',         label: "Interview Crash Course", title: 'Data Structures\n& Algorithms', chapters: 13, items: 149, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#6366f1 0%,#a78bfa 100%)' },
      { id: 'sysdesign',   label: "Interview Crash Course", title: 'System Design\nfor Interviews', chapters: 16, items: 81,  progress: 0, locked: false, gradient: 'linear-gradient(135deg,#3b82f6 0%,#818cf8 100%)' },
      { id: 'topinterview', label: 'Easy Collection',       title: 'Top Interview\nQuestions',      chapters: 9,  items: 48,  progress: 0, locked: false, gradient: 'linear-gradient(135deg,#8b5cf6 0%,#c4b5fd 100%)' },
      { id: 'beginners',   label: '',                       title: "Beginner's\nGuide",             chapters: 4,  items: 17,  progress: 0, locked: false, gradient: 'linear-gradient(135deg,#f97316 0%,#fdba74 100%)' },
    ],
  },
  {
    id: 'interview',
    title: 'Interview Prep',
    cards: [
      { id: 'google',    label: 'Get Well Prepared for', title: 'Google\nInterview',    chapters: 9, items: 85, progress: 0, locked: true,  gradient: 'linear-gradient(135deg,#f97316 0%,#fbbf24 100%)' },
      { id: 'amazon',    label: 'Top Questions from',    title: 'Amazon\nInterview',    chapters: 8, items: 68, progress: 0, locked: true,  gradient: 'linear-gradient(135deg,#374151 0%,#9ca3af 100%)' },
      { id: 'facebook',  label: 'Get Well Prepared for', title: 'Meta\nInterview',      chapters: 9, items: 79, progress: 0, locked: true,  gradient: 'linear-gradient(135deg,#1d4ed8 0%,#60a5fa 100%)' },
      { id: 'microsoft', label: 'Top Questions from',    title: 'Microsoft\nInterview', chapters: 8, items: 58, progress: 0, locked: true,  gradient: 'linear-gradient(135deg,#0ea5e9 0%,#38bdf8 100%)' },
    ],
  },
  {
    id: 'learn',
    title: 'Learn',
    cards: [
      { id: 'dp',          label: 'Detailed Explanation of', title: 'Dynamic\nProgramming', chapters: 6, items: 55, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#10b981 0%,#34d399 100%)' },
      { id: 'arrays101',   label: 'Introduction to',         title: 'Arrays 101',           chapters: 6, items: 31, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#f59e0b 0%,#78350f 100%)' },
      { id: 'sql',         label: 'Detailed Explanation of', title: 'SQL Language',         chapters: 4, items: 36, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#e879f9 0%,#7c3aed 100%)' },
      { id: 'binarysearch',label: 'Detailed Explanation of', title: 'Binary Search',        chapters: 4, items: 26, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#f59e0b 0%,#b45309 100%)' },
    ],
  },
  {
    id: 'data_structures',
    title: 'Data Structures',
    cards: [
      { id: 'linkedlist', label: 'Detailed Explanation of', title: 'Linked List',   chapters: 5, items: 24, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#8b5cf6 0%,#6d28d9 100%)' },
      { id: 'tree',       label: 'Detailed Explanation of', title: 'Binary Tree',   chapters: 7, items: 44, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#22c55e 0%,#15803d 100%)' },
      { id: 'hashtable',  label: 'Detailed Explanation of', title: 'Hash Table',    chapters: 4, items: 22, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#84cc16 0%,#4d7c0f 100%)' },
      { id: 'graph',      label: 'Detailed Explanation of', title: 'Graph Theory',  chapters: 6, items: 58, progress: 0, locked: false, gradient: 'linear-gradient(135deg,#06b6d4 0%,#0e7490 100%)' },
    ],
  },
]

/* Continue Previous card (first card in Featured with fake progress) */
const CONTINUE_CARD = { ...SECTIONS[0].cards[0], progress: 0, chapters: 1, items: 3 }

/* ─────────────────── CARD COMPONENT ─────────────────── */
function ExploreCard({ card, size = 'sm' }) {
  return (
    <div className={`ec-card ec-card--${size}`} style={{ background: card.gradient }}>
      {/* Lock badge */}
      {card.locked && (
        <div className="ec-lock-badge">🔒 Premium</div>
      )}

      {/* Content overlay */}
      <div className="ec-card-body">
        {card.label && <p className="ec-card-label">{card.label}</p>}
        <h3 className="ec-card-title">{card.title}</h3>
      </div>

      {/* Play button */}
      <button className="ec-play-btn" aria-label="Start">
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
          <path d="M8 5v14l11-7z"/>
        </svg>
      </button>

      {/* Footer stats */}
      <div className="ec-card-footer">
        <div className="ec-stat">
          <span className="ec-stat-val">{card.chapters}</span>
          <span className="ec-stat-lbl">Chapters</span>
        </div>
        <div className="ec-stat">
          <span className="ec-stat-val">{card.items}</span>
          <span className="ec-stat-lbl">{card.locked ? 'Locked' : 'Items'}</span>
        </div>
        <div className="ec-stat ec-stat--progress">
          <span className="ec-stat-val">{card.progress}%</span>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────── SECTION ROW ─────────────────── */
function SectionRow({ section }) {
  return (
    <section className="ep-section">
      <h2 className="ep-section-title">{section.title}</h2>
      <div className="ep-row">
        {section.cards.map(card => (
          <ExploreCard key={card.id} card={card} size="sm" />
        ))}
      </div>
    </section>
  )
}

/* ─────────────────── MAIN PAGE ─────────────────── */
export default function ExplorePage() {

  return (
    <div className="ep-root">

      <AppNavbar />

      {/* ── BODY ── */}
      <main className="ep-main">

        {/* ── CONTINUE PREVIOUS ── */}
        <div className="ep-continue-wrap">
          <p className="ep-continue-label">Welcome to</p>
          <h1 className="ep-page-title">InfinityCode Explore</h1>

          <div className="ep-continue-section">
            <p className="ep-continue-head">⊙ Continue Previous</p>
            <div className="ep-continue-card-row">
              <ExploreCard card={CONTINUE_CARD} size="lg" />
            </div>
          </div>
        </div>

        {/* ── SECTIONS ── */}
        <div className="ep-sections">
          {SECTIONS.map(sec => (
            <SectionRow key={sec.id} section={sec} />
          ))}
        </div>

      </main>
    </div>
  )
}
