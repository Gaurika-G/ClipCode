import { useState, useEffect } from 'react'
import Header from './components/Header'
import CodePanel from './components/CodePanel'
import AIPanel from './components/AIPanel'
import ClipTimeline from './components/ClipTimeline'
import { sampleClips } from './data/sampleClips'

export default function App() {
  const [clips, setClips] = useState(() => {
    try {
      const saved = localStorage.getItem('code-cut-clips')
      return saved ? JSON.parse(saved) : sampleClips
    } catch {
      return sampleClips
    }
  })
  const [selectedClipId, setSelectedClipId] = useState(() => {
    try {
      const saved = localStorage.getItem('code-cut-clips')
      const parsed = saved ? JSON.parse(saved) : sampleClips
      return parsed[0]?.id || null
    } catch {
      return sampleClips[0]?.id || null
    }
  })
  const [aiPanelOpen, setAiPanelOpen] = useState(true)
  const [pendingCode, setPendingCode] = useState(null)

  const selectedClip = clips.find(c => c.id === selectedClipId) || null

  useEffect(() => {
    localStorage.setItem('code-cut-clips', JSON.stringify(clips))
  }, [clips])

  const handleAddClip = (afterIndex, clipData) => {
    const newClip = { id: `clip-${Date.now()}`, ...clipData }
    const next = [...clips]
    next.splice(afterIndex + 1, 0, newClip)
    setClips(next)
    setSelectedClipId(newClip.id)
    setPendingCode(null)
  }

  const handleUpdateCode = (clipId, newCode) => {
    setClips(prev => prev.map(c => c.id === clipId ? { ...c, code: newCode } : c))
  }

  const handleAccept = (code) => {
    if (selectedClipId) handleUpdateCode(selectedClipId, code)
    setPendingCode(null)
  }

  const handleDeleteClip = (clipId) => {
    const next = clips.filter(c => c.id !== clipId)
    setClips(next)
    if (selectedClipId === clipId) {
      setSelectedClipId(next[0]?.id || null)
      setPendingCode(null)
    }
  }

  const handleSelectClip = (clipId) => {
    setSelectedClipId(clipId)
    setPendingCode(null)
  }

  return (
    <div className="app">
      <Header
        selectedClip={selectedClip}
        aiPanelOpen={aiPanelOpen}
        onToggleAI={() => setAiPanelOpen(v => !v)}
      />
      <div className="workspace">
        <CodePanel
          clip={selectedClip}
          pendingCode={pendingCode}
          onCodeChange={(code) => selectedClipId && handleUpdateCode(selectedClipId, code)}
        />
        {aiPanelOpen && (
          <AIPanel
            clip={selectedClip}
            pendingCode={pendingCode}
            onSuggestion={setPendingCode}
            onAccept={handleAccept}
            onReject={() => setPendingCode(null)}
          />
        )}
      </div>
      <ClipTimeline
        clips={clips}
        selectedClipId={selectedClipId}
        onSelectClip={handleSelectClip}
        onAddClip={handleAddClip}
        onDeleteClip={handleDeleteClip}
      />
    </div>
  )
}
