import { useState, useRef } from 'react'
import ClipCard from './ClipCard'
import AddClipModal from './AddClipModal'

function GapButton({ onAdd }) {
  return (
    <div className="clip-gap">
      <button className="clip-gap-btn" onClick={onAdd} title="Add clip here">+</button>
    </div>
  )
}

export default function MultiTrackTimeline({
  tracks, clips, sections, selectedClipId,
  onSelectClip, onAddClip, onDeleteClip, onDeleteTrack, onReorderClips, onAddSection,
}) {
  const [modal, setModal] = useState(null) // { trackId, afterIndex }
  const [dragClipId, setDragClipId] = useState(null)
  const [dragOverKey, setDragOverKey] = useState(null)

  const sortedTracks = [...tracks].sort((a, b) => a.order - b.order)

  const clipsForTrack = (trackId) =>
    clips.filter(c => c.trackId === trackId).sort((a, b) => a.order - b.order)

  const handleDragStart = (e, clipId) => {
    setDragClipId(clipId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = (e, trackId, afterIndex) => {
    e.preventDefault()
    if (!dragClipId) return
    const trackClips = clipsForTrack(trackId)
    const without = trackClips.filter(c => c.id !== dragClipId)
    const insertAt = Math.min(afterIndex, without.length)
    without.splice(insertAt, 0, { id: dragClipId })
    onReorderClips(trackId, without.map(c => c.id))
    setDragClipId(null)
    setDragOverKey(null)
  }

  const handleDragEnd = () => {
    setDragClipId(null)
    setDragOverKey(null)
  }

  // Find section name for a clip
  const sectionName = (clip) => {
    if (!clip.sectionId) return null
    return sections.find(s => s.id === clip.sectionId)
  }

  return (
    <div className="timeline">
      <div className="timeline-topbar">
        <span className="timeline-label">Timeline</span>
        <span className="timeline-count">
          {clips.length} clip{clips.length !== 1 ? 's' : ''} · {tracks.length} track{tracks.length !== 1 ? 's' : ''}
        </span>
        {sections.length > 0 && (
          <div className="section-legend">
            {sections.map(s => (
              <div key={s.id} className="section-legend-item">
                <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="tracks-container">
        {sortedTracks.length === 0 ? (
          <div className="timeline-empty">
            No tracks yet — click <strong>+ Track</strong> in the header to add one
          </div>
        ) : (
          sortedTracks.map(track => {
            const trackClips = clipsForTrack(track.id)

            return (
              <div key={track.id} className="track-row">
                {/* Sticky label column */}
                <div className="track-label" style={{ borderLeft: `3px solid ${track.color}` }}>
                  <div className="track-label-name">{track.name}</div>
                  <button
                    className="track-delete-btn"
                    title={`Delete track "${track.name}"`}
                    onClick={() => {
                      if (window.confirm(`Delete track "${track.name}" and all ${trackClips.length} clip(s) in it?`)) {
                        onDeleteTrack(track.id)
                      }
                    }}
                  >×</button>
                </div>

                {/* Scrollable clips area */}
                <div
                  className="track-clips"
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => handleDrop(e, track.id, trackClips.length)}
                >
                  <GapButton onAdd={() => setModal({ trackId: track.id, afterIndex: -1 })} />

                  {trackClips.map((clip, idx) => {
                    const sec = sectionName(clip)
                    const prevClip = trackClips[idx - 1]
                    const showSectionLabel = sec && (!prevClip || prevClip.sectionId !== clip.sectionId)

                    return (
                      <div
                        key={clip.id}
                        style={{ display: 'flex', alignItems: 'center', position: 'relative' }}
                      >
                        {showSectionLabel && (
                          <div
                            className="section-pill"
                            style={{ background: sec.color + '22', border: `1px solid ${sec.color}55`, color: sec.color }}
                          >
                            {sec.name}
                          </div>
                        )}
                        <div
                          draggable
                          onDragStart={e => handleDragStart(e, clip.id)}
                          onDragEnd={handleDragEnd}
                          onDragOver={e => {
                            e.preventDefault()
                            setDragOverKey(`${track.id}-${idx}`)
                          }}
                          onDrop={e => handleDrop(e, track.id, idx)}
                          style={{
                            opacity: dragClipId === clip.id ? 0.4 : 1,
                            outline: dragOverKey === `${track.id}-${idx}` ? '2px solid var(--accent)' : 'none',
                            borderRadius: 6,
                          }}
                        >
                          <ClipCard
                            clip={clip}
                            isSelected={clip.id === selectedClipId}
                            isDragging={dragClipId === clip.id}
                            onClick={() => onSelectClip(clip.id)}
                            onDelete={() => onDeleteClip(clip.id)}
                          />
                        </div>
                        <GapButton onAdd={() => setModal({ trackId: track.id, afterIndex: idx })} />
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {modal && (
        <AddClipModal
          tracks={tracks}
          sections={sections}
          defaultTrackId={modal.trackId}
          onClose={() => setModal(null)}
          onAdd={(data) => {
            const trackClips = clipsForTrack(modal.trackId)
            const order = modal.afterIndex + 1
            onAddClip({ ...data, trackId: modal.trackId, order })
            setModal(null)
          }}
          onAddSection={onAddSection}
        />
      )}
    </div>
  )
}
