import { useState } from 'react'

export default function AIPanel({ clip, pendingCode, onSuggestion, onAccept, onReject }) {
  const [instruction, setInstruction] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!clip || !instruction.trim() || loading) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clipName: clip.name,
          clipDescription: clip.description,
          clipCode: clip.code,
          clipLanguage: clip.language,
          instruction: instruction.trim(),
        }),
      })

      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        onSuggestion(data.code)
      }
    } catch {
      setError('Could not reach the API server. Make sure you ran npm run dev.')
    } finally {
      setLoading(false)
    }
  }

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
              Each clip is a functional section of your website — pick one from
              the timeline below, then describe exactly what you want to change.
            </div>
          </div>
        ) : (
          <>
            {/* Show what this clip does, for context */}
            {clip.description && (
              <div style={{
                background: 'var(--bg3)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '8px 10px',
                fontSize: 12,
                color: 'var(--text2)',
                lineHeight: 1.5,
              }}>
                <span style={{ color: 'var(--text3)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  This clip does:
                </span>
                <br />
                {clip.description}
              </div>
            )}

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
                  placeholder={`Be specific about what to change in "${clip.name}".\n\nExamples:\n• Make it mobile responsive\n• Change the button color to blue\n• Add a loading spinner\n• Add form validation\n• Make the layout a 2-column grid`}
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
                : <>✦ Apply change to this clip</>}
            </button>

            {!loading && (
              <div className="hint-text">⌘ + Enter to send</div>
            )}

            {error && (
              <div className="ai-error">{error}</div>
            )}

            {pendingCode !== null && !error && (
              <div className="ai-suggestion">
                <div className="ai-suggestion-header">
                  <span className="ai-suggestion-title">✓ Change ready</span>
                  <div className="suggestion-actions">
                    <button className="accept-btn" onClick={() => onAccept(pendingCode)}>Accept</button>
                    <button className="reject-btn" onClick={onReject}>Reject</button>
                  </div>
                </div>
                <pre className="ai-suggestion-code">{pendingCode}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
