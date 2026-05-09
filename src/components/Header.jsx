import { useState } from 'react'

const AUTO_COLORS = ['#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#7b5ea7', '#4fb5c6', '#c6a53e']

export default function Header({ project, selectedClip, selectedFile, aiPanelOpen, onToggleAI, onAddTrack, onReset }) {
  const [addingTrack, setAddingTrack] = useState(false)
  const [trackName, setTrackName] = useState('')

  const handleAdd = () => {
    if (!trackName.trim()) return
    const nextColor = AUTO_COLORS[(project?.tracks.length || 0) % AUTO_COLORS.length]
    onAddTrack(trackName.trim(), nextColor)
    setTrackName('')
    setAddingTrack(false)
  }

  return (
    <header className="header">
      <div className="header-logo">
        <span className="header-logo-icon">✂</span>
        Code-Cut
      </div>

      {project && (
        <div className="header-project-name">{project.name}</div>
      )}

      <div className="header-spacer" />

      {selectedClip && (
        <div className="header-clip-info">
          <div className="header-clip-dot" style={{ background: selectedClip.color }} />
          <span className="header-clip-name">{selectedClip.name}</span>
          {selectedFile && (
            <>
              <span style={{ color: 'var(--text3)' }}>›</span>
              <span style={{ color: 'var(--text2)', fontFamily: 'monospace', fontSize: 11 }}>
                {selectedFile.path || selectedFile.language}
              </span>
            </>
          )}
        </div>
      )}

      <div className="header-divider" />

      {addingTrack ? (
        <div className="header-add-track-form">
          <input
            className="form-input"
            style={{ height: 28, padding: '0 8px', fontSize: 12, width: 160 }}
            value={trackName}
            onChange={e => setTrackName(e.target.value)}
            placeholder="Track name…"
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter') handleAdd()
              if (e.key === 'Escape') setAddingTrack(false)
            }}
          />
          <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={handleAdd}>
            Add
          </button>
          <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setAddingTrack(false)}>
            ✕
          </button>
        </div>
      ) : (
        <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setAddingTrack(true)}>
          + Track
        </button>
      )}

      <button
        className={`icon-btn ${aiPanelOpen ? 'active' : ''}`}
        onClick={onToggleAI}
        title="Toggle AI panel"
      >
        ✦
      </button>

      <button
        className="icon-btn"
        onClick={onReset}
        title="Reset project"
        style={{ fontSize: 12 }}
      >
        ↺
      </button>
    </header>
  )
}
