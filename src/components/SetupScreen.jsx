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

        {/* App brand — sits above the card */}
        <div className="setup-brand">
          <span className="setup-brand-icon">✂</span>
          <span className="setup-brand-name">Code-Cut</span>
        </div>

        <div className="setup-card">
          <div>
            <div className="setup-card-title">New project</div>
            <div className="setup-card-sub">Set up your workspace in under a minute</div>
          </div>

          {/* Project name */}
          <div className="setup-field">
            <label className="form-label">Project name</label>
            <input
              className="form-input"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              placeholder="e.g. Todo App, E-commerce Site, Auth Service…"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && document.getElementById('track-input')?.focus()}
            />
          </div>

          {/* Tracks */}
          <div className="setup-field">
            <label className="form-label">Tracks</label>

            {/* What's a track? */}
            <div className="setup-track-explainer">
              <div className="setup-explainer-title">What's a track?</div>
              <div className="setup-explainer-body">
                Tracks help you organize related coding work. Create one for any part of your project you want to develop separately:
              </div>
              <div className="setup-explainer-examples">
                <div><span>Feature</span> Login · Search · Dashboard · Filter</div>
                <div><span>Component</span> Navbar · Sidebar · Card · Form</div>
                <div><span>Layer</span> Frontend · Backend · Database</div>
                <div><span>Task</span> Testing · Debugging · Refactoring</div>
              </div>
            </div>

            {/* Track list */}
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

            {/* Add track input */}
            <div className="setup-add-row">
              <input
                id="track-input"
                className="form-input"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder={tracks.length === 0 ? 'Name your first track and press Enter…' : 'Add another track…'}
                onKeyDown={e => e.key === 'Enter' && addTrack()}
                style={{ flex: 1 }}
              />
              <button className="btn btn-ghost" onClick={addTrack}>+ Add</button>
            </div>

            {tracks.length === 0 && (
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                You need at least one track to continue
              </div>
            )}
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
    </div>
  )
}
