import { useState } from 'react'

const CLIP_EXAMPLES = ['Login Form', 'User Profile', 'Shopping Cart', 'Search Results', 'Dashboard', 'Settings Page']

const AI_EXAMPLES = [
  { label: 'React SaaS', text: 'React + Node.js SaaS dashboard with user auth (JWT), billing page (Stripe), analytics charts, and team settings.' },
  { label: 'REST API', text: 'Express REST API — users, projects, tasks. PostgreSQL + Prisma ORM. JWT middleware. Zod validation.' },
  { label: 'Next.js store', text: 'Next.js e-commerce: product catalog, shopping cart with Zustand, checkout form, order confirmation.' },
]

export default function WelcomePanel({ tracks, onAddClip, onBulkAddClips }) {
  const [clipName, setClipName] = useState('')
  const [trackId, setTrackId] = useState(tracks[0]?.id || '')
  const [showAI, setShowAI] = useState(false)
  const [description, setDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [genProgress, setGenProgress] = useState('')

  const handleAddClip = () => {
    if (!clipName.trim() || !trackId) return
    onAddClip({ name: clipName.trim(), description: '', trackId, sectionId: null, color: '#7b5ea7', order: 0, files: [] })
  }

  const handleGenerate = async () => {
    if (!description.trim()) return
    setGenerating(true)
    setGenError(null)
    setGenProgress('Analysing your project…')
    try {
      const res = await fetch('/api/decompose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName: 'Project', description: description.trim(), tracks }),
      })
      const data = await res.json()
      if (data.error) { setGenError(data.error); return }
      setGenProgress(`Building ${data.clips.length} clips…`)
      onBulkAddClips(data.clips)
    } catch {
      setGenError('Could not reach the server. Make sure npm run dev is running.')
    } finally {
      setGenerating(false)
      setGenProgress('')
    }
  }

  return (
    <div className="welcome-panel">
      <div className="welcome-inner">

        {/* Step badge */}
        <div className="welcome-step-badge">
          <span className="setup-step-num">3</span>
          <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: 16 }}>Add clips to your tracks</span>
        </div>

        {/* What's a clip */}
        <div className="welcome-clip-explainer">
          <div className="welcome-clip-title">What's a clip?</div>
          <div className="welcome-clip-body">
            A clip represents <strong>one feature</strong> of your project — it holds all the files
            that feature needs. You'll add code to each clip, then ask AI to modify exactly that clip.
          </div>
          <div className="welcome-clip-examples">
            {CLIP_EXAMPLES.map(ex => (
              <span key={ex} className="welcome-clip-chip">{ex}</span>
            ))}
          </div>
        </div>

        {/* Tracks summary */}
        <div className="welcome-tracks-bar">
          <span className="welcome-tracks-label">Your tracks:</span>
          {tracks.map(t => (
            <span key={t.id} className="welcome-track-chip">
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: t.color, marginRight: 5, flexShrink: 0 }} />
              {t.name}
            </span>
          ))}
        </div>

        {/* ── Primary: add first clip ── */}
        {!showAI && (
          <div className="welcome-add-clip-form">
            <div className="welcome-add-clip-title">Name your first clip</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-input"
                style={{ flex: 2 }}
                value={clipName}
                onChange={e => setClipName(e.target.value)}
                placeholder="e.g. Login Form, Task List, Product Catalog…"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleAddClip()}
              />
              <select
                className="form-input form-select"
                style={{ flex: 1 }}
                value={trackId}
                onChange={e => setTrackId(e.target.value)}
              >
                {tracks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button
              className="btn btn-primary"
              style={{ fontSize: 14, padding: '11px' }}
              onClick={handleAddClip}
              disabled={!clipName.trim() || !trackId}
            >
              Create clip →
            </button>
            <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.6 }}>
              After creating it, use the AI panel on the right to generate its code,
              or add files manually from the left sidebar.
            </div>

            <button
              className="welcome-ai-toggle"
              onClick={() => setShowAI(true)}
            >
              ✦ I have a full project in mind — let AI generate all clips at once
            </button>
          </div>
        )}

        {/* ── Secondary: AI generate all ── */}
        {showAI && (
          <div className="welcome-ai-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="welcome-add-clip-title">✦ Generate all clips with AI</div>
              <button
                style={{ fontSize: 11, color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => { setShowAI(false); setGenError(null) }}
              >
                ← Back
              </button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
              Describe your whole project. AI will break it into clips and write real starter
              code for each one — distributed across your tracks.
            </div>
            <textarea
              className="form-input"
              style={{ minHeight: 80, resize: 'vertical', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.6 }}
              value={description}
              onChange={e => { setDescription(e.target.value); setGenError(null) }}
              placeholder={'e.g. "React dashboard with user auth (JWT), analytics charts, billing (Stripe), team settings panel"'}
              disabled={generating}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>Try:</span>
              {AI_EXAMPLES.map(ex => (
                <button key={ex.label} className="btn btn-ghost" style={{ fontSize: 10, padding: '2px 7px' }}
                  onClick={() => setDescription(ex.text)} disabled={generating}>
                  {ex.label}
                </button>
              ))}
            </div>
            {genError && <div className="ai-error">{genError}</div>}
            {generating && (
              <div style={{ fontSize: 12, color: 'var(--accent)', display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="spinner">⟳</span> {genProgress}
              </div>
            )}
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={!description.trim() || generating}
            >
              {generating ? <><span className="spinner">⟳</span> Generating…</> : <>✦ Generate clips</>}
            </button>
          </div>
        )}

        <div className="welcome-hint">↓ Your tracks are in the timeline below — clips appear there once created</div>
      </div>
    </div>
  )
}
