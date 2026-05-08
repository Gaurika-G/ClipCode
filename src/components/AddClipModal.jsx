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
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          className="form-input"
          style={{ flex: 1, fontSize: 12, fontFamily: 'monospace' }}
          value={file.path}
          onChange={e => onChange('path', e.target.value)}
          placeholder="src/components/MyComponent.jsx"
        />
        <select
          className="form-input form-select"
          style={{ fontSize: 12, width: 90, flexShrink: 0 }}
          value={file.language}
          onChange={e => onChange('language', e.target.value)}
        >
          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <textarea
        className="form-input"
        style={{ fontSize: 11, fontFamily: 'monospace', minHeight: 100, resize: 'vertical', lineHeight: 1.5 }}
        value={file.code}
        onChange={e => onChange('code', e.target.value)}
        placeholder="Paste or write code here — or leave blank to add later"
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
  const [creatingSection, setCreatingSection] = useState(false)

  // Code section
  const [codeMode, setCodeMode] = useState(null) // null | 'manual' | 'ai'
  const [files, setFiles] = useState([{ id: uid(), path: '', language: 'jsx', code: '' }])
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)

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
      files: codeMode === null
        ? []
        : files.filter(f => f.path || f.code).map(({ id, ...rest }) => rest),
    })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 640 }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">New Clip</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
              A clip = one feature, with all the files it touches
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {/* ── Clip info ── */}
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

          <div className="form-group">
            <label className="form-label">What does this clip do?</label>
            <textarea
              className="form-input"
              style={{ minHeight: 60, resize: 'vertical', fontFamily: 'inherit', fontSize: 13, lineHeight: 1.5 }}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={'e.g. "Login form with email/password validation and JWT token handling"'}
            />
          </div>

          <div className="form-row" style={{ gap: 16 }}>
            {/* Section */}
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Section <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
              {creatingSection ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="form-input"
                    style={{ flex: 1, fontSize: 12 }}
                    value={newSectionName}
                    onChange={e => setNewSectionName(e.target.value)}
                    placeholder="Section name"
                    autoFocus
                    onKeyDown={e => e.key === 'Enter' && handleCreateSection()}
                  />
                  <button className="btn btn-primary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={handleCreateSection}>OK</button>
                  <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 8px' }} onClick={() => setCreatingSection(false)}>✕</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 6 }}>
                  <select
                    className="form-input form-select"
                    style={{ flex: 1, fontSize: 12 }}
                    value={sectionId}
                    onChange={e => setSectionId(e.target.value)}
                  >
                    <option value="">— None —</option>
                    {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 8px', whiteSpace: 'nowrap' }} onClick={() => setCreatingSection(true)}>
                    + New
                  </button>
                </div>
              )}
            </div>

            {/* Color */}
            <div className="form-group" style={{ flexShrink: 0 }}>
              <label className="form-label">Color</label>
              <div className="color-row" style={{ marginTop: 2 }}>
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

          {/* ── Code section ── */}
          <div className="modal-code-section">
            <div className="modal-section-divider">
              <span>Code</span>
            </div>

            {codeMode === null && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>
                  How do you want to add code to this clip?
                </div>
                <div className="code-mode-picker">
                  <button className="code-mode-btn" onClick={() => setCodeMode('manual')}>
                    <div className="mode-icon">✏</div>
                    <div className="mode-name">Write / paste myself</div>
                    <div className="mode-desc">Add files and write or paste existing code directly</div>
                  </button>
                  <button className="code-mode-btn ai" onClick={() => { setCodeMode('ai'); setGenError(null) }}>
                    <div className="mode-icon">✦</div>
                    <div className="mode-name">Generate with AI</div>
                    <div className="mode-desc">AI writes all the files based on your description above</div>
                  </button>
                </div>
                <button
                  style={{ marginTop: 10, fontSize: 11, color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                  onClick={handleAdd}
                  disabled={!name.trim() || !trackId}
                >
                  Skip — create clip without code for now
                </button>
              </div>
            )}

            {codeMode === 'manual' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>All files this feature touches</span>
                  <button
                    style={{ fontSize: 11, color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => setCodeMode(null)}
                  >
                    ← Change approach
                  </button>
                </div>
                {files.map((f, i) => (
                  <FileRow
                    key={f.id}
                    file={f}
                    index={i}
                    onChange={(field, val) => updateFile(f.id, field, val)}
                    onRemove={() => removeFile(f.id)}
                  />
                ))}
                <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={addFile}>
                  + Add another file
                </button>
              </div>
            )}

            {codeMode === 'ai' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>✦ AI code generation</span>
                  <button
                    style={{ fontSize: 11, color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => setCodeMode(null)}
                  >
                    ← Change approach
                  </button>
                </div>

                {/* Prompt preview */}
                <div className="ai-prompt-preview">
                  <div className="ai-prompt-preview-label">Prompt being sent to Gemini:</div>
                  <pre className="ai-prompt-preview-text">{
`Feature: "${name.trim() || '(name your clip above)'}"

${description.trim() || '(add a description above)'}

Generate all files this feature needs: components,
hooks, utilities, types, styles. Use realistic
file paths (e.g. src/components/Login.jsx).
Write complete, working code — no placeholders.`
                  }</pre>
                </div>

                {!description.trim() && (
                  <div style={{ fontSize: 11, color: 'var(--danger)' }}>
                    Fill in the description above to enable generation
                  </div>
                )}

                <button
                  className="apply-btn"
                  onClick={handleGenerate}
                  disabled={generating || !description.trim()}
                  style={{ fontSize: 12 }}
                >
                  {generating
                    ? <><span className="spinner">⟳</span> Generating…</>
                    : <>✦ Generate all files</>}
                </button>

                {genError && <div className="ai-error">{genError}</div>}

                {files.some(f => f.path || f.code) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                      Generated — review and edit before saving:
                    </div>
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
                )}
              </div>
            )}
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
