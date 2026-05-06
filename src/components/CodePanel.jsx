import Editor from '@monaco-editor/react'

const LANG_MAP = {
  jsx: 'javascript', tsx: 'typescript', js: 'javascript', ts: 'typescript',
  html: 'html', css: 'css', py: 'python', json: 'json', md: 'markdown',
  go: 'go', rs: 'rust',
}

export default function CodePanel({ clip, file, pendingCode, onCodeChange }) {
  const language = file ? (LANG_MAP[file.language] || file.language) : 'javascript'
  const displayCode = (pendingCode && pendingCode.fileId === file?.id)
    ? pendingCode.code
    : (file?.code ?? '')

  const isPreviewing = pendingCode && pendingCode.fileId === file?.id

  return (
    <div className="code-panel">
      <div className="code-panel-tabs">
        {file ? (
          <div className="code-panel-tab active">
            <span className="lang-dot" style={{ background: clip?.color || '#7b5ea7' }} />
            <span style={{ fontFamily: 'monospace', fontSize: 11 }}>
              {file.path || `untitled.${file.language}`}
            </span>
            {isPreviewing && <span className="pending-badge">AI Preview</span>}
          </div>
        ) : (
          <div className="code-panel-tab active">
            <span className="lang-dot" />
            {clip ? 'Select a file from the left panel' : 'No clip selected'}
          </div>
        )}
      </div>

      <div className="code-editor-wrap">
        {!clip ? (
          <div className="code-empty-state">
            <div className="code-empty-icon">✂</div>
            <div className="code-empty-title">No clip selected</div>
            <div className="code-empty-sub" style={{ maxWidth: 380, textAlign: 'center', lineHeight: 1.7 }}>
              Each clip represents a <strong style={{ color: 'var(--text2)' }}>feature or change</strong> — it holds all the files involved in that one thing.
              <br />Select a clip from the timeline below to start.
            </div>
          </div>
        ) : !file ? (
          <div className="code-empty-state">
            <div className="code-empty-icon" style={{ fontSize: 36 }}>📄</div>
            <div className="code-empty-title">No file selected</div>
            <div className="code-empty-sub">Add a file to this clip using the left panel</div>
          </div>
        ) : (
          <Editor
            height="100%"
            language={language}
            value={displayCode}
            theme="vs-dark"
            onChange={(val) => {
              if (!isPreviewing && val !== undefined) onCodeChange(val)
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
              fontLigatures: true,
              lineHeight: 22,
              scrollBeyondLastLine: false,
              renderLineHighlight: 'gutter',
              smoothScrolling: true,
              cursorSmoothCaretAnimation: 'on',
              padding: { top: 14 },
              readOnly: isPreviewing,
              domReadOnly: isPreviewing,
            }}
          />
        )}
      </div>
    </div>
  )
}
