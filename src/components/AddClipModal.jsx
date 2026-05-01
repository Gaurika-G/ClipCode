import { useState } from 'react'

const COLORS = [
  '#7b5ea7', '#4f86c6', '#3faa6e', '#d97c3a',
  '#c44f6b', '#4fb5c6', '#8ab84f', '#c6a53e',
]

const LANGUAGES = ['jsx', 'tsx', 'js', 'ts', 'html', 'css', 'py', 'json', 'md']

export default function AddClipModal({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [language, setLanguage] = useState('jsx')
  const [color, setColor] = useState(COLORS[0])
  const [code, setCode] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [codeVisible, setCodeVisible] = useState(false)

  const handleGenerate = async () => {
    if (!description.trim()) return
    setGenerating(true)
    setGenError(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Component',
          description: description.trim(),
          language,
        }),
      })
      const data = await res.json()
      if (data.error) {
        setGenError(data.error)
      } else {
        setCode(data.code)
        setCodeVisible(true)
      }
    } catch {
      setGenError('Could not reach the server. Make sure npm run dev is running.')
    } finally {
      setGenerating(false)
    }
  }

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd({ name: name.trim(), description: description.trim(), code, language, color })
  }

  return (
    <div
      className="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
      onKeyDown={e => e.key === 'Escape' && onClose()}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">Add Clip</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>
              A clip = one functional section of your website
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">

          {/* Name + Language */}
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Section name *</label>
              <input
                className="form-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Login Form, Pricing Table, Checkout Flow"
                autoFocus
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Language</label>
              <select
                className="form-input form-select"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Description = the AI prompt */}
          <div className="form-group">
            <label className="form-label">What should this section do?</label>
            <textarea
              className="form-input"
              style={{
                minHeight: 80,
                resize: 'vertical',
                fontFamily: 'inherit',
                fontSize: 13,
                lineHeight: 1.55,
              }}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={'Describe the functionality in plain words — this becomes the AI prompt.\n\nExamples:\n"A login form with email + password and a Google sign-in button"\n"A pricing table with 3 tiers: Free, Pro, Enterprise"'}
            />
          </div>

          {/* Generate button */}
          <button
            className="apply-btn"
            onClick={handleGenerate}
            disabled={generating || !description.trim()}
          >
            {generating
              ? <><span className="spinner">⟳</span> Generating…</>
              : <>✦ Generate code with AI</>}
          </button>

          {genError && <div className="ai-error">{genError}</div>}

          {/* Code area — shows after generation, or manual toggle */}
          {codeVisible ? (
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">
                  {code ? 'Code (AI generated — review & edit)' : 'Code (paste manually)'}
                </label>
                <button
                  style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 11, cursor: 'pointer', padding: 0 }}
                  onClick={() => setCodeVisible(false)}
                >
                  hide
                </button>
              </div>
              <textarea
                className="form-input form-textarea"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="Paste your code here, or let AI generate it above…"
                spellCheck={false}
              />
            </div>
          ) : (
            <button
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text3)',
                fontSize: 12,
                cursor: 'pointer',
                textAlign: 'left',
                padding: 0,
                textDecoration: 'underline',
                textDecorationStyle: 'dotted',
              }}
              onClick={() => setCodeVisible(true)}
            >
              + Paste existing code manually instead
            </button>
          )}

          {/* Color */}
          <div className="form-group">
            <label className="form-label">Thumbnail color</label>
            <div className="color-row">
              {COLORS.map(c => (
                <div
                  key={c}
                  className={`color-swatch ${color === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!name.trim()}
          >
            Add Clip
          </button>
        </div>
      </div>
    </div>
  )
}
