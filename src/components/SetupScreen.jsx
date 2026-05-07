import { useState } from 'react'

const COLORS = ['#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#7b5ea7', '#4fb5c6', '#c6a53e']

const PRESETS = [
  { name: 'Frontend', color: '#4f86c6' },
  { name: 'Backend',  color: '#3faa6e' },
  { name: 'Testing',  color: '#d97c3a' },
]

export default function SetupScreen({ onCreate }) {
  const [projectName, setProjectName] = useState('')
  const [tracks, setTracks] = useState(PRESETS)
  const [newName, setNewName] = useState('')

  const addTrack = () => {
    if (!newName.trim()) return
    setTracks(t => [...t, { name: newName.trim(), color: COLORS[t.length % COLORS.length] }])
    setNewName('')
  }

  const removeTrack = (i) => setTracks(t => t.filter((_, idx) => idx !== i))
  const setColor = (i, c) => setTracks(t => t.map((tr, idx) => idx === i ? { ...tr, color: c } : tr))
  const rename = (i, n) => setTracks(t => t.map((tr, idx) => idx === i ? { ...tr, name: n } : tr))

  const canCreate = projectName.trim() && tracks.length > 0

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div>
          <div className="setup-logo">✂ Code-Cut</div>
          <div className="setup-tagline">Precision AI code editing — you stay in control</div>
        </div>

        <div className="setup-field">
          <label className="form-label">Project name</label>
          <input
            className="form-input"
            value={projectName}
            onChange={e => setProjectName(e.target.value)}
            placeholder="e.g. E-commerce Platform, Auth Service, Dashboard…"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && canCreate && onCreate(projectName.trim(), tracks)}
          />
        </div>

        <div className="setup-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <label className="form-label" style={{ margin: 0 }}>Tracks</label>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>
              One track per concern — Frontend, Backend, Testing…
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
                >×</button>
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

        <button
          className="btn btn-primary"
          style={{ width: '100%', padding: '12px', fontSize: 14 }}
          disabled={!canCreate}
          onClick={() => onCreate(projectName.trim(), tracks)}
        >
          Create Project →
        </button>
      </div>
    </div>
  )
}
