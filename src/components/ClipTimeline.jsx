import { useState } from 'react'
import ClipCard from './ClipCard'
import AddClipModal from './AddClipModal'

function GapButton({ onAdd }) {
  return (
    <div className="clip-gap">
      <button
        className="clip-gap-btn"
        onClick={onAdd}
        title="Add clip here"
      >
        +
      </button>
    </div>
  )
}

export default function ClipTimeline({ clips, selectedClipId, onSelectClip, onAddClip, onDeleteClip }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [addAfterIndex, setAddAfterIndex] = useState(-1)

  const openModal = (afterIndex) => {
    setAddAfterIndex(afterIndex)
    setModalOpen(true)
  }

  return (
    <div className="timeline">
      <div className="timeline-bar">
        <span className="timeline-label">Timeline</span>
        <span className="timeline-count">{clips.length}</span>
        <div className="timeline-spacer" />
      </div>

      <div className="timeline-scroll">
        {clips.length === 0 ? (
          <div className="timeline-empty">
            <span>No clips yet —</span>
            <button className="timeline-empty-btn" onClick={() => openModal(-1)}>
              + Add your first clip
            </button>
          </div>
        ) : (
          <>
            <GapButton onAdd={() => openModal(-1)} />
            {clips.map((clip, index) => (
              <div key={clip.id} className="clip-card-wrap">
                <ClipCard
                  clip={clip}
                  isSelected={clip.id === selectedClipId}
                  onClick={() => onSelectClip(clip.id)}
                  onDelete={() => onDeleteClip(clip.id)}
                />
                <GapButton onAdd={() => openModal(index)} />
              </div>
            ))}
          </>
        )}
      </div>

      {modalOpen && (
        <AddClipModal
          onClose={() => setModalOpen(false)}
          onAdd={(data) => {
            onAddClip(addAfterIndex, data)
            setModalOpen(false)
          }}
        />
      )}
    </div>
  )
}
