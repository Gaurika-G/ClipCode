import { useState } from 'react'

const LANG_COLORS = {
  jsx: '#61dafb', tsx: '#3178c6', js: '#f7df1e', ts: '#3178c6',
  py: '#3572a5', css: '#563d7c', html: '#e34c26', json: '#292929',
  md: '#083fa1', go: '#00add8', rs: '#dea584', default: '#7b5ea7',
}

const LANGUAGES = ['jsx', 'tsx', 'js', 'ts', 'py', 'css', 'html', 'json', 'go', 'rs', 'md']

function langColor(lang) {
  return LANG_COLORS[lang] || LANG_COLORS.default
}

export default function FileList({ clip, selectedFileId, onSelectFile, onAddFile, onRemoveFile }) {
  const [adding, setAdding] = useState(false)
  const [newPath, setNewPath] = useState('')
  const [newLang, setNewLang] = useState('jsx')
  const [newCode, setNewCode] = useState('')

  const handleAdd = () => {
    if (!newPath.trim()) return
    onAddFile({ path: newPath.trim(), language: newLang, code: newCode })
    setNewPath('')
    setNewLang('jsx')
    setNewCode('')
    setAdding(false)
  }

  return (
    <div className="file-list">
      <div className="file-list-header">
        <div className="file-list-clip-name">{clip.name}</div>
        {clip.description && (
          <div className="file-list-clip-desc">{clip.description}</div>
        )}
      </div>

      <div className="file-list-label">Files in this clip</div>

      <div className="file-list-files">
        {clip.files.length === 0 && (
          <div className="file-list-empty">No files added yet</div>
        )}
        {clip.files.map(f => (
          <div
            key={f.id}
            className={`file-list-item ${f.id === selectedFileId ? 'selected' : ''}`}
            onClick={() => onSelectFile(f.id)}
          >
            <div
              className="file-lang-dot"
              style={{ background: langColor(f.language) }}
              title={f.language}
            />
            <div className="file-list-item-info">
              <div className="file-list-path">{f.path || `untitled.${f.language}`}</div>
              <div className="file-list-lang">{f.language}</div>
            </div>
            <button
              className="file-remove-btn"
              onClick={e => { e.stopPropagation(); onRemoveFile(f.id) }}
              title="Remove file from clip"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {adding ? (
        <div className="file-add-form">
          <input
            className="form-input"
            style={{ fontSize: 12 }}
            value={newPath}
            onChange={e => setNewPath(e.target.value)}
            placeholder="src/components/MyFile.jsx"
            autoFocus
          />
          <select
            className="form-input form-select"
            style={{ fontSize: 12 }}
            value={newLang}
            onChange={e => setNewLang(e.target.value)}
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <textarea
            className="form-input"
            style={{ fontSize: 11, fontFamily: 'monospace', minHeight: 80, resize: 'vertical' }}
            value={newCode}
            onChange={e => setNewCode(e.target.value)}
            placeholder="Paste file code here (optional)…"
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-primary" style={{ flex: 1, fontSize: 12, padding: '6px' }} onClick={handleAdd}>
              Add File
            </button>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button className="file-add-btn" onClick={() => setAdding(true)}>
          + Add file to clip
        </button>
      )}
    </div>
  )
}
