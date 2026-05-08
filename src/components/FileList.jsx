import { useState } from 'react'

const LANG_COLORS = {
  jsx: '#61dafb', tsx: '#3178c6', js: '#f7df1e', ts: '#3178c6',
  py: '#3572a5', css: '#563d7c', html: '#e34c26', json: '#888',
  md: '#083fa1', go: '#00add8', rs: '#dea584', default: '#7b5ea7',
}

const LANGUAGES = ['jsx', 'tsx', 'js', 'ts', 'py', 'css', 'html', 'json', 'go', 'rs', 'md']

function downloadFile(file) {
  if (!file.code) return
  const filename = file.path ? file.path.split('/').pop() : `file.${file.language}`
  const blob = new Blob([file.code], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

async function exportAll(clips) {
  const files = clips.flatMap(c => c.files.filter(f => f.code))
  for (let i = 0; i < files.length; i++) {
    if (i > 0) await new Promise(r => setTimeout(r, 150))
    downloadFile(files[i])
  }
}

function ClipSection({ clip, selectedClipId, selectedFileId, onSelectClip, onSelectFile, onAddFile, onRemoveFile }) {
  const [adding, setAdding] = useState(false)
  const [newPath, setNewPath] = useState('')
  const [newLang, setNewLang] = useState('jsx')
  const [newCode, setNewCode] = useState('')

  const isActive = clip.id === selectedClipId

  const handleAdd = () => {
    if (!newPath.trim()) return
    onAddFile(clip.id, { path: newPath.trim(), language: newLang, code: newCode })
    setNewPath('')
    setNewLang('jsx')
    setNewCode('')
    setAdding(false)
  }

  return (
    <div className={`file-clip-section ${isActive ? 'active' : ''}`}>
      <div className="file-clip-header" onClick={() => onSelectClip(clip.id)}>
        <div className="file-clip-dot" style={{ background: clip.color }} />
        <div className="file-clip-name">{clip.name}</div>
        <div className="file-clip-count">{clip.files.length}</div>
      </div>

      {clip.files.length === 0 && !adding && (
        <div className="file-clip-empty">No files yet</div>
      )}

      {clip.files.map(f => {
        const filename = f.path ? f.path.split('/').pop() : `untitled.${f.language}`
        const dir = f.path && f.path.includes('/') ? f.path.substring(0, f.path.lastIndexOf('/')) : ''

        return (
          <div
            key={f.id}
            className={`file-list-item ${f.id === selectedFileId && isActive ? 'selected' : ''}`}
            onClick={() => { onSelectClip(clip.id); onSelectFile(f.id) }}
          >
            <div
              className="file-lang-dot"
              style={{ background: LANG_COLORS[f.language] || LANG_COLORS.default }}
              title={f.language}
            />
            <div className="file-list-item-info">
              <div className="file-list-path">{filename}</div>
              {dir && <div className="file-list-dir">{dir}</div>}
            </div>
            <div className="file-row-actions">
              <button
                className="file-action-btn"
                onClick={e => { e.stopPropagation(); downloadFile(f) }}
                title={f.code ? 'Download file' : 'No code yet'}
                disabled={!f.code}
              >↓</button>
              <button
                className="file-action-btn danger"
                onClick={e => { e.stopPropagation(); onRemoveFile(clip.id, f.id) }}
                title="Remove file"
              >×</button>
            </div>
          </div>
        )
      })}

      {adding ? (
        <div className="file-add-form">
          <input
            className="form-input"
            style={{ fontSize: 11 }}
            value={newPath}
            onChange={e => setNewPath(e.target.value)}
            placeholder="src/components/MyFile.jsx"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <select
            className="form-input form-select"
            style={{ fontSize: 11 }}
            value={newLang}
            onChange={e => setNewLang(e.target.value)}
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <textarea
            className="form-input"
            style={{ fontSize: 11, fontFamily: 'monospace', minHeight: 70, resize: 'vertical' }}
            value={newCode}
            onChange={e => setNewCode(e.target.value)}
            placeholder="Paste existing code here (optional)…"
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-primary" style={{ flex: 1, fontSize: 11, padding: '5px' }} onClick={handleAdd}>
              Save file
            </button>
            <button className="btn btn-ghost" style={{ fontSize: 11, padding: '5px 8px' }} onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          className="file-add-btn"
          onClick={() => { onSelectClip(clip.id); setAdding(true) }}
        >
          + Add / import file
        </button>
      )}
    </div>
  )
}

export default function FileList({ clips, selectedClipId, selectedFileId, onSelectClip, onSelectFile, onAddFile, onRemoveFile }) {
  const totalWithCode = clips.flatMap(c => c.files.filter(f => f.code)).length

  return (
    <div className="file-list">
      <div className="file-list-header">
        <span className="file-list-title">Files</span>
        <button
          className="btn btn-ghost"
          style={{ fontSize: 10, padding: '3px 7px' }}
          onClick={() => exportAll(clips)}
          disabled={totalWithCode === 0}
          title="Download all files that have code"
        >
          ↓ Export all
        </button>
      </div>

      <div className="file-list-body">
        {clips.length === 0 ? (
          <div className="file-list-empty">Add clips in the timeline to see files here</div>
        ) : (
          clips.map(clip => (
            <ClipSection
              key={clip.id}
              clip={clip}
              selectedClipId={selectedClipId}
              selectedFileId={selectedFileId}
              onSelectClip={onSelectClip}
              onSelectFile={onSelectFile}
              onAddFile={onAddFile}
              onRemoveFile={onRemoveFile}
            />
          ))
        )}
      </div>
    </div>
  )
}
