export default function Header({ selectedClip, aiPanelOpen, onToggleAI }) {
  return (
    <header className="header">
      <div className="header-logo">
        <span className="header-logo-icon">✂</span>
        Code-Cut
      </div>
      <div className="header-mode-badge">Clips</div>

      <div className="header-spacer" />

      {selectedClip && (
        <div className="header-clip-info">
          <span style={{ color: 'var(--text3)' }}>editing</span>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: selectedClip.color,
              flexShrink: 0,
            }}
          />
          <span className="header-clip-name">{selectedClip.name}</span>
          <span style={{ color: 'var(--text3)' }}>·</span>
          <span style={{ color: 'var(--text3)' }}>{selectedClip.language}</span>
        </div>
      )}

      <div className="header-divider" />

      <button
        className={`icon-btn ${aiPanelOpen ? 'active' : ''}`}
        onClick={onToggleAI}
        title="Toggle AI Panel"
      >
        ✦
      </button>
    </header>
  )
}
