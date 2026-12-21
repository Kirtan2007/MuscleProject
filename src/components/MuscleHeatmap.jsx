import React, { useState, useMemo, useRef, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import ModelMannequin from './ModelMannequin'

const RECOVERY_COLORS = {
  recovering: '#ef4444',
  rebuilding: '#eab308',
  fresh: '#22c55e',
}

function IdleOrbitReset({ controlsRef, defaultZ, idleDelayMs = 2200, isPaused = false }) {
  const lastInteractionRef = useRef(Date.now())
  const pauseUntilRef = useRef(0)
  const isReturningRef = useRef(false)
  const targetLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), [])
  const currentSpherical = useMemo(() => new THREE.Spherical(), [])
  const offset = useMemo(() => new THREE.Vector3(), [])

  const targetRadius = defaultZ
  const targetPhi = Math.PI / 2
  const targetTheta = 0

  useEffect(() => {
    if (isPaused) {
      pauseUntilRef.current = Date.now() + 800
      lastInteractionRef.current = Date.now()
      isReturningRef.current = false
    }
  }, [isPaused])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    const markInteracted = () => {
      lastInteractionRef.current = Date.now()
      isReturningRef.current = false
    }

    const domElement = controls.domElement
    controls.addEventListener('start', markInteracted)
    domElement?.addEventListener('pointerdown', markInteracted, { passive: true })
    domElement?.addEventListener('wheel', markInteracted, { passive: true })
    domElement?.addEventListener('touchstart', markInteracted, { passive: true })

    return () => {
      controls.removeEventListener('start', markInteracted)
      domElement?.removeEventListener('pointerdown', markInteracted)
      domElement?.removeEventListener('wheel', markInteracted)
      domElement?.removeEventListener('touchstart', markInteracted)
    }
  }, [controlsRef])

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    const now = Date.now()
    if (isPaused || now < pauseUntilRef.current) {
      isReturningRef.current = false
      return
    }

    if (now - lastInteractionRef.current >= idleDelayMs) {
      isReturningRef.current = true
    }
    if (!isReturningRef.current) return

    const lerpAlpha = 1 - Math.exp(-Math.min(delta, 0.05) * 3.5)
    controls.target.lerp(targetLookAt, lerpAlpha)

    offset.copy(camera.position).sub(controls.target)
    currentSpherical.setFromVector3(offset)

    let deltaTheta = targetTheta - currentSpherical.theta
    while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2
    while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2

    currentSpherical.theta += deltaTheta * lerpAlpha
    currentSpherical.phi += (targetPhi - currentSpherical.phi) * lerpAlpha
    currentSpherical.radius += (targetRadius - currentSpherical.radius) * lerpAlpha

    offset.setFromSpherical(currentSpherical)
    camera.position.copy(controls.target).add(offset)
    controls.update()

    const closeEnough =
      Math.abs(deltaTheta) < 0.002 &&
      Math.abs(targetPhi - currentSpherical.phi) < 0.002 &&
      Math.abs(targetRadius - currentSpherical.radius) < 0.004 &&
      controls.target.distanceTo(targetLookAt) < 0.004

    if (closeEnough) {
      currentSpherical.set(targetRadius, targetPhi, targetTheta)
      offset.setFromSpherical(currentSpherical)
      controls.target.copy(targetLookAt)
      camera.position.copy(targetLookAt).add(offset)
      controls.update()
      isReturningRef.current = false
    }
  })

  return null
}

