import { useState, useRef, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'

function codeLines(name) {
  const seed = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
  return [68, 42, 82, 28, 58, 74, 36].map(
    (base, i) => Math.max(18, (base + ((seed * (i + 3)) % 30)) % 88)
  )
}

export default function ClipCard({ clip, isSelected, onClick, onDelete }) {
  const cardRef = useRef(null)
  const [tooltipPos, setTooltipPos] = useState(null)
  const lines = useMemo(() => codeLines(clip.name), [clip.name])

  const handleMouseEnter = useCallback(() => {
    if (cardRef.current) {
      const r = cardRef.current.getBoundingClientRect()
      setTooltipPos({ cx: r.left + r.width / 2, top: r.top })
    }
  }, [])

  const handleMouseLeave = useCallback(() => setTooltipPos(null), [])

  return (
    <>
      <div
        ref={cardRef}
        className={`clip-card ${isSelected ? 'selected' : ''}`}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="clip-thumb"
          style={{ background: `linear-gradient(140deg, ${clip.color}dd 0%, ${clip.color}55 100%)` }}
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
      </div>

      {tooltipPos && createPortal(
        <div style={{
          position: 'fixed',
          left: tooltipPos.cx,
          top: tooltipPos.top - 12,
          transform: 'translateX(-50%) translateY(-100%)',
          background: '#242428',
          border: '1px solid #3a3a44',
          borderRadius: '8px',
          padding: '11px 13px',
          width: '220px',
          zIndex: 9999,
          pointerEvents: 'none',
          boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
          animation: 'tooltipIn 0.12s ease',
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#e2e2e8', marginBottom: '5px' }}>
            {clip.name}
          </div>
          <div style={{ fontSize: '11px', color: '#9898a8', lineHeight: 1.5, marginBottom: '8px' }}>
            {clip.description || 'No description'}
          </div>
          <div style={{ fontSize: '10px', color: '#9d7cca', fontWeight: 600 }}>
            Click to view &amp; edit with AI →
          </div>
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid #3a3a44',
          }} />
        </div>,
        document.body
      )}
    </>
  )
}
