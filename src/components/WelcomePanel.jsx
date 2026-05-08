import { useState } from 'react'

const EXAMPLES = [
  { label: 'React SaaS', text: 'React + Node.js SaaS dashboard with user auth (JWT), billing page (Stripe), analytics charts, and team settings.' },
  { label: 'REST API', text: 'Express REST API — users, projects, tasks. PostgreSQL + Prisma ORM. JWT middleware. Zod validation.' },
  { label: 'Next.js store', text: 'Next.js e-commerce: product catalog, shopping cart (Zustand), checkout form, order confirmation.' },
]

export default function WelcomePanel({ tracks, onAddClip, onBulkAddClips }) {
  // Manual path
  const [clipName, setClipName] = useState('')
  const [trackId, setTrackId] = useState(tracks[0]?.id || '')

  // AI path
  const [description, setDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [genProgress, setGenProgress] = useState('')

  const handleQuickAdd = () => {
    if (!clipName.trim() || !trackId) return
    onAddClip({
      name: clipName.trim(),
      description: '',
      trackId,
      sectionId: null,
      color: '#7b5ea7',
      order: 0,
      files: [],
    })
  }

  const handleGenerate = async () => {
    if (!description.trim()) return
    setGenerating(true)
    setGenError(null)
    setGenProgress('AI is designing your clip structure…')
    try {
      const res = await fetch('/api/decompose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName: 'Project', description: description.trim(), tracks }),
      })
      const data = await res.json()
      if (data.error) { setGenError(data.error); return }
      setGenProgress(`Creating ${data.clips.length} clips…`)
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

        {/* Tracks status */}
        <div className="welcome-tracks-bar">
          <span className="welcome-tracks-label">
            {tracks.length} track{tracks.length !== 1 ? 's' : ''} ready:
          </span>
          {tracks.map(t => (
            <span key={t.id} className="welcome-track-chip">
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: t.color, marginRight: 5, flexShrink: 0 }} />
              {t.name}
            </span>
          ))}
        </div>

        <div className="welcome-heading">
          <div className="welcome-title">Now add clips to your tracks</div>
          <div className="welcome-subtitle">
            Each clip = one feature or module (e.g. "User Auth", "Dashboard", "Checkout").
            Add as many as your project needs.
          </div>
        </div>

        {/* Two-column: both paths immediately visible */}
        <div className="welcome-split">

          {/* Left: Manual */}
          <div className="welcome-col">
            <div className="welcome-col-header">
              <span className="welcome-col-icon">＋</span>
              <div>
                <div className="welcome-col-title">Add a clip</div>
                <div className="welcome-col-sub">Name it, pick a track, code it yourself or via AI later</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                className="form-input"
                value={clipName}
                onChange={e => setClipName(e.target.value)}
                placeholder="Clip name (e.g. User Auth, Dashboard…)"
                onKeyDown={e => e.key === 'Enter' && handleQuickAdd()}
              />
              <select
                className="form-input form-select"
                value={trackId}
                onChange={e => setTrackId(e.target.value)}
              >
                {tracks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <button
                className="btn btn-primary"
                onClick={handleQuickAdd}
                disabled={!clipName.trim() || !trackId}
              >
                Create clip →
              </button>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                Add code files to it after — paste existing or write fresh
              </div>
            </div>
          </div>

          <div className="welcome-divider">or</div>

          {/* Right: AI generate */}
          <div className="welcome-col">
            <div className="welcome-col-header">
              <span className="welcome-col-icon ai">✦</span>
              <div>
                <div className="welcome-col-title">Generate all clips with AI</div>
                <div className="welcome-col-sub">Describe the project — AI creates all clips with real starter code</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <textarea
                className="form-input"
                style={{ minHeight: 78, resize: 'none', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.6 }}
                value={description}
                onChange={e => { setDescription(e.target.value); setGenError(null) }}
                placeholder={'e.g. "React dashboard with user auth (JWT), analytics charts, billing (Stripe), team settings"'}
                disabled={generating}
              />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {EXAMPLES.map(ex => (
                  <button
                    key={ex.label}
                    className="btn btn-ghost"
                    style={{ fontSize: 10, padding: '2px 7px' }}
                    onClick={() => setDescription(ex.text)}
                    disabled={generating}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
              <button
                className="btn btn-primary"
                style={{ background: 'var(--accent)' }}
                onClick={handleGenerate}
                disabled={!description.trim() || generating}
              >
                {generating
                  ? <><span className="spinner">⟳</span> {genProgress || 'Generating…'}</>
                  : <>✦ Generate clips</>}
              </button>
              {genError && <div className="ai-error">{genError}</div>}
            </div>
          </div>
        </div>

        <div className="welcome-hint">↓ Clips appear in the timeline below — drag to reorder, click to view code</div>
      </div>
    </div>
  )
}
