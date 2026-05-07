import { useState } from 'react'

const COLORS = ['#7b5ea7', '#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#4fb5c6', '#c6a53e']
const LANGUAGES = ['jsx', 'tsx', 'js', 'ts', 'py', 'css', 'html', 'json', 'go', 'rs', 'md']
const uid = () => `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`

function FileRow({ file, onChange, onRemove, index }) {
  return (
    <div className="modal-file-row">
      <div className="modal-file-row-header">
        <span className="modal-file-index">File {index + 1}</span>
        <button className="modal-file-remove" onClick={onRemove}>Remove</button>
      </div>
      <input
        className="form-input"
        style={{ fontSize: 12, fontFamily: 'monospace' }}
        value={file.path}
        onChange={e => onChange('path', e.target.value)}
        placeholder="src/components/MyComponent.jsx"
      />
      <select
        className="form-input form-select"
        style={{ fontSize: 12 }}
        value={file.language}
        onChange={e => onChange('language', e.target.value)}
      >
        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
      </select>
      <textarea
        className="form-input"
        style={{ fontSize: 11, fontFamily: 'monospace', minHeight: 100, resize: 'vertical', lineHeight: 1.5 }}
        value={file.code}
        onChange={e => onChange('code', e.target.value)}
        placeholder="Paste the file's code here, or leave blank and add later…"
        spellCheck={false}
      />
    </div>
  )
}

export default function AddClipModal({ tracks, sections, defaultTrackId, onClose, onAdd, onAddSection }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [trackId, setTrackId] = useState(defaultTrackId || tracks[0]?.id || '')
  const [sectionId, setSectionId] = useState('')
  const [newSectionName, setNewSectionName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [files, setFiles] = useState([{ id: uid(), path: '', language: 'jsx', code: '' }])
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [creatingSection, setCreatingSection] = useState(false)

  const updateFile = (id, field, value) =>
    setFiles(fs => fs.map(f => f.id === id ? { ...f, [field]: value } : f))

  const addFile = () =>
    setFiles(fs => [...fs, { id: uid(), path: '', language: 'jsx', code: '' }])

  const removeFile = (id) =>
    setFiles(fs => fs.filter(f => f.id !== id))

  const handleCreateSection = () => {
    if (!newSectionName.trim()) return
    const id = onAddSection(newSectionName.trim(), COLORS[sections.length % COLORS.length])
    setSectionId(id)
    setNewSectionName('')
    setCreatingSection(false)
  }

  const handleGenerate = async () => {
    if (!description.trim()) return
    setGenerating(true)
    setGenError(null)
    try {
      const res = await fetch('/api/generate-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Component',
          description: description.trim(),
          language: files[0]?.language || 'jsx',
        }),
      })
      const data = await res.json()
      if (data.error) {
        setGenError(data.error)
      } else {
        setFiles(data.files.map(f => ({ id: uid(), path: f.path || '', language: f.language || 'jsx', code: f.code || '' })))
      }
    } catch {
      setGenError('Could not reach the server. Make sure npm run dev is running.')
    } finally {
      setGenerating(false)
    }
  }

  const handleAdd = () => {
    if (!name.trim() || !trackId) return
    onAdd({
      name: name.trim(),
      description: description.trim(),
      trackId,
      sectionId: sectionId || null,
      color,
      files: files.filter(f => f.path || f.code).map(({ id, ...rest }) => rest),
    })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 620 }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">New Clip</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
              A clip = one feature or change, with all the files it touches
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {/* Name + Track */}
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Clip name *</label>
              <input
                className="form-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. User Authentication, Payment Form…"
                autoFocus
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Track *</label>
              <select
                className="form-input form-select"
                value={trackId}
                onChange={e => setTrackId(e.target.value)}
              >
                {tracks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">What does this clip do?</label>
            <textarea
              className="form-input"
              style={{ minHeight: 60, resize: 'vertical', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.5 }}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={`Plain-English description — also used as the AI prompt when generating code.\n\ne.g. "Login form with email/password validation and JWT token handling"`}
            />
          </div>

          {/* Section */}
          <div className="form-group">
            <label className="form-label">Section (optional)</label>
            {creatingSection ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="form-input"
                  style={{ flex: 1 }}
                  value={newSectionName}
                  onChange={e => setNewSectionName(e.target.value)}
                  placeholder="Section name (e.g. Authentication, Payments)"
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && handleCreateSection()}
                />
                <button className="btn btn-primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={handleCreateSection}>Create</button>
                <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => setCreatingSection(false)}>✕</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  className="form-input form-select"
                  style={{ flex: 1 }}
                  value={sectionId}
                  onChange={e => setSectionId(e.target.value)}
                >
                  <option value="">— No section —</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 10px', whiteSpace: 'nowrap' }} onClick={() => setCreatingSection(true)}>
                  + New section
                </button>
              </div>
            )}
          </div>

          {/* Color */}
          <div className="form-group">
            <label className="form-label">Color</label>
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

          {/* AI generate */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button
              className="apply-btn"
              onClick={handleGenerate}
              disabled={generating || !description.trim()}
              style={{ fontSize: 12 }}
            >
              {generating
                ? <><span className="spinner">⟳</span> Generating…</>
                : <>✦ Generate all files with AI</>}
            </button>
            {genError && <div className="ai-error">{genError}</div>}
          </div>

          {/* Files */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label className="form-label" style={{ margin: 0 }}>Files</label>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>All files this feature touches</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {files.map((f, i) => (
                <FileRow
                  key={f.id}
                  file={f}
                  index={i}
                  onChange={(field, val) => updateFile(f.id, field, val)}
                  onRemove={() => removeFile(f.id)}
                />
              ))}
            </div>
            <button
              className="btn btn-ghost"
              style={{ marginTop: 8, fontSize: 12, width: '100%' }}
              onClick={addFile}
            >
              + Add another file
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!name.trim() || !trackId}
          >
            Add Clip
          </button>
        </div>
      </div>
    </div>
  )
}
