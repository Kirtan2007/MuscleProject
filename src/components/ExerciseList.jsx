import React, { useRef, useEffect } from 'react'
import { EXERCISES } from '../data/exercises'

function ExerciseList({
  selectedMuscle,
  selectedSubGroup = 'All',
  searchQuery,
  setSearchQuery,
  removeExercise,
  workout = {},
  isExerciseAdded,
  openExerciseAssignment,
  routineAddMode,
  handleExerciseFromRoutine,
  selectedDay,
  dayNames = {}
}) {
  const searchInputRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const filteredExercises = (EXERCISES || []).filter((exercise) => {
    const matchesMuscle =
      selectedMuscle === 'All' || exercise.muscle === selectedMuscle

    const matchesSubGroup =
      selectedSubGroup === 'All' ||
      (exercise.subGroup &&
        (exercise.subGroup.toLowerCase().includes(selectedSubGroup.toLowerCase().replace(/s$/, '')) ||
          selectedSubGroup.toLowerCase().replace(/s$/, '').includes(exercise.subGroup.toLowerCase())))

    const cleanQuery = (searchQuery || '').toLowerCase().trim()
    const matchesSearch =
      !cleanQuery ||
      exercise.name.toLowerCase().includes(cleanQuery) ||
      (exercise.subGroup && exercise.subGroup.toLowerCase().includes(cleanQuery)) ||
      (exercise.equipment && exercise.equipment.toLowerCase().includes(cleanQuery))

    return matchesMuscle && matchesSubGroup && matchesSearch
  })

  const currentDayLabel = selectedDay
    ? dayNames[selectedDay] || `Day ${selectedDay}`
    : ''

  const emptyMessage = (searchQuery || '').trim()
    ? `No exercises match "${searchQuery.trim()}"`
    : `No exercises found for ${selectedMuscle}${selectedSubGroup !== 'All' ? ` (${selectedSubGroup})` : ''}`

  return (
    <div className="exercise-list-container">
      <div className="exercise-search-box" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          ref={searchInputRef}
          type="text"
          className="exercise-search-input"
          placeholder="Search exercises, equipment, muscle..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', paddingRight: '36px' }}
        />
        {searchQuery ? (
          <button
            type="button"
            className="clear-search-btn"
            onClick={() => {
              setSearchQuery('')
              searchInputRef.current?.focus()
            }}
          >
            ✕
          </button>
        ) : null}
      </div>

      {filteredExercises.length === 0 ? (
        <div className="no-exercises-found">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="exercise-grid">
          {filteredExercises.map((exercise) => {
            const assignedDays = Object.keys(workout).filter((day) =>
              workout[day]?.some(
                (selectedExercise) => selectedExercise.id === exercise.id
              )
            )

            const exerciseIsAdded = isExerciseAdded ? isExerciseAdded(exercise.id) : false

            const isAddedToCurrentDay =
              selectedDay !== null &&
              workout[selectedDay]?.some(
                (selectedExercise) => selectedExercise.id === exercise.id
              )

            return (
              <div className="exercise-card" key={exercise.id}>
                {exercise.image ? (
                  <img
                    className="exercise-image"
                    src={exercise.image}
                    alt={exercise.name}
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}

                <div
                  className="exercise-image-placeholder"
                  style={{
                    display: exercise.image ? 'none' : 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '110px',
                    background: 'var(--app-card-secondary, #f1f5f9)',
                    borderRadius: '8px 8px 0 0',
                    color: 'var(--app-text-muted, #64748b)',
                    fontSize: '12px',
                    fontWeight: 700
                  }}
                >
                  {exercise.equipment || 'Exercise'}
                </div>

                <div className="exercise-info">
                  <h3 style={{ margin: '0 0 6px 0' }}>{exercise.name}</h3>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      background: 'var(--app-card-secondary, #e2e8f0)',
                      color: 'var(--app-text, #334155)',
                      border: '1px solid var(--app-card-border, rgba(0, 0, 0, 0.08))',
                      padding: '2px 8px',
                      borderRadius: '6px'
                    }}>
                      {exercise.muscle}
                    </span>

                    {exercise.subGroup && (
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        background: 'var(--app-card-secondary, #f1f5f9)',
                        color: 'var(--app-text-muted, #64748b)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--app-card-border, rgba(0, 0, 0, 0.06))'
                      }}>
                        {exercise.subGroup}
                      </span>
                    )}

                    {exercise.equipment && (
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        background: 'var(--app-card-bg, #f8fafc)',
                        color: 'var(--app-text-muted, #94a3b8)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--app-card-border, rgba(0, 0, 0, 0.06))'
                      }}>
                        {exercise.equipment}
                      </span>
                    )}
                  </div>

                  {routineAddMode ? (
                    <button
                      className={
                        isAddedToCurrentDay ? 'remove-button' : 'add-button'
                      }
                      onClick={() => handleExerciseFromRoutine && handleExerciseFromRoutine(exercise)}
                    >
                      {isAddedToCurrentDay
                        ? `Remove from ${currentDayLabel}`
                        : `Add to ${currentDayLabel}`}
                    </button>
                  ) : (
                    <div className="exercise-actions">
                      {!exerciseIsAdded ? (
                        <button
                          className="add-button"
                          onClick={() => openExerciseAssignment && openExerciseAssignment(exercise)}
                        >
                          Add Exercise
                        </button>
                      ) : (
                        <>
                          <button
                            className="add-button"
                            onClick={() => openExerciseAssignment && openExerciseAssignment(exercise)}
                          >
                            Add More
                          </button>

                          <button
                            className="remove-button"
                            onClick={() => removeExercise && removeExercise(exercise.id)}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {exerciseIsAdded && !routineAddMode && (
                    <div className="assigned-days">
                      Added to:{' '}
                      {assignedDays
                        .map((day) => dayNames[day] || `Day ${day}`)
                        .join(', ')}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ExerciseList