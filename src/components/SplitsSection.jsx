import { useState } from 'react'
import { ROUTINE_SPLITS } from '../data/splitsData'
import exercises from '../data/exercises'

const ALTERNATIVE_EXERCISES = {
  'barbell-squat': ['barbell-squat', 'machine-hack-squat', 'smith-machine-squats', 'machine-leg-press'],
  'machine-leg-extension': ['machine-leg-extension', 'lunges'],
  'seated-leg-curl': ['seated-leg-curl', 'lever-bent-over-leg-curl'],
  'standing-machine-calf-raises': ['standing-machine-calf-raises', 'seated-machine-calf-raises'],
  'decline-bench-crunches': ['decline-bench-crunches', 'hanging-leg-raises', 'machine-crunches'],
  'hanging-leg-raises': ['hanging-leg-raises', 'decline-bench-crunches', 'cable-cruches'],
  'incline-smith-machine-press': ['incline-smith-machine-press', 'incline-barbell-bench-press', 'incline-dumbbell-bench-press'],
  'machine-shoulder-press': ['machine-shoulder-press', 'dumbbell-overhead-press', 'barbell-press'],
  'pec-deck-machine-fly': ['pec-deck-machine-fly', 'high-to-low-cable-fly', 'low-to-high-cable-fly'],
  'barbell-skull-crusher': ['barbell-skull-crusher', 'overhead-tricep-extension', 'rope-tricep-extension'],
  'cable-lateral-raises': ['cable-lateral-raises', 'dumbbell-lateral-raises', 'machine-lateral-raises'],
  'one-arm-tricep-extension': ['one-arm-tricep-extension', 'cable-tricep-kickback', 'dumbbell-tricep-kickback'],
  'pull-ups': ['pull-ups', 'lats-pull-down', 'close-grip-pull-down'],
  'seated-cable-rows': ['seated-cable-rows', 'machine-rows', 'chest-supported-t-bar-rows'],
  'cable-rope-lat-push-downs': ['cable-rope-lat-push-downs', 'straight-arm-bar-pull-down'],
  'dumbbell-hammer-curls': ['dumbbell-hammer-curls', 'rope-hammer-curls'],
  'incline-bench-dumbbell-curls': ['incline-bench-dumbbell-curls', 'single-arm-preacher-curls', 'dumbbell-curls'],
  'barbell-bench-press': ['barbell-bench-press', 'dumbbell-bench-press', 'smith-machine-bench-press'],
  'high-to-low-cable-fly': ['high-to-low-cable-fly', 'pec-deck-machine-fly'],
  'incline-machine-press': ['incline-machine-press', 'incline-dumbbell-bench-press'],
  'barbell-bent-over-rows': ['barbell-bent-over-rows', 'dumbbell-bent-over-rows', 'seated-cable-rows'],
  'machine-press': ['machine-press', 'dumbbell-bench-press', 'barbell-bench-press'],
  'dumbbell-lateral-raises': ['dumbbell-lateral-raises', 'cable-lateral-raises'],
  'machine-reverse-delt-fly': ['machine-reverse-delt-fly', 'rope-face-pulls'],
  'rope-tricep-extension': ['rope-tricep-extension', 'cable-press-down'],
  'barbell-curls': ['barbell-curls', 'ez-bar-curls', 'dumbbell-curls'],
  'bayesian-curls': ['bayesian-curls', 'cable-curls', 'single-arm-preacher-curls']
}

const SPLIT_EXERCISE_FALLBACKS = {
  'machine-press': { name: 'Machine Chest Press', muscle: 'Chest', subGroup: 'Chest' },
  'barbell-press': { name: 'Barbell Overhead Press', muscle: 'Shoulders', subGroup: 'Front delts' },
  'cable-cruches': { name: 'Cable Crunches', muscle: 'Core', subGroup: 'Abs' },
  'machine-preacher-curls': { name: 'Machine Preacher Curls', muscle: 'Arms', subGroup: 'Biceps' }
}

