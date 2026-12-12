import { useState } from 'react'
import RoutineCard from './RoutineCard'
import RoutineBalanceDonut from './RoutineBalanceDonut'

function Routine({
  selectedDay,
  setSelectedDay,
  workout,
  addExerciseToDay,
  handleRoutineAddExercise,
  updateExerciseSet,
  addExerciseSet,
  removeExerciseSet,
  clearDayRoutine,
  copyDayRoutine,
  dayNames,
  updateDayName,
  onStartWorkout,
  reorderDayExercises,
  isMobile = false
}) {
  const [showCopyModal, setShowCopyModal] = useState(false)
  const [targetCopyDay, setTargetCopyDay] = useState(null)
  const [isEditingName, setIsEditingName] = useState(false)
  const [tempName, setTempName] = useState('')
  const [showClearModal, setShowClearModal] = useState(false)
  const [showCopyConfirmModal, setShowCopyConfirmModal] = useState(false)

  const currentExercises =
    selectedDay && workout && workout[selectedDay] ? workout[selectedDay] : []

  const handleMoveExercise = (index, direction) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= currentExercises.length) return

    const updatedExercises = [...currentExercises]
    const [movedItem] = updatedExercises.splice(index, 1)
    updatedExercises.splice(newIndex, 0, movedItem)

    reorderDayExercises(selectedDay, updatedExercises)
  }

  const handleClear = () => {
    if (!selectedDay) return
    setShowClearModal(true)
  }

  const handleConfirmClear = () => {
    if (!selectedDay) return
    clearDayRoutine(selectedDay)
    setShowClearModal(false)
  }

  const handleOpenCopyModal = () => {
    if (!selectedDay) return
    const firstOtherDay = [1, 2, 3, 4, 5, 6, 7].find((d) => d !== selectedDay)
    setTargetCopyDay(firstOtherDay || 1)
    setShowCopyConfirmModal(false)
    setShowCopyModal(true)
  }

  const handleConfirmCopy = () => {
    if (!targetCopyDay || targetCopyDay === selectedDay) return
    setShowCopyConfirmModal(true)
  }

  const handleExecuteCopy = () => {
    if (!targetCopyDay || targetCopyDay === selectedDay) return
    copyDayRoutine(selectedDay, targetCopyDay)
    setShowCopyConfirmModal(false)
    setShowCopyModal(false)
  }

  const handleStartEditing = () => {
    setTempName(dayNames[selectedDay] || `Day ${selectedDay}`)
    setIsEditingName(true)
  }

  const handleSaveName = () => {
    updateDayName(selectedDay, tempName)
    setIsEditingName(false)
  }

  const selectedDayLabel = selectedDay ? (dayNames[selectedDay] || `Day ${selectedDay}`) : ''
  const targetDayLabel = targetCopyDay ? (dayNames[targetCopyDay] || `Day ${targetCopyDay}`) : ''

  const addExerciseButtonStyle = isMobile
    ? {
        margin: 0,
        width: '100%',
        justifyContent: 'center',
        padding: '11px 14px',
        borderRadius: '10px',
        fontWeight: 700,
        cursor: 'pointer',
        border: '1px solid var(--app-nav-active-bg, #111111)',
        backgroundColor: 'var(--app-nav-active-bg, #111111)',
        color: 'var(--app-nav-active-text, #ffffff)'
      }
    : {
        margin: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: '9px 16px',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: 700,
        letterSpacing: '0.01em',
        cursor: 'pointer',
        border: '1px solid var(--app-nav-active-bg, #111111)',
        backgroundColor: 'var(--app-nav-active-bg, #111111)',
        color: 'var(--app-nav-active-text, #ffffff)',
        transition: 'transform 0.15s ease, opacity 0.2s ease, box-shadow 0.2s ease'
      }

  return (
    <section
      className="routine-section"
      style={{
        minHeight: isMobile ? 'auto' : '520px',
        paddingBottom: isMobile ? '24px' : '40px',
        boxSizing: 'border-box'
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) auto',
          columnGap: isMobile ? '0px' : '28px',
          alignItems: 'start',
          width: '100%'
        }}
      >
        <div style={{ minWidth: 0, width: '100%' }}>
          <h2 style={{ margin: '0 0 16px 0', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Routine
          </h2>

          <div
            className="routine-days"
            style={{
              margin: '0 0 20px 0',
              ...(isMobile
                ? {
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }
                : {})
            }}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <button
                key={day}
                className={selectedDay === day ? 'active-day' : ''}
                onClick={() => {
                  setSelectedDay(day)
                  setIsEditingName(false)
                }}
              >
                {dayNames[day] || `Day ${day}`}
              </button>
            ))}
          </div>

          {selectedDay === null && (
            <p style={{ marginTop: '12px', color: 'var(--app-text-muted, #64748b)' }}>
              Select a day to view your routine.
            </p>
          )}

          {selectedDay !== null && (
            <div className="day-title-container">
              {isEditingName ? (
                <div className="day-name-edit-box">
                  <input
                    type="text"
                    value={tempName}
                    autoFocus
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <button
                    type="button"
                    className="save-day-name-btn"
                    onClick={handleSaveName}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="cancel-day-name-btn"
                    onClick={() => setIsEditingName(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="day-name-display-box">
                  <h3>{dayNames[selectedDay] || `Day ${selectedDay}`}</h3>
                  <button
                    type="button"
                    className="edit-day-name-btn"
                    onClick={handleStartEditing}
                  >
                    ✎ Rename
                  </button>
                </div>
              )}
            </div>
          )}

          {selectedDay !== null && (
            <div
              className={`routine-day-actions ${isMobile ? 'routine-day-actions-mobile' : ''}`}
              style={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                flexWrap: 'wrap',
                alignItems: isMobile ? 'stretch' : 'center',
                gap: '10px',
                marginBottom: '16px'
              }}
            >
              <button
                type="button"
                className="routine-add-button"
                onClick={handleRoutineAddExercise}
                style={addExerciseButtonStyle}
              >
                + Add Exercise
              </button>

              {currentExercises.length > 0 && (
                <div
                  className="routine-secondary-day-actions"
                  style={
                    isMobile
                      ? {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          width: '100%'
                        }
                      : { display: 'contents' }
                  }
                >
                  <button
                    type="button"
                    className="routine-copy-day-btn"
                    onClick={handleOpenCopyModal}
                    style={{
                      margin: 0,
                      ...(isMobile ? { flex: 1, textAlign: 'center' } : {})
                    }}
                  >
                    Copy Day
                  </button>

                  <button
                    type="button"
                    className="routine-clear-day-btn"
                    onClick={handleClear}
                    style={{
                      margin: 0,
                      ...(isMobile ? { flex: 1, textAlign: 'center' } : {})
                    }}
                  >
                    Clear {dayNames[selectedDay] || `Day ${selectedDay}`}
                  </button>
                </div>
              )}
            </div>
          )}

          {selectedDay !== null && (
            currentExercises.length === 0 ? (
              <div
                className="routine-empty-state"
                style={{
                  borderRadius: '14px',
                  padding: '24px',
                  textAlign: 'center',
                  border: '1px dashed var(--app-card-border, rgba(148, 163, 184, 0.35))'
                }}
              >
                <p style={{ margin: 0 }}>
                  No exercises added to {dayNames[selectedDay] || `Day ${selectedDay}`} yet.
                </p>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-start-workout"
                  onClick={() =>
                    onStartWorkout(
                      selectedDay,
                      dayNames[selectedDay] || `Day ${selectedDay}`,
                      currentExercises
                    )
                  }
                  style={{ marginBottom: '18px' }}
                >
                  ▶ Start Workout
                </button>

                <div className="routine-exercises">
                  {currentExercises.map((exercise, index) => (
                    <div
                      key={exercise.id}
                      className="routine-exercise"
                      style={{
                        position: 'relative',
                        borderRadius: '14px',
                        marginBottom: '16px',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        className="routine-reorder-bar"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 16px',
                          fontSize: '12px',
                          fontWeight: 600
                        }}
                      >
                        <span>Exercise #{index + 1}</span>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveExercise(index, -1)}
                            className="routine-reorder-btn"
                            style={{
                              border: 'none',
                              borderRadius: '6px',
                              padding: '3px 9px',
                              cursor: index === 0 ? 'not-allowed' : 'pointer',
                              fontWeight: 'bold',
                              fontSize: '12px'
                            }}
                            title="Move Up"
                          >
                            ▲ Up
                          </button>
                          <button
                            type="button"
                            disabled={index === currentExercises.length - 1}
                            onClick={() => handleMoveExercise(index, 1)}
                            className="routine-reorder-btn"
                            style={{
                              border: 'none',
                              borderRadius: '6px',
                              padding: '3px 9px',
                              cursor: index === currentExercises.length - 1 ? 'not-allowed' : 'pointer',
                              fontWeight: 'bold',
                              fontSize: '12px'
                            }}
                            title="Move Down"
                          >
                            ▼ Down
                          </button>
                        </div>
                      </div>

                      <RoutineCard
                        exercise={exercise}
                        selectedDay={selectedDay}
                        addExerciseToDay={addExerciseToDay}
                        updateExerciseSet={updateExerciseSet}
                        addExerciseSet={addExerciseSet}
                        removeExerciseSet={removeExerciseSet}
                      />
                    </div>
                  ))}
                </div>
              </>
            )
          )}
        </div>

        {!isMobile && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingRight: '12px',
              paddingLeft: '8px'
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <h4
                className="weekly-volume-heading"
                style={{ margin: '13px 0 6px 0', fontSize: '25px', fontWeight: 700 }}
              >
                Weekly Volume Distribution
              </h4>
              <p
                className="weekly-volume-subtitle"
                style={{ margin: '0 0 10px 0', fontSize: '16px' }}
              >
                Planned work across all 7 days by target muscle.
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <RoutineBalanceDonut workout={workout} />
            </div>
          </div>
        )}
      </div>

      {showCopyModal && selectedDay !== null && (
        <div className="assignment-panel">
          <div className="assignment-content">
            <h3>Copy {dayNames[selectedDay] || `Day ${selectedDay}`}</h3>
            <p>Select which day you want to copy this routine to:</p>

            <div className="copy-day-grid">
              {[1, 2, 3, 4, 5, 6, 7]
                .filter((day) => day !== selectedDay)
                .map((day) => (
                  <button
                    key={day}
                    type="button"
                    className={`copy-day-option ${
                      targetCopyDay === day ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setTargetCopyDay(day)
                      setShowCopyConfirmModal(false)
                    }}
                  >
                    {dayNames[day] || `Day ${day}`}
                  </button>
                ))}
            </div>

            {showCopyConfirmModal ? (
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--app-card-border, #e2e8f0)' }}>
                <p style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600 }}>
                  Copy {selectedDayLabel} to {targetDayLabel}? This will overwrite {targetDayLabel}.
                </p>
                <div className="copy-modal-actions">
                  <button
                    type="button"
                    className="copy-confirm-button"
                    onClick={handleExecuteCopy}
                  >
                    Confirm Copy
                  </button>
                  <button
                    type="button"
                    className="copy-cancel-button"
                    onClick={() => setShowCopyConfirmModal(false)}
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : (
              <div className="copy-modal-actions">
                <button
                  type="button"
                  className="copy-confirm-button"
                  onClick={handleConfirmCopy}
                >
                  Copy to {dayNames[targetCopyDay] || `Day ${targetCopyDay}`}
                </button>
                <button
                  type="button"
                  className="copy-cancel-button"
                  onClick={() => {
                    setShowCopyConfirmModal(false)
                    setShowCopyModal(false)
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showClearModal && selectedDay !== null && (
        <div
          className="assignment-panel"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
        >
          <div
            className="assignment-content"
            style={{
              background: 'var(--app-card-bg)',
              color: 'var(--app-text)',
              border: '1px solid var(--app-card-border)',
              borderRadius: '14px',
              padding: '24px',
              maxWidth: '420px',
              width: '100%'
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800 }}>
              Clear {selectedDayLabel}?
            </h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Are you sure you want to clear all exercises from {selectedDayLabel}?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                style={{
                  background: 'transparent',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-card-border)',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                style={{
                  background: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Clear Day
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Routine
