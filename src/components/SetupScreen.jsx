import { useState } from 'react'

const COLORS = ['#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#7b5ea7', '#4fb5c6', '#c6a53e']

const PRESETS = [
  { name: 'Frontend', color: '#4f86c6' },
  { name: 'Backend',  color: '#3faa6e' },
  { name: 'Testing',  color: '#d97c3a' },
]

const EXAMPLES = [
  {
    label: 'React SaaS app',
    text: 'A React + Node.js SaaS dashboard with user auth (JWT), a subscription billing page (Stripe), an analytics dashboard with charts, and a team settings panel.',
  },
  {
    label: 'REST API',
    text: 'Express REST API for a task management app. Endpoints for users, projects, and tasks. PostgreSQL with Prisma ORM. JWT auth middleware. Input validation with Zod.',
  },
  {
    label: 'E-commerce site',
    text: 'Next.js e-commerce store with a product catalog, product detail pages, shopping cart (Zustand), checkout form, and order confirmation page.',
  },
]

export default function SetupScreen({ onCreate }) {
  const [projectName, setProjectName] = useState('')
  const [tracks, setTracks] = useState(PRESETS)
  const [newName, setNewName] = useState('')
  const [description, setDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [genProgress, setGenProgress] = useState('')

  const addTrack = () => {
    if (!newName.trim()) return
    setTracks(t => [...t, { name: newName.trim(), color: COLORS[t.length % COLORS.length] }])
    setNewName('')
  }

  const removeTrack = (i) => setTracks(t => t.filter((_, idx) => idx !== i))
  const setColor = (i, c) => setTracks(t => t.map((tr, idx) => idx === i ? { ...tr, color: c } : tr))
  const rename = (i, n) => setTracks(t => t.map((tr, idx) => idx === i ? { ...tr, name: n } : tr))

  const handleGenerateWithAI = async () => {
    if (!projectName.trim() || !description.trim() || tracks.length === 0) return
    setGenerating(true)
    setGenError(null)
    setGenProgress('Analyzing project…')

    try {
      setGenProgress('AI is designing your clip structure…')
      const res = await fetch('/api/decompose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: projectName.trim(),
          description: description.trim(),
          tracks,
        }),
      })
      const data = await res.json()
      if (data.error) {
        setGenError(data.error)
        return
      }

      setGenProgress(`Creating ${data.clips.length} clips…`)
      onCreate(projectName.trim(), tracks, data.clips)
    } catch {
      setGenError('Could not reach the server. Make sure npm run dev is running.')
    } finally {
      setGenerating(false)
      setGenProgress('')
    }
  }

  const canCreate = projectName.trim() && tracks.length > 0
  const canGenerate = canCreate && description.trim()

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div className="setup-logo">✂ Code-Cut</div>
        <div className="setup-tagline">
          Precision AI code editing — target exactly what you want changed
        </div>

        {/* Project name */}
        <div className="setup-field">
          <label className="form-label">Project name</label>
          <input
            className="form-input"
            value={projectName}
            onChange={e => setProjectName(e.target.value)}
            placeholder="e.g. E-commerce Platform, Auth Service, Dashboard…"
            autoFocus
          />
        </div>

        {/* Tracks */}
        <div className="setup-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <label className="form-label" style={{ margin: 0 }}>Tracks</label>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>
              One track per concern — Frontend, Backend, Testing, DevOps…
            </span>
          </div>

          <div className="setup-track-list">
            {tracks.map((tr, i) => (
              <div key={i} className="setup-track-row">
                <div className="setup-track-color-dot" style={{ background: tr.color }} />
                <input
                  className="form-input setup-track-name-input"
                  value={tr.name}
                  onChange={e => rename(i, e.target.value)}
                />
                <div className="setup-color-swatches">
                  {COLORS.map(c => (
                    <div
                      key={c}
                      className={`color-swatch ${tr.color === c ? 'active' : ''}`}
                      style={{ background: c, width: 18, height: 18 }}
                      onClick={() => setColor(i, c)}
                    />
                  ))}
                </div>
                <button
                  className="icon-btn"
                  onClick={() => removeTrack(i)}
                  style={{ color: 'var(--danger)', borderColor: 'transparent', flexShrink: 0 }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="setup-add-row">
            <input
              className="form-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Add another track…"
              onKeyDown={e => e.key === 'Enter' && addTrack()}
              style={{ flex: 1 }}
            />
            <button className="btn btn-ghost" onClick={addTrack}>+ Add</button>
          </div>
        </div>

        {/* AI Generate section */}
        <div className="setup-field setup-ai-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <label className="form-label" style={{ margin: 0 }}>
              <span style={{ color: 'var(--accent)' }}>✦</span> Generate clips with AI
            </label>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>optional — skip to start empty</span>
          </div>

          <textarea
            className="form-input"
            style={{ minHeight: 80, resize: 'vertical', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.6 }}
            value={description}
            onChange={e => { setDescription(e.target.value); setGenError(null) }}
            placeholder={`Describe your project in plain English. AI will break it into clips with real code.\n\ne.g. "React dashboard with user auth, analytics charts, billing page, and team settings"`}
            disabled={generating}
          />

          {/* Example chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--text3)', alignSelf: 'center' }}>Try:</span>
            {EXAMPLES.map(ex => (
              <button
                key={ex.label}
                className="btn btn-ghost"
                style={{ fontSize: 11, padding: '3px 8px', borderRadius: 4 }}
                onClick={() => setDescription(ex.text)}
                disabled={generating}
              >
                {ex.label}
              </button>
            ))}
          </div>

          {genError && <div className="ai-error" style={{ marginTop: 8 }}>{genError}</div>}

          {generating && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="spinner">⟳</span> {genProgress}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-ghost"
            style={{ flex: 1, padding: '11px', fontSize: 13 }}
            disabled={!canCreate || generating}
            onClick={() => onCreate(projectName.trim(), tracks, [])}
          >
            Start empty
          </button>
          <button
            className="btn btn-primary"
            style={{ flex: 2, padding: '11px', fontSize: 14 }}
            disabled={!canGenerate || generating}
            onClick={handleGenerateWithAI}
          >
            {generating
              ? <><span className="spinner">⟳</span> Generating…</>
              : <>✦ Generate clips with AI →</>}
          </button>
        </div>
      </div>
    </div>
  )
}
