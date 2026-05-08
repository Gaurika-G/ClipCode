import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import SetupScreen from './components/SetupScreen'
import WelcomePanel from './components/WelcomePanel'
import FileList from './components/FileList'
import CodePanel from './components/CodePanel'
import AIPanel from './components/AIPanel'
import MultiTrackTimeline from './components/MultiTrackTimeline'

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export default function App() {
  const [project, setProject] = useState(() => {
    try {
      const s = localStorage.getItem('code-cut-v2')
      return s ? JSON.parse(s) : null
    } catch { return null }
  })
  const [selectedClipId, setSelectedClipId] = useState(null)
  const [selectedFileId, setSelectedFileId] = useState(null)
  const [pendingCode, setPendingCode] = useState(null) // { fileId, code }
  const [aiPanelOpen, setAiPanelOpen] = useState(true)

  useEffect(() => {
    if (project) localStorage.setItem('code-cut-v2', JSON.stringify(project))
  }, [project])

  const selectedClip = project?.clips.find(c => c.id === selectedClipId) || null
  const selectedFile =
    selectedClip?.files.find(f => f.id === selectedFileId) ||
    selectedClip?.files[0] ||
    null

  // ── Project ──────────────────────────────────────────────────────
  const createProject = useCallback((name, trackDefs, clipDefs = []) => {
    const tracks = trackDefs.map((t, i) => ({ id: uid(), name: t.name, color: t.color, order: i }))
    const trackByName = Object.fromEntries(tracks.map(t => [t.name.toLowerCase(), t]))
    const clips = clipDefs.map((c, i) => {
      const track = trackByName[c.trackName?.toLowerCase()] || tracks[0]
      return {
        id: uid(),
        name: c.name,
        description: c.description || '',
        trackId: track?.id || tracks[0]?.id || '',
        sectionId: null,
        color: c.color || '#7b5ea7',
        order: i,
        files: (c.files || []).map(f => ({ id: uid(), path: f.path || '', language: f.language || 'jsx', code: f.code || '' })),
      }
    })
    setProject({ name, tracks, sections: [], clips })
  }, [])

  const addTrack = useCallback((name, color) => {
    setProject(p => ({
      ...p,
      tracks: [...p.tracks, { id: uid(), name, color, order: p.tracks.length }],
    }))
  }, [])

  const deleteTrack = useCallback((trackId) => {
    setProject(p => ({
      ...p,
      tracks: p.tracks.filter(t => t.id !== trackId),
      clips: p.clips.filter(c => c.trackId !== trackId),
    }))
  }, [])

  // ── Sections ─────────────────────────────────────────────────────
  const addSection = useCallback((name, color) => {
    const id = uid()
    setProject(p => ({
      ...p,
      sections: [...p.sections, { id, name, color: color || '#7b5ea7', order: p.sections.length }],
    }))
    return id
  }, [])

  // ── Clips ────────────────────────────────────────────────────────
  const addClip = useCallback((clipData) => {
    const id = uid()
    const clip = {
      id,
      name: clipData.name,
      description: clipData.description || '',
      trackId: clipData.trackId,
      sectionId: clipData.sectionId || null,
      color: clipData.color || '#7b5ea7',
      order: clipData.order ?? 9999,
      files: (clipData.files || []).map(f => ({ id: uid(), ...f })),
    }
    setProject(p => ({ ...p, clips: [...p.clips, clip] }))
    setSelectedClipId(id)
    setSelectedFileId(null)
    setPendingCode(null)
  }, [])

  const deleteClip = useCallback((clipId) => {
    setProject(p => ({ ...p, clips: p.clips.filter(c => c.id !== clipId) }))
    if (selectedClipId === clipId) {
      setSelectedClipId(null)
      setSelectedFileId(null)
      setPendingCode(null)
    }
  }, [selectedClipId])

  const bulkAddClips = useCallback((clipDefs) => {
    const newIds = clipDefs.map(() => uid())
    setProject(p => {
      const trackByName = Object.fromEntries(p.tracks.map(t => [t.name.toLowerCase(), t]))
      const newClips = clipDefs.map((c, i) => {
        const track = trackByName[c.trackName?.toLowerCase()] || p.tracks[0]
        return {
          id: newIds[i],
          name: c.name,
          description: c.description || '',
          trackId: track?.id || p.tracks[0]?.id || '',
          sectionId: null,
          color: c.color || '#7b5ea7',
          order: p.clips.filter(e => e.trackId === track?.id).length + i,
          files: (c.files || []).map(f => ({ id: uid(), path: f.path || '', language: f.language || 'jsx', code: f.code || '' })),
        }
      })
      return { ...p, clips: [...p.clips, ...newClips] }
    })
    if (newIds[0]) setSelectedClipId(newIds[0])
  }, [])

  const reorderClips = useCallback((trackId, orderedIds) => {
    setProject(p => ({
      ...p,
      clips: p.clips.map(c => {
        if (c.trackId !== trackId) return c
        const idx = orderedIds.indexOf(c.id)
        return idx === -1 ? c : { ...c, order: idx }
      }),
    }))
  }, [])

  const selectClip = useCallback((clipId) => {
    setSelectedClipId(clipId)
    setSelectedFileId(null)
    setPendingCode(null)
  }, [])

  // ── Files within a clip ───────────────────────────────────────────
  const selectFile = useCallback((fileId) => {
    setSelectedFileId(fileId)
    setPendingCode(null)
  }, [])

  const updateFileCode = useCallback((clipId, fileId, code) => {
    setProject(p => ({
      ...p,
      clips: p.clips.map(c =>
        c.id !== clipId ? c : {
          ...c,
          files: c.files.map(f => f.id !== fileId ? f : { ...f, code }),
        }
      ),
    }))
  }, [])

  const addFileToClip = useCallback((clipId, fileData) => {
    const id = uid()
    setProject(p => ({
      ...p,
      clips: p.clips.map(c =>
        c.id !== clipId ? c : { ...c, files: [...c.files, { id, ...fileData }] }
      ),
    }))
    setSelectedFileId(id)
    setPendingCode(null)
  }, [])

  const createFilesForClip = useCallback((clipId, filesData) => {
    const ids = filesData.map(() => uid())
    setProject(p => ({
      ...p,
      clips: p.clips.map(c =>
        c.id !== clipId ? c : {
          ...c,
          files: [...c.files, ...filesData.map((f, i) => ({ id: ids[i], path: f.path || '', language: f.language || 'jsx', code: f.code || '' }))],
        }
      ),
    }))
    if (ids[0]) setSelectedFileId(ids[0])
    setPendingCode(null)
  }, [])

  const removeFileFromClip = useCallback((clipId, fileId) => {
    setProject(p => ({
      ...p,
      clips: p.clips.map(c =>
        c.id !== clipId ? c : { ...c, files: c.files.filter(f => f.id !== fileId) }
      ),
    }))
    if (selectedFileId === fileId) setSelectedFileId(null)
  }, [selectedFileId])

  // ── AI ───────────────────────────────────────────────────────────
  const handleAccept = useCallback(() => {
    if (pendingCode && selectedClipId) {
      updateFileCode(selectedClipId, pendingCode.fileId, pendingCode.code)
    }
    setPendingCode(null)
  }, [pendingCode, selectedClipId, updateFileCode])

  if (!project) return <SetupScreen onCreate={createProject} />

  return (
    <div className="app">
      <Header
        project={project}
        selectedClip={selectedClip}
        selectedFile={selectedFile}
        aiPanelOpen={aiPanelOpen}
        onToggleAI={() => setAiPanelOpen(v => !v)}
        onAddTrack={addTrack}
        onReset={() => {
          if (window.confirm('Reset project? All clips and tracks will be cleared.')) {
            localStorage.removeItem('code-cut-v2')
            setProject(null)
            setSelectedClipId(null)
            setSelectedFileId(null)
            setPendingCode(null)
          }
        }}
      />

      <div className="workspace">
        {project.clips.length === 0 ? (
          <WelcomePanel
            tracks={project.tracks}
            onAddClip={addClip}
            onBulkAddClips={bulkAddClips}
          />
        ) : (
          <>
            <FileList
              clips={project.clips}
              selectedClipId={selectedClipId}
              selectedFileId={selectedFile?.id || null}
              onSelectClip={selectClip}
              onSelectFile={selectFile}
              onAddFile={addFileToClip}
              onRemoveFile={removeFileFromClip}
            />
            <CodePanel
              clip={selectedClip}
              file={selectedFile}
              pendingCode={pendingCode}
              onCodeChange={(code) =>
                selectedClipId && selectedFile &&
                updateFileCode(selectedClipId, selectedFile.id, code)
              }
            />
            {aiPanelOpen && (
              <AIPanel
                clip={selectedClip}
                file={selectedFile}
                pendingCode={pendingCode}
                onSuggestion={(fileId, code) => setPendingCode({ fileId, code })}
                onAccept={handleAccept}
                onReject={() => setPendingCode(null)}
                onCreateFiles={(files) => selectedClipId && createFilesForClip(selectedClipId, files)}
              />
            )}
          </>
        )}
      </div>

      <MultiTrackTimeline
        tracks={project.tracks}
        clips={project.clips}
        sections={project.sections}
        selectedClipId={selectedClipId}
        onSelectClip={selectClip}
        onAddClip={addClip}
        onDeleteClip={deleteClip}
        onDeleteTrack={deleteTrack}
        onReorderClips={reorderClips}
        onAddSection={addSection}
      />
    </div>
  )
}
