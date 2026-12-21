import { useState, useEffect } from 'react'
import MuscleFilter from './components/MuscleFilter'
import ExerciseList from './components/ExerciseList'
import Routine from './components/Routine'
import ActiveWorkout from './components/ActiveWorkout'
import WorkoutHistory from './components/WorkoutHistory'
import MuscleHeatmap from './components/MuscleHeatmap'
import { useAuth } from './context/AuthContext'
import { AuthModal } from './components/AuthModal'
import Analytics from './components/Analytics'
import { mapBeaconToGraphMuscle } from './data/muscleMapping'
import SplitsSection from './components/SplitsSection'
import LandingPage from './components/LandingPage'
import {
  fetchUserRoutines,
  saveUserRoutineDay,
  fetchUserHistory,
  logCompletedWorkout
} from './lib/workoutService'
import { supabase } from './lib/supabaseClient'
import './App.css'

const MAX_VISIBLE_HISTORY = 9

function App() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  )
  const [selectedMuscle, setSelectedMuscle] = useState('All')
  const [activeSection, setActiveSection] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
      ? 'routine'
      : null
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [activeWorkout, setActiveWorkout] = useState(null)
  const [routineSnapshot, setRoutineSnapshot] = useState(null)
  const { user, signOut } = useAuth()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authInitialRegister, setAuthInitialRegister] = useState(false)
  const [isReadyToSync, setIsReadyToSync] = useState(false)
  const [targetAnalyticsMuscle, setTargetAnalyticsMuscle] = useState('All')
  const [fromModelDrilldown, setFromModelDrilldown] = useState(false)
  const [selectedSubGroup, setSelectedSubGroup] = useState('All')
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(() => {
    if (typeof window === 'undefined') return false
    const hash = window.location.hash || ''
    const search = new URLSearchParams(window.location.search)
    return search.get('recovery') === 'true' || hash.includes('type=recovery') || search.get('type') === 'recovery'
  })
  const [newPassword, setNewPassword] = useState('')
  const [resetStatus, setResetStatus] = useState({ error: null, loading: false })

  // In-app modal states replacing browser confirm/alert
  const [pendingDeleteSessionId, setPendingDeleteSessionId] = useState(null)
  const [showCancelWorkoutModal, setShowCancelWorkoutModal] = useState(false)
  const [workoutSummaryModal, setWorkoutSummaryModal] = useState(null)
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('muscleproject_theme') || 'dark'
  })

  useEffect(() => {
    if (isRecoveringPassword) {
      setAuthModalOpen(false)
      setShowResetPasswordModal(true)
    }
  }, [isRecoveringPassword])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalOpen(false)
        setIsRecoveringPassword(true)
        setResetStatus({ error: null, loading: false })
        setShowResetPasswordModal(true)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleCancelResetPassword = async () => {
    setShowResetPasswordModal(false)
    setIsRecoveringPassword(false)
    setNewPassword('')
    setResetStatus({ error: null, loading: false })
    window.history.replaceState(null, '', window.location.pathname)
    await signOut()
  }

  const handleSaveNewPassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      setResetStatus({ error: 'Password must be at least 6 characters.', loading: false })
      return
    }
    setResetStatus({ error: null, loading: true })
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      setResetStatus({ error: error.message, loading: false })
      return
    }
    setShowResetPasswordModal(false)
    setIsRecoveringPassword(false)
    setNewPassword('')
    setResetStatus({ error: null, loading: false })
    window.history.replaceState(null, '', window.location.pathname)
  }

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handleViewportChange = (e) => {
      const mobile = e.matches
      setIsMobile(mobile)
      if (mobile) {
        setActiveSection((prev) =>
          prev === 'analytics' || prev === 'splits' || prev === null ? 'routine' : prev
        )
      }
    }
    setIsMobile(mq.matches)
    mq.addEventListener('change', handleViewportChange)
    return () => mq.removeEventListener('change', handleViewportChange)
  }, [])

  const toggleTheme = () => {
    setTheme((prev) => {
      const nextTheme = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem('muscleproject_theme', nextTheme)
      return nextTheme
    })
  }

  const handleOpenAuth = (isRegister = false) => {
    setAuthInitialRegister(isRegister)
    setAuthModalOpen(true)
  }

  const reorderDayExercises = (day, reorderedExercises) => {
    setWorkout((prevWorkout) => ({
      ...prevWorkout,
      [day]: reorderedExercises
    }))
  }

  const handleBackToModel = () => {
    setActiveSection(isMobile ? 'routine' : null)
    setFromModelDrilldown(false)
  }

  const handleMuscleSelectFromModel = (beaconId) => {
    const graphMuscle = mapBeaconToGraphMuscle(beaconId)
    setTargetAnalyticsMuscle(graphMuscle)
    setFromModelDrilldown(true)
    setActiveSection('analytics')
  }

  const handleSignOut = async () => {
    setShowLogoutModal(false)
    await signOut()
    setWorkout(defaultWorkout)
    setWorkoutHistory([])
    setDayNames(defaultDayNames)
    setSelectedDay(null)
    setPendingDeleteSessionId(null)
    setShowCancelWorkoutModal(false)
    setWorkoutSummaryModal(null)
    setActiveSection(isMobile ? 'routine' : null)
    setActiveWorkout(null)
  }

  const handleNavClick = (section) => {
    if (isMobile) {
      setActiveSection(section)
    } else {
      setActiveSection((prev) => (prev === section ? null : section))
    }
    setRoutineAddMode(false)
    setFromModelDrilldown(false)
  }

  const defaultWorkout = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: []
  }

  const defaultDayNames = {
    1: 'Day 1',
    2: 'Day 2',
    3: 'Day 3',
    4: 'Day 4',
    5: 'Day 5',
    6: 'Day 6',
    7: 'Day 7'
  }

  const normalizeWorkoutMap = (rawWorkout) => {
    const normalized = {}
    ;[1, 2, 3, 4, 5, 6, 7].forEach((day) => {
      const list = rawWorkout?.[day] ?? rawWorkout?.[String(day)]
      normalized[day] = Array.isArray(list) ? list : []
    })
    return normalized
  }

  const normalizeDayNamesMap = (rawNames) => {
    const normalized = {}
    ;[1, 2, 3, 4, 5, 6, 7].forEach((day) => {
      const val = rawNames?.[day] ?? rawNames?.[String(day)]
      normalized[day] = typeof val === 'string' && val.trim() !== '' ? val : `Day ${day}`
    })
    return normalized
  }

  const [workout, setWorkout] = useState(defaultWorkout)
  const [workoutHistory, setWorkoutHistory] = useState([])
  const [dayNames, setDayNames] = useState(defaultDayNames)

  useEffect(() => {
    let isMounted = true
    setIsReadyToSync(false)

    const hydrateUserData = async () => {
      if (!user?.id || isRecoveringPassword) {
        setWorkout(defaultWorkout)
        setWorkoutHistory([])
        setDayNames(defaultDayNames)
        setSelectedDay(null)
        setIsReadyToSync(false)
        return
      }

      const workoutKey = `muscleproject_workout_${user.id}`
      const historyKey = `muscleproject_history_${user.id}`
      const dayNamesKey = `muscleproject_day_names_${user.id}`

      try {
        const cachedNames = localStorage.getItem(dayNamesKey)
        if (cachedNames && isMounted) {
          setDayNames(normalizeDayNamesMap(JSON.parse(cachedNames)))
        }

        const cachedHist = localStorage.getItem(historyKey)
        if (cachedHist && isMounted) {
          setWorkoutHistory(JSON.parse(cachedHist))
        }

        const cachedWorkout = localStorage.getItem(workoutKey)
        if (cachedWorkout && isMounted) {
          setWorkout(normalizeWorkoutMap(JSON.parse(cachedWorkout)))
        }
      } catch (e) {
        console.error('Error reading per-user cache:', e)
      }

      try {
        const cloudData = await fetchUserRoutines(user.id)
        if (isMounted && cloudData) {
          const { routines: cloudRoutines, dayNames: cloudDayNames } = cloudData

          if (cloudRoutines && Object.keys(cloudRoutines).length > 0) {
            const hasAnyExercises = Object.values(cloudRoutines).some(
              (arr) => Array.isArray(arr) && arr.length > 0
            )
            if (hasAnyExercises) {
              setWorkout(normalizeWorkoutMap(cloudRoutines))
            }
          }

          if (cloudDayNames && Object.keys(cloudDayNames).length > 0) {
            setDayNames((prev) =>
              normalizeDayNamesMap({
                ...prev,
                ...cloudDayNames
              })
            )
          }
        }

        const cloudHistory = await fetchUserHistory(user.id)
        if (isMounted && Array.isArray(cloudHistory)) {
          setWorkoutHistory(cloudHistory)
        }
      } catch (err) {
        console.error('Error fetching Supabase routines:', err)
      } finally {
        if (isMounted) {
          setIsReadyToSync(true)
        }
      }
    }

    hydrateUserData()

    return () => {
      isMounted = false
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id || !isReadyToSync) return

    const normalized = normalizeWorkoutMap(workout)
    const normalizedNames = normalizeDayNamesMap(dayNames)
    const workoutKey = `muscleproject_workout_${user.id}`

    try {
      localStorage.setItem(workoutKey, JSON.stringify(normalized))
    } catch (e) {
      console.error('Local workout save failed:', e)
    }

    Object.entries(normalized).forEach(([dayId, exercises]) => {
      saveUserRoutineDay(user.id, dayId, exercises, normalizedNames[dayId])
    })
  }, [workout, dayNames, user?.id, isReadyToSync])

  useEffect(() => {
    if (!user?.id || !isReadyToSync) return
    try {
      localStorage.setItem(`muscleproject_history_${user.id}`, JSON.stringify(workoutHistory))
    } catch (e) {
      console.error('Local history save failed:', e)
    }
  }, [workoutHistory, user?.id, isReadyToSync])

  useEffect(() => {
    if (!user?.id || !isReadyToSync) return
    try {
      localStorage.setItem(`muscleproject_day_names_${user.id}`, JSON.stringify(normalizeDayNamesMap(dayNames)))
    } catch (e) {
      console.error('Local dayNames save failed:', e)
    }
  }, [dayNames, user?.id, isReadyToSync])

  const handleDeleteHistorySession = (sessionId) => {
    setPendingDeleteSessionId(sessionId)
  }

  const handleConfirmDeleteHistorySession = async () => {
    if (!pendingDeleteSessionId) return
    const sessionId = pendingDeleteSessionId
    setPendingDeleteSessionId(null)

    setWorkoutHistory((prev) => prev.filter((item) => item.id !== sessionId))

    if (user?.id) {
      const { error } = await supabase
        .from('workout_history')
        .delete()
        .eq('id', sessionId)
        .eq('user_id', user.id)

      if (error) console.error('Failed to delete workout session from cloud:', error)
    }
  }

  const updateDayName = (day, newName) => {
    setDayNames((prev) => ({
      ...prev,
      [day]: newName.trim() === '' ? `Day ${day}` : newName
    }))
  }

  const [selectedDay, setSelectedDay] = useState(null)
  const [exerciseToAssign, setExerciseToAssign] = useState(null)
  const [routineAddMode, setRoutineAddMode] = useState(false)

  const addExerciseToDay = (exercise, day) => {
    setWorkout((previousWorkout) => {
      const alreadyAdded = previousWorkout[day].some(
        (item) => item.id === exercise.id
      )

      if (alreadyAdded) {
        return {
          ...previousWorkout,
          [day]: previousWorkout[day].filter(
            (item) => item.id !== exercise.id
          )
        }
      }

      return {
        ...previousWorkout,
        [day]: [
          ...previousWorkout[day],
          {
            ...exercise,
            sets: [
              { reps: 0, weight: 0 },
              { reps: 0, weight: 0 },
              { reps: 0, weight: 0 }
            ]
          }
        ]
      }
    })
  }

  const updateExerciseSet = (
    day,
    exerciseId,
    setIndex,
    field,
    value
  ) => {
    setWorkout((previousWorkout) => ({
      ...previousWorkout,
      [day]: previousWorkout[day].map((exercise) => {
        if (exercise.id !== exerciseId) return exercise

        const updatedSets = exercise.sets.map((set, index) => {
          if (index !== setIndex) return set
          return {
            ...set,
            [field]: value
          }
        })

        return {
          ...exercise,
          sets: updatedSets
        }
      })
    }))
  }

  const addExerciseSet = (day, exerciseId) => {
    setWorkout((previousWorkout) => ({
      ...previousWorkout,
      [day]: previousWorkout[day].map((exercise) => {
        if (exercise.id !== exerciseId) return exercise
        if (exercise.sets.length >= 4) return exercise

        const lastSet = exercise.sets[exercise.sets.length - 1]
        const newSet = lastSet
          ? { reps: lastSet.reps, weight: lastSet.weight }
          : { reps: 10, weight: 0 }

        return {
          ...exercise,
          sets: [...exercise.sets, newSet]
        }
      })
    }))
  }

  const removeExerciseSet = (day, exerciseId, setIndex) => {
    setWorkout((previousWorkout) => ({
      ...previousWorkout,
      [day]: previousWorkout[day].map((exercise) => {
        if (exercise.id !== exerciseId) return exercise
        if (exercise.sets.length <= 1) return exercise

        return {
          ...exercise,
          sets: exercise.sets.filter((_, index) => index !== setIndex)
        }
      })
    }))
  }

  const clearDayRoutine = (day) => {
    setWorkout((previousWorkout) => ({
      ...previousWorkout,
      [day]: []
    }))
  }

  const copyDayRoutine = (fromDay, toDay) => {
    setWorkout((previousWorkout) => {
      const clonedExercises = JSON.parse(JSON.stringify(previousWorkout[fromDay]))
      return {
        ...previousWorkout,
        [toDay]: clonedExercises
      }
    })
  }

  const removeExercise = (exerciseId) => {
    setWorkout((previousWorkout) => {
      const updatedWorkout = {}
      Object.keys(previousWorkout).forEach((day) => {
        updatedWorkout[day] = previousWorkout[day].filter(
          (exercise) => exercise.id !== exerciseId
        )
      })
      return updatedWorkout
    })
  }

  const isExerciseAdded = (exerciseId) => {
    return Object.values(workout).some((dayExercises) =>
      dayExercises.some((exercise) => exercise.id === exerciseId)
    )
  }

  const openExerciseAssignment = (exercise) => {
    setExerciseToAssign(exercise)
  }

  const closeExerciseAssignment = () => {
    setExerciseToAssign(null)
  }

  const handleRoutineAddExercise = () => {
    setRoutineSnapshot(structuredClone(workout))
    setRoutineAddMode(true)
    setActiveSection('selector')
  }

  const handleCancelRoutineAdd = () => {
    if (routineSnapshot) {
      setWorkout(routineSnapshot)
      setRoutineSnapshot(null)
    }
    setRoutineAddMode(false)
    setActiveSection('routine')
  }

  const handleDoneRoutineAdd = () => {
    setRoutineSnapshot(null)
    setRoutineAddMode(false)
    setActiveSection('routine')
  }

  const handleExerciseFromRoutine = (exercise) => {
    if (selectedDay !== null) {
      addExerciseToDay(exercise, selectedDay)
    }
  }

  const handleStartWorkout = (dayNumber, dayName, exercises) => {
    const preparedExercises = exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({
        ...s,
        targetReps: s.reps,
        targetWeight: s.weight,
        completed: false
      }))
    }))

    const session = {
      dayNumber,
      dayName,
      startTime: new Date().toISOString(),
      exercises: structuredClone(preparedExercises)
    }

    setActiveWorkout(session)
  }

  const handleCancelWorkout = () => {
    setShowCancelWorkoutModal(true)
  }

  const handleConfirmCancelWorkout = () => {
    setShowCancelWorkoutModal(false)
    setActiveWorkout(null)
  }

  const handleFinishWorkout = async (completedSession) => {
    const endTime = new Date()
    const startTime = new Date(completedSession.startTime)
    const durationMinutes = Math.max(1, Math.round((endTime - startTime) / 60000))

    let totalSetsCount = 0
    let completedSetsCount = 0
    let targetsHitCount = 0
    const musclesSet = new Set()

    completedSession.exercises.forEach((ex) => {
      const hasCompletedAtLeastOneSet = ex.sets?.some(
        (set) => set.completed && Number(set.reps) > 0
      )

      if (hasCompletedAtLeastOneSet && ex.muscle) {
        musclesSet.add(ex.muscle.toLowerCase())
      }

      ex.sets.forEach((set) => {
        totalSetsCount += 1
        if (set.completed) {
          completedSetsCount += 1
          if (Number(set.reps) >= Number(set.targetReps)) {
            targetsHitCount += 1
          }
        }
      })
    })

    const sessionPayload = {
      dayNumber: completedSession.dayNumber,
      dayName: completedSession.dayName,
      date: endTime.toISOString(),
      durationMinutes,
      totalSets: totalSetsCount,
      completedSets: completedSetsCount,
      targetsHit: targetsHitCount,
      muscles: Array.from(musclesSet),
      exercises: completedSession.exercises
    }

    if (user?.id) {
      const savedRecord = await logCompletedWorkout(user.id, sessionPayload)
      if (savedRecord) {
        const newHistoryEntry = {
          ...savedRecord.workout_data,
          id: savedRecord.id,
          timestamp: savedRecord.completed_at
        }
        setWorkoutHistory((prevHistory) => [newHistoryEntry, ...prevHistory])
      }
    } else {
      const fallbackEntry = {
        id: `session-${Date.now()}`,
        ...sessionPayload
      }
      setWorkoutHistory((prevHistory) => [fallbackEntry, ...prevHistory])
    }

    setActiveWorkout(null)
    setShowCancelWorkoutModal(false)
    setWorkoutSummaryModal({
      durationMinutes,
      completedSets: completedSetsCount,
      totalSets: totalSetsCount,
      targetsHit: targetsHitCount
    })
  }

    const resetPasswordModal = showResetPasswordModal ? (
      <div
        className="assignment-panel"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '16px'
        }}
      >
        <form
          onSubmit={handleSaveNewPassword}
          className="assignment-content"
          style={{
            background: '#ffffff',
            color: '#111111',
            border: '1px solid #dddddd',
            borderRadius: '14px',
            padding: '24px',
            maxWidth: '400px',
            width: '100%',
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.2)'
          }}
        >
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800, color: '#111111' }}>
            Set New Password
          </h3>
          <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#555555' }}>
            Enter a new password for your MuscleProject account.
          </p>

          {resetStatus.error && (
            <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#dc2626' }}>
              {resetStatus.error}
            </p>
          )}

          <input
            type="password"
            autoFocus
            required
            minLength={6}
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #cccccc',
              background: '#ffffff',
              color: '#111111',
              fontSize: '14px',
              marginBottom: '18px',
              outline: 'none'
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={handleCancelResetPassword}
              style={{
                background: '#ffffff',
                color: '#111111',
                border: '1px solid #cccccc',
                borderRadius: '8px',
                padding: '9px 16px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetStatus.loading}
              style={{
                background: '#111111',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '9px 18px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {resetStatus.loading ? 'Saving...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    ) : null

  if (activeWorkout) {
    return (
      <>
        <ActiveWorkout
          activeWorkout={activeWorkout}
          onCancelWorkout={handleCancelWorkout}
          onFinishWorkout={handleFinishWorkout}
        />

        {showCancelWorkoutModal && (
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
                background: 'var(--app-card-bg, #ffffff)',
                color: 'var(--app-text, #0f172a)',
                border: '1px solid var(--app-card-border, #e2e8f0)',
                borderRadius: '14px',
                padding: '24px',
                maxWidth: '420px',
                width: '100%'
              }}
            >
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800 }}>
                Discard Workout?
              </h3>
              <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted, #64748b)' }}>
                Are you sure you want to discard this workout? Progress will not be saved.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCancelWorkoutModal(false)}
                  style={{
                    background: 'transparent',
                    color: 'inherit',
                    border: '1px solid var(--app-card-border, #cbd5e1)',
                    borderRadius: '8px',
                    padding: '9px 16px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Keep Working Out
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancelWorkout}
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
                  Discard
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  if (!user || isRecoveringPassword) {
    return (
      <>
        <LandingPage onOpenAuth={handleOpenAuth} />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialRegister={authInitialRegister}
        />
        {resetPasswordModal}
      </>
    )
  }

  const effectiveSection =
    isMobile && (activeSection === null || activeSection === 'analytics' || activeSection === 'splits')
      ? 'routine'
      : activeSection

  const visibleHistorySessions = workoutHistory.slice(0, MAX_VISIBLE_HISTORY)

  return (
    <div className="app" data-theme={theme}>
      <div className="app-topbar">
        <div className="app-brand-group">
          <h1
            className="title"
            onClick={() => {
              setActiveSection(isMobile ? 'routine' : null)
              setRoutineAddMode(false)
            }}
            style={{ cursor: 'pointer', userSelect: 'none' }}
            title={isMobile ? 'Go to Routine' : 'Back to Dashboard'}
          >
            MuscleProject
          </h1>
          {!isMobile && <p className="subtitle">Your personal workout tracker</p>}
        </div>

        <div className="app-utility-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title="Toggle Light/Dark Workspace"
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>

          {user ? (
            <button
              type="button"
              className="logout-btn"
              onClick={() => setShowLogoutModal(true)}
              title={user.email}
            >
              {isMobile ? 'Log Out' : `Log Out (${user.email.split('@')[0]})`}
            </button>
          ) : (
            <button
              type="button"
              className="logout-btn"
              onClick={() => setAuthModalOpen(true)}
            >
              Log In
            </button>
          )}
        </div>
      </div>

      <div className="section-navigation">
        <button
          className={effectiveSection === 'selector' ? 'active-section' : ''}
          onClick={() => handleNavClick('selector')}
        >
          Exercise Selector
        </button>

        <button
          className={effectiveSection === 'routine' ? 'active-section' : ''}
          onClick={() => handleNavClick('routine')}
        >
          Routine
        </button>

        <button
          className={effectiveSection === 'history' ? 'active-section' : ''}
          onClick={() => handleNavClick('history')}
        >
          History
        </button>

        {!isMobile && (
          <>
            <button
              className={effectiveSection === 'analytics' ? 'active-section' : ''}
              onClick={() => handleNavClick('analytics')}
            >
              Analytics
            </button>

            <button
              className={effectiveSection === 'splits' ? 'active-section' : ''}
              onClick={() => handleNavClick('splits')}
            >
              Splits
            </button>
          </>
        )}
      </div>

      {!isMobile && effectiveSection === null && (
        <section className="dashboard-section">
          <MuscleHeatmap
            history={workoutHistory}
            onSelectMuscle={handleMuscleSelectFromModel}
          />
        </section>
      )}

      {effectiveSection === 'selector' && (
        <section className="exercise-selector-section">
          <h2>Exercise Selector</h2>

          {routineAddMode && selectedDay !== null && (
            <div className="routine-add-message">
              <strong>Add Exercise to {dayNames[selectedDay] || `Day ${selectedDay}`}</strong>
              <div className="routine-add-actions">
                <button
                  type="button"
                  className="btn-routine-done"
                  onClick={handleDoneRoutineAdd}
                >
                  Done
                </button>
                <button
                  type="button"
                  className="btn-routine-cancel"
                  onClick={handleCancelRoutineAdd}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <MuscleFilter
            selectedMuscle={selectedMuscle}
            setSelectedMuscle={setSelectedMuscle}
            selectedSubGroup={selectedSubGroup}
            setSelectedSubGroup={setSelectedSubGroup}
          />

          <ExerciseList
            selectedMuscle={selectedMuscle}
            selectedSubGroup={selectedSubGroup}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            addExerciseToDay={addExerciseToDay}
            removeExercise={removeExercise}
            workout={workout}
            isExerciseAdded={isExerciseAdded}
            openExerciseAssignment={openExerciseAssignment}
            routineAddMode={routineAddMode}
            handleExerciseFromRoutine={handleExerciseFromRoutine}
            selectedDay={selectedDay}
            dayNames={dayNames}
          />

          {exerciseToAssign !== null && !routineAddMode && (
            <div className="assignment-panel">
              <div className="assignment-content">
                <h3>Add {exerciseToAssign.name}</h3>
                <p>Select the days for this exercise.</p>

                <div className="assignment-days">
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                    const assigned = workout[day].some(
                      (exercise) => exercise.id === exerciseToAssign.id
                    )

                    return (
                      <button
                        key={day}
                        className={assigned ? 'assigned-day' : ''}
                        onClick={() =>
                          addExerciseToDay(exerciseToAssign, day)
                        }
                      >
                        {dayNames[day] || `Day ${day}`}
                        {assigned && ' ✓'}
                      </button>
                    )
                  })}
                </div>

                <button
                  className="close-assignment"
                  onClick={closeExerciseAssignment}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {effectiveSection === 'routine' && (
        <Routine
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          workout={workout}
          addExerciseToDay={addExerciseToDay}
          handleRoutineAddExercise={handleRoutineAddExercise}
          updateExerciseSet={updateExerciseSet}
          addExerciseSet={addExerciseSet}
          removeExerciseSet={removeExerciseSet}
          clearDayRoutine={clearDayRoutine}
          copyDayRoutine={copyDayRoutine}
          dayNames={dayNames}
          updateDayName={updateDayName}
          onStartWorkout={handleStartWorkout}
          reorderDayExercises={reorderDayExercises}
          isMobile={isMobile}
        />
      )}

      {effectiveSection === 'history' && (
        <WorkoutHistory
          history={visibleHistorySessions}
          onDeleteSession={handleDeleteHistorySession}
        />
      )}

      {!isMobile && effectiveSection === 'analytics' && (
        <Analytics
          history={workoutHistory}
          workout={workout}
          targetMuscle={targetAnalyticsMuscle}
          showBackToModel={fromModelDrilldown}
          onBackToModel={handleBackToModel}
        />
      )}

      {!isMobile && effectiveSection === 'splits' && (
        <SplitsSection
          workout={workout}
          setWorkout={setWorkout}
          setDayNames={setDayNames}
          setActiveSection={setActiveSection}
        />
      )}

      {showLogoutModal && (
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
              maxWidth: '400px',
              width: '100%'
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800 }}>
              Log Out?
            </h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Are you sure you want to log out of your account?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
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
                onClick={handleSignOut}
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
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDeleteSessionId !== null && (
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
              Delete Workout Record?
            </h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Are you sure you want to delete this workout record?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setPendingDeleteSessionId(null)}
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
                onClick={handleConfirmDeleteHistorySession}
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {workoutSummaryModal && (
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
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 800 }}>
              Workout Logged!
            </h3>
            <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Duration: <strong style={{ color: 'var(--app-text)' }}>{workoutSummaryModal.durationMinutes} min</strong>
            </p>
            <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Sets Completed: <strong style={{ color: 'var(--app-text)' }}>{workoutSummaryModal.completedSets} / {workoutSummaryModal.totalSets}</strong>
            </p>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--app-text-muted)' }}>
              Targets Hit or Exceeded: <strong style={{ color: 'var(--app-text)' }}>{workoutSummaryModal.targetsHit}</strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setWorkoutSummaryModal(null)}
                style={{
                  background: 'var(--app-nav-active-bg)',
                  color: 'var(--app-nav-active-text)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App