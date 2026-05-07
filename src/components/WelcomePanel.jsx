import { useState } from 'react'

const COLORS = ['#7b5ea7', '#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#4fb5c6', '#c6a53e']

const EXAMPLES = [
  { label: 'React SaaS', text: 'React + Node.js SaaS dashboard with user auth (JWT), billing page (Stripe), analytics charts, and a team settings panel.' },
  { label: 'REST API', text: 'Express REST API — users, projects, tasks. PostgreSQL with Prisma ORM. JWT middleware. Input validation with Zod.' },
  { label: 'Next.js store', text: 'Next.js e-commerce: product catalog, shopping cart (Zustand), checkout form, order confirmation page.' },
]

export default function WelcomePanel({ tracks, onAddClip, onBulkAddClips }) {
  const [path, setPath] = useState(null) // null | 'manual' | 'ai'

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
      color: COLORS[0],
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
        <div>
          <div className="welcome-title">Project created. How do you want to start?</div>
          <div className="welcome-subtitle">You can always switch approaches or mix both.</div>
        </div>

        {path === null && (
          <div className="welcome-paths">
            <button className="welcome-path-card" onClick={() => setPath('manual')}>
              <div className="welcome-path-icon">＋</div>
              <div className="welcome-path-name">Add clips yourself</div>
              <div className="welcome-path-desc">
                Define each feature as a clip. Add your own code — paste existing files, write from scratch, or ask AI per clip.
              </div>
              <div className="welcome-path-cta">Get started →</div>
            </button>

            <button className="welcome-path-card ai" onClick={() => setPath('ai')}>
              <div className="welcome-path-icon">✦</div>
              <div className="welcome-path-name">Generate project with AI</div>
              <div className="welcome-path-desc">
                Describe your project in plain English. AI breaks it into clips and writes starter code for each one.
              </div>
              <div className="welcome-path-cta" style={{ color: 'var(--accent)' }}>Generate clips →</div>
            </button>
          </div>
        )}

        {path === 'manual' && (
          <div className="welcome-form">
            <div className="welcome-form-header">
              <div className="welcome-form-title">Name your first clip</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                A clip = one feature (Auth, Dashboard, Checkout…). You'll add code files to it next.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-input"
                style={{ flex: 2 }}
                value={clipName}
                onChange={e => setClipName(e.target.value)}
                placeholder="e.g. User Auth, Product Catalog, Checkout…"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleQuickAdd()}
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={handleQuickAdd}
                disabled={!clipName.trim() || !trackId}
              >
                Create clip →
              </button>
              <button className="btn btn-ghost" onClick={() => setPath(null)}>← Back</button>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                You'll add code files after creating it
              </span>
            </div>
          </div>
        )}

        {path === 'ai' && (
          <div className="welcome-form">
            <div className="welcome-form-header">
              <div className="welcome-form-title">Describe your project</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                Plain English is fine. AI will create clips with real starter code.
              </div>
            </div>

            <textarea
              className="form-input"
              style={{ minHeight: 90, resize: 'vertical', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.6 }}
              value={description}
              onChange={e => { setDescription(e.target.value); setGenError(null) }}
              placeholder={'e.g. "React dashboard with user auth (JWT), analytics charts, billing page (Stripe), and team settings panel"'}
              disabled={generating}
              autoFocus
            />

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>Try:</span>
              {EXAMPLES.map(ex => (
                <button
                  key={ex.label}
                  className="btn btn-ghost"
                  style={{ fontSize: 11, padding: '3px 8px' }}
                  onClick={() => setDescription(ex.text)}
                  disabled={generating}
                >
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={handleGenerate}
                disabled={!description.trim() || generating}
              >
                {generating
                  ? <><span className="spinner">⟳</span> Generating…</>
                  : <>✦ Generate clips</>}
              </button>
              <button className="btn btn-ghost" onClick={() => { setPath(null); setGenError(null) }}>← Back</button>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                You can edit everything after
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
