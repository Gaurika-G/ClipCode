import Editor from '@monaco-editor/react'

const LANG_MAP = {
  jsx: 'javascript',
  tsx: 'typescript',
  js: 'javascript',
  ts: 'typescript',
  html: 'html',
  css: 'css',
  py: 'python',
  json: 'json',
  md: 'markdown',
}

export default function CodePanel({ clip, pendingCode, onCodeChange }) {
  const language = clip ? (LANG_MAP[clip.language] || clip.language) : 'javascript'
  const displayCode = pendingCode !== null ? pendingCode : (clip?.code ?? '')

  return (
    <div className="code-panel">
      <div className="code-panel-tabs">
        <div className="code-panel-tab active">
          {clip && (
            <span
              className="lang-dot"
              style={{ background: clip.color }}
            />
          )}
          {clip ? `${clip.name}.${clip.language}` : 'untitled'}
          {pendingCode !== null && (
            <span className="pending-badge">AI Preview</span>
          )}
        </div>
      </div>

      <div className="code-editor-wrap">
        {!clip ? (
          <div className="code-empty-state">
            <div className="code-empty-icon">✂</div>
            <div className="code-empty-title">No clip selected</div>
            <div className="code-empty-sub" style={{ maxWidth: 340, textAlign: 'center', lineHeight: 1.6 }}>
              Each clip is a <strong style={{ color: 'var(--text2)' }}>functional section</strong> of your website — like a login form, pricing table, or navbar.
              Select one below to view its code and target it with AI.
            </div>
          </div>
        ) : (
          <Editor
            height="100%"
            language={language}
            value={displayCode}
            theme="vs-dark"
            onChange={(val) => {
              if (pendingCode === null && val !== undefined) {
                onCodeChange(val)
              }
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
              fontLigatures: true,
              lineHeight: 22,
              scrollBeyondLastLine: false,
              renderLineHighlight: 'gutter',
              smoothScrolling: true,
              cursorSmoothCaretAnimation: 'on',
              wordWrap: 'off',
              padding: { top: 14 },
              readOnly: pendingCode !== null,
              domReadOnly: pendingCode !== null,
            }}
          />
        )}
      </div>
    </div>
  )
}
