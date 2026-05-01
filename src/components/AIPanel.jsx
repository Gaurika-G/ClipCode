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

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <span>AI</span>
        {clip && <span className="chip">{clip.name}</span>}
      </div>

      <div className="ai-panel-body">
        {!clip ? (
          <div className="ai-no-clip">
            <div className="ai-no-clip-icon">✦</div>
            <div>Select a clip from the timeline to start editing with AI</div>
          </div>
        ) : (
          <>
            <div>
              <div className="field-label">Instruction</div>
              <div className="ai-instruction">
                <textarea
                  value={instruction}
                  onChange={e => setInstruction(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`What should change in "${clip.name}"?\n\nExamples:\n• Make it responsive\n• Add dark mode\n• Change colors to blue\n• Add a close button`}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              className="apply-btn"
              onClick={handleSubmit}
              disabled={loading || !instruction.trim()}
            >
              {loading ? (
                <><span className="spinner">⟳</span> Processing…</>
              ) : (
                <>✦ Apply with AI</>
              )}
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
                  <span className="ai-suggestion-title">✓ Suggestion ready</span>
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
