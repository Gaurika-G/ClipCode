import { useState, useMemo } from 'react'

function codeLines(name) {
  const seed = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
  return [68, 42, 82, 28, 58, 74, 36].map(
    (base, i) => Math.max(18, (base + ((seed * (i + 3)) % 30)) % 88)
  )
}

export default function ClipCard({ clip, isSelected, onClick, onDelete }) {
  const [hovered, setHovered] = useState(false)
  const lines = useMemo(() => codeLines(clip.name), [clip.name])

  return (
    <div
      className={`clip-card ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="clip-thumb"
        style={{
          background: `linear-gradient(140deg, ${clip.color}dd 0%, ${clip.color}66 100%)`,
        }}
      >
        {lines.map((w, i) => (
          <div
            key={i}
            className="clip-code-line"
            style={{ width: `${w}%`, opacity: Math.max(0.25, 0.65 - i * 0.06) }}
          />
        ))}
        <div className="clip-thumb-overlay" />
        <span className="clip-lang-badge">{clip.language}</span>
      </div>

      <div className="clip-info">
        <div className="clip-name">{clip.name}</div>
        <div className="clip-desc-short">{clip.description}</div>
      </div>

      <button
        className="clip-delete"
        onClick={e => { e.stopPropagation(); onDelete() }}
        title="Remove clip"
      >
        ×
      </button>

      {hovered && (
        <div className="clip-tooltip">
          <div className="clip-tooltip-name">{clip.name}</div>
          <div className="clip-tooltip-desc">{clip.description || 'No description'}</div>
          <div className="clip-tooltip-hint">Click to view code →</div>
        </div>
      )}
    </div>
  )
}
