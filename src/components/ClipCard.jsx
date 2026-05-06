import { useState, useRef, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'

function codeLines(name) {
  const seed = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
  return [65, 40, 80, 25, 55, 70].map(
    (base, i) => Math.max(15, (base + ((seed * (i + 3)) % 28)) % 85)
  )
}

const LANG_COLORS = {
  jsx: '#61dafb', tsx: '#3178c6', js: '#f7df1e', ts: '#3178c6',
  py: '#3572a5', css: '#563d7c', html: '#e34c26', json: '#888',
}

export default function ClipCard({ clip, isSelected, isDragging, onClick, onDelete }) {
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

  const uniqueLangs = [...new Set(clip.files.map(f => f.language))].slice(0, 4)

  return (
    <>
      <div
        ref={cardRef}
        className={`clip-card ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: isDragging ? 'grabbing' : 'pointer' }}
      >
        <div
          className="clip-thumb"
          style={{ background: `linear-gradient(140deg, ${clip.color}dd 0%, ${clip.color}44 100%)` }}
        >
          {lines.map((w, i) => (
            <div
              key={i}
              className="clip-code-line"
              style={{ width: `${w}%`, opacity: Math.max(0.2, 0.6 - i * 0.07) }}
            />
          ))}
          <div className="clip-thumb-overlay" />

          {/* File count badge */}
          {clip.files.length > 0 && (
            <div className="clip-file-count">
              {clip.files.length} {clip.files.length === 1 ? 'file' : 'files'}
            </div>
          )}

          {/* Language dots */}
          <div className="clip-lang-dots">
            {uniqueLangs.map(lang => (
              <div
                key={lang}
                className="clip-lang-dot-small"
                style={{ background: LANG_COLORS[lang] || '#7b5ea7' }}
                title={lang}
              />
            ))}
          </div>
        </div>

        <div className="clip-info">
          <div className="clip-name">{clip.name}</div>
          <div className="clip-desc-short">{clip.description}</div>
        </div>

        <button
          className="clip-delete"
          onClick={e => { e.stopPropagation(); onDelete() }}
          title="Remove clip"
        >×</button>
      </div>

      {tooltipPos && createPortal(
        <div style={{
          position: 'fixed',
          left: tooltipPos.cx,
          top: tooltipPos.top - 12,
          transform: 'translateX(-50%) translateY(-100%)',
          background: '#1c1c20',
          border: '1px solid #3a3a44',
          borderRadius: 8,
          padding: '12px 14px',
          width: 260,
          zIndex: 9999,
          pointerEvents: 'none',
          boxShadow: '0 12px 36px rgba(0,0,0,0.6)',
          animation: 'tooltipIn 0.12s ease',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e2e8', marginBottom: 4 }}>
            {clip.name}
          </div>
          {clip.description && (
            <div style={{ fontSize: 11, color: '#9898a8', lineHeight: 1.5, marginBottom: 10 }}>
              {clip.description}
            </div>
          )}
          {clip.files.length > 0 ? (
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#55555f', marginBottom: 6 }}>
                Files in this clip
              </div>
              {clip.files.map(f => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                    background: LANG_COLORS[f.language] || '#7b5ea7',
                  }} />
                  <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#b0b0c0' }}>
                    {f.path || `untitled.${f.language}`}
                  </span>
                  <span style={{ fontSize: 9, color: '#55555f', marginLeft: 'auto' }}>{f.language}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 11, color: '#55555f' }}>No files added yet</div>
          )}
          <div style={{ fontSize: 10, color: '#9d7cca', fontWeight: 600, marginTop: 8 }}>
            Click to view &amp; edit →
          </div>
          <div style={{
            position: 'absolute', top: '100%', left: '50%',
            transform: 'translateX(-50%)',
            width: 0, height: 0,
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