export default function MuscleHeatmap({ history = [], onSelectMuscle, showcaseMode = false }) {
  const [hoveredMuscle, setHoveredMuscle] = useState(null)
  const [contextLost, setContextLost] = useState(false)
  const contextListenersRef = useRef(null)
  const controlsRef = useRef(null)
  const defaultZ = showcaseMode ? 2.35 : 2.1

  useEffect(() => {
    return () => {
      if (contextListenersRef.current) {
        const { canvas, onLost, onRestored } = contextListenersRef.current
        canvas.removeEventListener('webglcontextlost', onLost)
        canvas.removeEventListener('webglcontextrestored', onRestored)
        contextListenersRef.current = null
      }
    }
  }, [])

  const recoveryStatus = useMemo(() => {
    if (showcaseMode) return {}

    const now = new Date().getTime()
    const muscleLastTrained = {
      chest: null,
      shoulders: null,
      abs: null,
      biceps: null,
      triceps: null,
      forearms: null,
      back: null,
      lats: null,
      quads: null,
      hamstrings: null,
      glutes: null,
      calves: null,
    }

    for (const session of history) {
      const sessionDate = new Date(session.date || session.completedAt || session.timestamp).getTime()
      if (isNaN(sessionDate)) continue

      const trainedMuscles = new Set()

      if (session.muscles && Array.isArray(session.muscles) && session.muscles.length > 0) {
        session.muscles.forEach((m) => trainedMuscles.add(m.toLowerCase()))
      } else if (session.exercises && Array.isArray(session.exercises)) {
        session.exercises.forEach((ex) => {
          const hasFinishedSet = ex.sets?.some((s) => s.completed && Number(s.reps) > 0)
          if (hasFinishedSet) {
            if (ex.muscle) trainedMuscles.add(ex.muscle.toLowerCase())
            if (ex.subGroup) trainedMuscles.add(ex.subGroup.toLowerCase())
          }
        })
      }

      trainedMuscles.forEach((rawMuscle) => {
        const m = rawMuscle.toLowerCase()

        if (m === 'core' || m === 'abs') {
          if (!muscleLastTrained.abs) muscleLastTrained.abs = sessionDate
        }
        if (m === 'chest') {
          if (!muscleLastTrained.chest) muscleLastTrained.chest = sessionDate
        }
        if (m === 'shoulders') {
          if (!muscleLastTrained.shoulders) muscleLastTrained.shoulders = sessionDate
        }
        if (m === 'arms') {
          if (!muscleLastTrained.biceps) muscleLastTrained.biceps = sessionDate
          if (!muscleLastTrained.triceps) muscleLastTrained.triceps = sessionDate
          if (!muscleLastTrained.forearms) muscleLastTrained.forearms = sessionDate
        } else if (m === 'biceps') {
          if (!muscleLastTrained.biceps) muscleLastTrained.biceps = sessionDate
        } else if (m === 'triceps') {
          if (!muscleLastTrained.triceps) muscleLastTrained.triceps = sessionDate
        } else if (m === 'forearms') {
          if (!muscleLastTrained.forearms) muscleLastTrained.forearms = sessionDate
        }
        if (m === 'back') {
          if (!muscleLastTrained.back) muscleLastTrained.back = sessionDate
          if (!muscleLastTrained.lats) muscleLastTrained.lats = sessionDate
        } else if (m === 'lats') {
          if (!muscleLastTrained.lats) muscleLastTrained.lats = sessionDate
        }
        if (m === 'legs') {
          if (!muscleLastTrained.quads) muscleLastTrained.quads = sessionDate
          if (!muscleLastTrained.hamstrings) muscleLastTrained.hamstrings = sessionDate
          if (!muscleLastTrained.glutes) muscleLastTrained.glutes = sessionDate
          if (!muscleLastTrained.calves) muscleLastTrained.calves = sessionDate
        } else if (m === 'quads') {
          if (!muscleLastTrained.quads) muscleLastTrained.quads = sessionDate
        } else if (m === 'hamstrings') {
          if (!muscleLastTrained.hamstrings) muscleLastTrained.hamstrings = sessionDate
        } else if (m === 'glutes') {
          if (!muscleLastTrained.glutes) muscleLastTrained.glutes = sessionDate
        } else if (m === 'calves') {
          if (!muscleLastTrained.calves) muscleLastTrained.calves = sessionDate
        }
      })
    }

    const result = {}
    Object.keys(muscleLastTrained).forEach((muscle) => {
      const lastTime = muscleLastTrained[muscle]
      if (!lastTime) {
        result[muscle] = { hours: null, status: 'fresh', color: RECOVERY_COLORS.fresh }
        return
      }

      const diffHours = Math.max(0, (now - lastTime) / (1000 * 60 * 60))
      if (diffHours < 24) {
        result[muscle] = { hours: Math.round(diffHours), status: 'recovering', color: RECOVERY_COLORS.recovering }
      } else if (diffHours < 48) {
        result[muscle] = { hours: Math.round(diffHours), status: 'rebuilding', color: RECOVERY_COLORS.rebuilding }
      } else {
        result[muscle] = { hours: Math.round(diffHours), status: 'fresh', color: RECOVERY_COLORS.fresh }
      }
    })

    return result
  }, [history, showcaseMode])

  return (
    <div className="floating-recovery-wrapper">
      <div className="canvas-frameless-container" style={{ position: 'relative' }}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, defaultZ], fov: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'default' }}
          style={{ width: '100%', height: showcaseMode ? '720px' : '700px', background: 'transparent' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement
            if (contextListenersRef.current) {
              const prev = contextListenersRef.current
              prev.canvas.removeEventListener('webglcontextlost', prev.onLost)
              prev.canvas.removeEventListener('webglcontextrestored', prev.onRestored)
            }
            const onLost = (e) => {
              e.preventDefault()
              setContextLost(true)
            }
            const onRestored = () => {
              setContextLost(false)
            }
            canvas.addEventListener('webglcontextlost', onLost, false)
            canvas.addEventListener('webglcontextrestored', onRestored, false)
            contextListenersRef.current = { canvas, onLost, onRestored }
          }}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[4, 6, 4]} intensity={2.2} />
          <directionalLight position={[-4, 3, -3]} intensity={1.4} color="#94a3b8" />
          <pointLight position={[0, -2, 2]} intensity={0.5} />

          <Suspense fallback={null}>
            <ModelMannequin
              recoveryStatus={recoveryStatus}
              hoveredMuscle={hoveredMuscle}
              onHoverMuscle={setHoveredMuscle}
              onSelectMuscle={onSelectMuscle}
              showcaseMode={showcaseMode}
              modelScale={0.09}
            />
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            target={[0, 0, 0]}
            enableDamping
            dampingFactor={0.08}
            enablePan={false}
            enableZoom={true}
            minDistance={1.4}
            maxDistance={3.5}
            autoRotate={false}
          />

          <IdleOrbitReset
            controlsRef={controlsRef}
            defaultZ={defaultZ}
            idleDelayMs={showcaseMode ? 2200 : 4500}
            isPaused={Boolean(hoveredMuscle)}
          />
        </Canvas>

        {contextLost && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              fontSize: '13px',
              opacity: 0.85,
            }}
          >
            Restoring 3D graphics context...
          </div>
        )}
      </div>

      {!showcaseMode && (
        <div className="centered-legend-badge">
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: RECOVERY_COLORS.recovering }} />
            <span>0 – 24h (Fatigued)</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: RECOVERY_COLORS.rebuilding }} />
            <span>24 – 48h (Rebuilding)</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: RECOVERY_COLORS.fresh }} />
            <span>48h+ (Recovered)</span>
          </div>
        </div>
      )}
    </div>
  )
}
