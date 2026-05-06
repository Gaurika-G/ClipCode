import { useState } from 'react'

export default function AIPanel({ clip, file, pendingCode, onSuggestion, onAccept, onReject }) {
  const [instruction, setInstruction] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!clip || !file || !instruction.trim() || loading) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clipName: clip.name,
          clipDescription: clip.description,
          clipCode: file.code || '',
          clipLanguage: file.language,
          instruction: instruction.trim(),
        }),
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        onSuggestion(file.id, data.code)
      }
    } catch {
      setError('Could not reach the API server. Make sure npm run dev is running.')
    } finally {
      setLoading(false)
    }
  }

  const isPreviewing = pendingCode && pendingCode.fileId === file?.id

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <span>Modify</span>
        {clip && <span className="chip">{clip.name}</span>}
      </div>

      <div className="ai-panel-body">
        {!clip ? (
          <div className="ai-no-clip">
            <div className="ai-no-clip-icon">✦</div>
            <div style={{ fontWeight: 600, color: 'var(--text2)', fontSize: 14 }}>
              Select a clip to target it
            </div>
            <div>
              Pick a clip from the timeline, then select which file you want to modify.
              AI will only touch that one file.
            </div>
          </div>
        ) : !file ? (
          <div className="ai-no-clip">
            <div className="ai-no-clip-icon" style={{ fontSize: 28 }}>📄</div>
            <div>Select a file from the left panel to target it with AI</div>
          </div>
        ) : (
          <>
            <div style={{
              background: 'var(--bg3)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '8px 10px',
              fontSize: 12,
              color: 'var(--text2)',
              lineHeight: 1.5,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text3)', marginBottom: 3 }}>
                Targeting file
              </div>
              <div style={{ fontFamily: 'monospace', color: 'var(--text)' }}>
                {file.path || `untitled.${file.language}`}
              </div>
              {clip.description && (
                <div style={{ marginTop: 4, fontSize: 11, color: 'var(--text3)' }}>
                  Clip: {clip.description}
                </div>
              )}
            </div>

            <div>
              <div className="field-label">What do you want to change?</div>
              <div className="ai-instruction">
                <textarea
                  value={instruction}
                  onChange={e => setInstruction(e.target.value)}
                  onKeyDown={e => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault()
                      handleSubmit()
                    }
                  }}
                  placeholder={`Describe the exact change for this file.\n\nExamples:\n• Add input validation\n• Refactor to use async/await\n• Add error boundary\n• Extract this into a custom hook`}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              className="apply-btn"
              onClick={handleSubmit}
              disabled={loading || !instruction.trim()}
            >
              {loading
                ? <><span className="spinner">⟳</span> Processing…</>
                : <>✦ Apply change to this file</>}
            </button>

            {!loading && <div className="hint-text">⌘ + Enter to send</div>}

            {error && <div className="ai-error">{error}</div>}

            {isPreviewing && (
              <div className="ai-suggestion">
                <div className="ai-suggestion-header">
                  <span className="ai-suggestion-title">✓ Change ready</span>
                  <div className="suggestion-actions">
                    <button className="accept-btn" onClick={onAccept}>Accept</button>
                    <button className="reject-btn" onClick={onReject}>Reject</button>
                  </div>
                </div>
                <pre className="ai-suggestion-code">{pendingCode.code}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
