import { useState } from 'react'

const COLORS = [
  '#7b5ea7', '#4f86c6', '#3faa6e', '#d97c3a',
  '#c44f6b', '#4fb5c6', '#8ab84f', '#c6a53e',
]

const LANGUAGES = ['jsx', 'tsx', 'js', 'ts', 'html', 'css', 'py', 'json', 'md']

export default function AddClipModal({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('jsx')
  const [color, setColor] = useState(COLORS[0])

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd({ name: name.trim(), description: description.trim(), code, language, color })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
  }

  return (
    <div
      className="modal-overlay"
      onKeyDown={handleKeyDown}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">New Clip</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Name *</label>
              <input
                className="form-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Navbar, Input Bar, Hero Section"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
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

          <div className="form-group">
            <label className="form-label">Purpose / Description</label>
            <input
              className="form-input"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What does this clip do? (shown in tooltip)"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Thumbnail Color</label>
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

          <div className="form-group">
            <label className="form-label">Code</label>
            <textarea
              className="form-input form-textarea"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Paste your code here…"
              spellCheck={false}
            />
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
