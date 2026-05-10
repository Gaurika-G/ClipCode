import { useState } from 'react'

const AUTO_COLORS = ['#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#7b5ea7', '#4fb5c6', '#c6a53e']

export default function SetupScreen({ onCreate }) {
  const [projectName, setProjectName] = useState('')
  const [tracks, setTracks] = useState([])
  const [newName, setNewName] = useState('')

  const addTrack = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    setTracks(t => [...t, { name: trimmed, color: AUTO_COLORS[t.length % AUTO_COLORS.length] }])
    setNewName('')
  }

  const removeTrack = (i) => setTracks(t => t.filter((_, idx) => idx !== i))
  const rename = (i, n) => setTracks(t => t.map((tr, idx) => idx === i ? { ...tr, name: n } : tr))

  const canCreate = projectName.trim() && tracks.length > 0

  return (
    <div className="setup-screen">
      <div className="setup-outer">

        {/* Brand above the card */}
        <div className="setup-brand">
          <span className="setup-brand-icon">✂</span>
          <span className="setup-brand-name">Code-Cut</span>
        </div>

        <div className="setup-card">

          {/* ── What is Code-Cut ── */}
          <div className="setup-intro">
            <div className="setup-intro-title">AI code editing — targeted, not guesswork</div>
            <div className="setup-intro-body">
              Instead of asking AI to "fix my app", you organise your project into
              <strong> clips</strong> — one per feature. Then you point AI at exactly one clip,
              so it only touches the code you want.
            </div>
            <div className="setup-how-it-works">
              <div className="setup-step"><span className="setup-step-num">1</span><span>Create a project and add <strong>tracks</strong> (categories for your work)</span></div>
              <div className="setup-step"><span className="setup-step-num">2</span><span>Add <strong>clips</strong> to each track — one clip per feature</span></div>
              <div className="setup-step"><span className="setup-step-num">3</span><span>Ask AI to code or modify any clip — it only touches that clip's files</span></div>
            </div>
          </div>

          <div className="setup-divider" />

          {/* ── Project name ── */}
          <div className="setup-field">
            <label className="form-label">
              <span className="setup-step-badge">1</span> Project name
            </label>
            <input
              className="form-input"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              placeholder="e.g. Todo App, E-commerce Site, Auth Service…"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && document.getElementById('track-input')?.focus()}
            />
          </div>

          {/* ── Tracks ── */}
          <div className="setup-field">
            <label className="form-label">
              <span className="setup-step-badge">2</span> Tracks
            </label>

            <div className="setup-track-explainer">
              <div className="setup-explainer-title">Tracks group related clips together</div>
              <div className="setup-explainer-body">
                Create one track for each area of your project you want to work on separately.
                You can always add more later.
              </div>
              <div className="setup-explainer-examples">
                <div><span>By feature:</span> Login · Search · Dashboard · Checkout</div>
                <div><span>By layer:</span> Frontend · Backend · Database · DevOps</div>
                <div><span>By task:</span> Features · Bug Fixes · Refactoring · Tests</div>
              </div>
            </div>

            {tracks.length > 0 && (
              <div className="setup-track-list">
                {tracks.map((tr, i) => (
                  <div key={i} className="setup-track-row">
                    <div className="setup-track-dot" style={{ background: tr.color }} />
                    <input
                      className="form-input setup-track-name-input"
                      value={tr.name}
                      onChange={e => rename(i, e.target.value)}
                    />
                    <button
                      className="icon-btn"
                      onClick={() => removeTrack(i)}
                      style={{ color: 'var(--text3)', borderColor: 'transparent', flexShrink: 0 }}
                    >×</button>
                  </div>
                ))}
              </div>
            )}

            <div className="setup-add-row">
              <input
                id="track-input"
                className="form-input"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder={tracks.length === 0 ? 'Type a track name and press Enter…' : 'Add another track…'}
                onKeyDown={e => e.key === 'Enter' && addTrack()}
                style={{ flex: 1 }}
              />
              <button className="btn btn-ghost" onClick={addTrack}>+ Add</button>
            </div>

            {tracks.length === 0 && (
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                Add at least one track to continue
              </div>
            )}
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px', fontSize: 14 }}
            disabled={!canCreate}
            onClick={() => onCreate(projectName.trim(), tracks)}
          >
            Create Project — go to Step 3 →
          </button>
        </div>
      </div>
    </div>
  )
}
