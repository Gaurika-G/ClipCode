import { useState } from 'react'

export default function AIPanel({ clip, file, pendingCode, onSuggestion, onAccept, onReject, onCreateFiles }) {
  const [instruction, setInstruction] = useState('')
  const [createPrompt, setCreatePrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Modify existing file
  const handleModify = async () => {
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
      if (data.error) { setError(data.error) }
      else { onSuggestion(file.id, data.code) }
    } catch {
      setError('Could not reach the API server. Make sure npm run dev is running.')
    } finally {
      setLoading(false)
    }
  }

  // Create new files for a clip that has none selected
  const handleCreate = async () => {
    if (!clip || !createPrompt.trim() || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/generate-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: clip.name,
          description: createPrompt.trim(),
          language: 'jsx',
        }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error) }
      else {
        onCreateFiles(data.files)
        setCreatePrompt('')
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
        <span>{file ? 'Modify' : 'Create'}</span>
        {clip && <span className="chip">{clip.name}</span>}
      </div>

      <div className="ai-panel-body">

        {/* No clip selected */}
        {!clip && (
          <div className="ai-no-clip">
            <div className="ai-no-clip-icon">✦</div>
            <div style={{ fontWeight: 600, color: 'var(--text2)', fontSize: 14 }}>
              Select a clip first
            </div>
            <div>Click a clip in the timeline below to target it with AI.</div>
          </div>
        )}

        {/* Clip selected, no file — create mode */}
        {clip && !file && (
          <>
            <div style={{
              background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '8px 10px', fontSize: 12, lineHeight: 1.5,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text3)', marginBottom: 3 }}>
                Clip
              </div>
              <div style={{ color: 'var(--text)', fontWeight: 600 }}>{clip.name}</div>
              {clip.description && (
                <div style={{ marginTop: 3, fontSize: 11, color: 'var(--text3)' }}>{clip.description}</div>
              )}
            </div>

            <div>
              <div className="field-label">What should this clip do?</div>
              <div className="ai-instruction">
                <textarea
                  value={createPrompt}
                  onChange={e => setCreatePrompt(e.target.value)}
                  onKeyDown={e => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault()
                      handleCreate()
                    }
                  }}
                  placeholder={`Describe the feature in detail. AI will create all the files.\n\nExamples:\n• Login form with email/password, JWT submission, loading state, and error messages\n• REST API route for user registration with Zod validation and bcrypt hashing\n• Custom hook for paginated data fetching with loading/error states`}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              className="apply-btn"
              onClick={handleCreate}
              disabled={loading || !createPrompt.trim()}
            >
              {loading
                ? <><span className="spinner">⟳</span> Generating files…</>
                : <>✦ Generate files for this clip</>}
            </button>

            {!loading && <div className="hint-text">⌘ + Enter to send</div>}
            {error && <div className="ai-error">{error}</div>}

            <div style={{ fontSize: 11, color: 'var(--text3)', borderTop: '1px solid var(--border)', paddingTop: 10, lineHeight: 1.6 }}>
              Or add a file manually via the sidebar on the left, then come back here to modify it.
            </div>
          </>
        )}

        {/* File selected — modify mode */}
        {clip && file && (
          <>
            <div style={{
              background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '8px 10px', fontSize: 12, color: 'var(--text2)', lineHeight: 1.5,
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
                      handleModify()
                    }
                  }}
                  placeholder={`Describe the exact change for this file.\n\nExamples:\n• Add input validation with error messages\n• Refactor to use async/await instead of .then()\n• Add error boundary around the main component\n• Extract the form logic into a custom hook`}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              className="apply-btn"
              onClick={handleModify}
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