export default function SplitsSection({ workout, setWorkout, setDayNames, setActiveSection }) {
  const [selectedSplit, setSelectedSplit] = useState(ROUTINE_SPLITS[0])
  const [customizedSplitExercises, setCustomizedSplitExercises] = useState({})
  const [pendingSplitToApply, setPendingSplitToApply] = useState(null)

  const getDayExercises = (split, dayNum) => {
    if (customizedSplitExercises[split.id]?.[dayNum]) {
      return customizedSplitExercises[split.id][dayNum]
    }
    return split.days[dayNum].exercises
  }

  const handleExerciseChange = (splitId, dayNum, exerciseIndex, newExerciseId) => {
    setCustomizedSplitExercises((prev) => {
      const splitObj = ROUTINE_SPLITS.find(s => s.id === splitId)
      const existingDays = prev[splitId] || Object.fromEntries(
        Object.entries(splitObj.days).map(([d, data]) => [d, [...data.exercises]])
      )

      const updatedDays = structuredClone(existingDays)
      updatedDays[dayNum][exerciseIndex] = newExerciseId

      return {
        ...prev,
        [splitId]: updatedDays
      }
    })
  }

  const handleRequestApplySplit = (split) => {
    setPendingSplitToApply(split)
  }

  const handleConfirmApplySplit = () => {
    if (!pendingSplitToApply) return
    const split = pendingSplitToApply

    const newWorkout = {}
    const newDayNames = {}

    Object.entries(split.days).forEach(([dayNum, dayData]) => {
      const activeExercises = getDayExercises(split, Number(dayNum))
      newDayNames[dayNum] = dayData.name

      newWorkout[dayNum] = activeExercises.map((exId) => {
        const masterEx = Array.isArray(exercises)
          ? exercises.find((e) => e.id === exId)
          : null
        const fallback = SPLIT_EXERCISE_FALLBACKS[exId]

        const rawMuscle = masterEx?.muscle || fallback?.muscle || ''
        const formattedMuscle = rawMuscle
          ? rawMuscle.charAt(0).toUpperCase() + rawMuscle.slice(1).toLowerCase()
          : 'Chest'

        return {
          id: exId,
          name:
            masterEx?.name ||
            fallback?.name ||
            exId
              .split('-')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' '),
          muscle: formattedMuscle,
          subGroup: masterEx?.subGroup || fallback?.subGroup || '',
          image: masterEx?.image || '',
          sets: [
            { reps: 10, weight: 0 },
            { reps: 10, weight: 0 },
            { reps: 10, weight: 0 }
          ]
        }
      })
    })

    setWorkout(newWorkout)
    setDayNames(newDayNames)
    setPendingSplitToApply(null)
    setActiveSection('routine')
  }

  return (
    <div className="splits-section" style={{ padding: '24px', maxWidth: '1280px', margin: '0 auto' }}>
      <h2 className="splits-heading" style={{ fontSize: '28px', fontWeight: '800', color: 'var(--app-text)', marginBottom: '6px' }}>
        Routine Split Templates
      </h2>
      <p className="splits-subtitle" style={{ color: 'var(--app-text-muted)', marginBottom: '28px', fontSize: '15px' }}>
        Select a professional split on the left, customize your exercises with personal alternatives, and load it instantly.
      </p>

      <div
        className="splits-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '320px minmax(0, 1fr)',
          gap: '28px',
          alignItems: 'start'
        }}
      >
        {/* LEFT COLUMN: Stacked Split Template Cards */}
        <div className="splits-list" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {ROUTINE_SPLITS.map((split) => {
            const isSelected = selectedSplit.id === split.id
            return (
              <div
                key={split.id}
                className={`split-template-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedSplit(split)}
                style={{
                  background: isSelected ? 'var(--app-nav-active-bg)' : 'var(--app-card-bg)',
                  color: isSelected ? 'var(--app-nav-active-text)' : 'var(--app-text)',
                  border: isSelected ? '2px solid var(--app-nav-active-bg)' : '1px solid var(--app-card-border)',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'inherit' }}>{split.name}</h3>
                  <span style={{ fontSize: '12px', opacity: 0.85, fontWeight: 600, color: 'inherit' }}>
                    {Object.keys(split.days).filter(d => split.days[d].exercises.length > 0).length} Days
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    lineHeight: '1.4',
                    color: isSelected ? 'var(--app-nav-active-text)' : 'var(--app-text-muted)',
                    opacity: isSelected ? 0.9 : 1,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {split.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* RIGHT COLUMN: Preview & Personal Customization Workspace */}
        <div
          className="split-detail-panel"
          style={{
            background: 'var(--app-card-bg)',
            color: 'var(--app-text)',
            borderRadius: '16px',
            border: '1px solid var(--app-card-border)',
            padding: '28px'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '1px solid var(--app-card-border)',
              paddingBottom: '20px',
              marginBottom: '24px',
              gap: '16px'
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '22px', fontWeight: 800, color: 'var(--app-text)' }}>
                {selectedSplit.name}
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--app-text-muted)', maxWidth: '600px' }}>
                {selectedSplit.description}
              </p>
            </div>
            <button
              className="split-load-btn"
              onClick={() => handleRequestApplySplit(selectedSplit)}
              style={{
                background: 'var(--app-nav-active-bg)',
                color: 'var(--app-nav-active-text)',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 24px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'transform 0.1s'
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              LOAD SPLIT TO ROUTINE
            </button>
          </div>

          <h4 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700, color: 'var(--app-text)' }}>
            Customize Routine Exercises & Alternatives
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--app-text-muted)', marginTop: '-12px', marginBottom: '20px' }}>
            Default recommended exercises from the professional template are marked with <span style={{ color: '#d97706', fontWeight: 700 }}>★ Recommended</span>. Use the dropdowns to swap with alternative movements.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {Object.entries(selectedSplit.days).map(([dayNum, dayData]) => {
              const activeExercises = getDayExercises(selectedSplit, Number(dayNum))
              const defaultExercises = dayData.exercises

              if (activeExercises.length === 0) return null

              return (
                <div
                  key={dayNum}
                  className="split-day-box"
                  style={{
                    background: 'var(--app-card-secondary, #f8fafc)',
                    border: '1px solid var(--app-card-border)',
                    borderRadius: '12px',
                    padding: '18px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h5 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--app-text)' }}>
                      Day {dayNum}: {dayData.name}
                    </h5>
                    <span
                      style={{
                        fontSize: '12px',
                        background: 'var(--app-card-bg)',
                        border: '1px solid var(--app-card-border)',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontWeight: 600,
                        color: 'var(--app-text-muted)'
                      }}
                    >
                      {activeExercises.length} Exercises
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
                    {activeExercises.map((exId, idx) => {
                      const defaultExId = defaultExercises[idx]
                      const alternatives = ALTERNATIVE_EXERCISES[defaultExId] || [defaultExId]

                      return (
                        <div
                          key={idx}
                          className="split-exercise-slot"
                          style={{
                            background: 'var(--app-card-bg)',
                            border: exId === defaultExId ? '1.5px solid var(--app-card-border)' : '1.5px solid #3b82f6',
                            borderRadius: '8px',
                            padding: '10px 12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                color: exId === defaultExId ? 'var(--app-text-muted)' : '#2563eb'
                              }}
                            >
                              {exId === defaultExId ? '★ Recommended' : '⚡ Custom Alternative'}
                            </span>
                          </div>
                          <select
                            className="split-exercise-select"
                            value={exId}
                            onChange={(e) => handleExerciseChange(selectedSplit.id, Number(dayNum), idx, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid var(--app-card-border)',
                              background: 'var(--app-card-secondary, #f8fafc)',
                              fontSize: '13px',
                              fontWeight: 600,
                              color: 'var(--app-text)',
                              cursor: 'pointer'
                            }}
                          >
                            {alternatives.map((alt) => (
                              <option key={alt} value={alt}>
                                {alt.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                {alt === defaultExId ? ' (Recommended)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* In-App Confirmation Modal (replaces native browser confirm/alert) */}
      {pendingSplitToApply && (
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
              maxWidth: '440px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)'
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800 }}>
              Apply "{pendingSplitToApply.name}"?
            </h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted)', lineHeight: 1.5 }}>
              This will populate your 7-day routine with your selected exercises and day names.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setPendingSplitToApply(null)}
                style={{
                  background: 'transparent',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-card-border)',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApplySplit}
                style={{
                  background: 'var(--app-nav-active-bg)',
                  color: 'var(--app-nav-active-text)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Load Split
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}