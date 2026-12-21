import React, { useRef, useState, useEffect, useMemo } from 'react'
import { useGLTF, Center, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ANTERIOR_BEACONS = [
  { key: 'chest-l', id: 'chest', label: 'Chest', pos: [-0.075, 0.435, 0.112], glowScale: [1.65, 1.05, 0.45] },
  { key: 'chest-r', id: 'chest', label: 'Chest', pos: [0.075, 0.435, 0.112], glowScale: [1.65, 1.05, 0.45] },
  { key: 'delt-l', id: 'shoulders', label: 'Shoulder', pos: [-0.170, 0.444, 0.065], glowScale: [1.25, 1.25, 0.5] },
  { key: 'delt-r', id: 'shoulders', label: 'Shoulder', pos: [0.170, 0.444, 0.065], glowScale: [1.25, 1.25, 0.5] },
  { key: 'abs', id: 'abs', label: 'Abs (Core)', pos: [0, 0.220, 0.118], glowScale: [1.35, 1.9, 0.45] },
  { key: 'bicep-l', id: 'biceps', label: 'Bicep', pos: [-0.224, 0.325, 0.055], glowScale: [0.95, 1.65, 0.45] },
  { key: 'bicep-r', id: 'biceps', label: 'Bicep', pos: [0.224, 0.325, 0.055], glowScale: [0.95, 1.65, 0.45] },
  { key: 'forearm-l', id: 'forearms', label: 'Forearm', pos: [-0.310, 0.205, 0.052], glowScale: [0.85, 1.55, 0.45] },
  { key: 'forearm-r', id: 'forearms', label: 'Forearm', pos: [0.310, 0.205, 0.052], glowScale: [0.85, 1.55, 0.45] },
  { key: 'quad-l', id: 'quads', label: 'Quad', pos: [-0.102, -0.120, 0.088], glowScale: [1.15, 2.15, 0.45] },
  { key: 'quad-r', id: 'quads', label: 'Quad', pos: [0.102, -0.120, 0.088], glowScale: [1.15, 2.15, 0.45] },
]

const POSTERIOR_BEACONS = [
  { key: 'back-upper', id: 'back', label: 'Upper Back', pos: [0, 0.460, -0.130], glowScale: [2.1, 1.25, 0.45] },
  { key: 'lat-l', id: 'lats', label: 'Lat', pos: [-0.095, 0.320, -0.102], glowScale: [1.4, 1.8, 0.45] },
  { key: 'lat-r', id: 'lats', label: 'Lat', pos: [0.095, 0.320, -0.102], glowScale: [1.4, 1.8, 0.45] },
  { key: 'rdelt-l', id: 'shoulders', label: 'Rear Delt', pos: [-0.170, 0.440, -0.098], glowScale: [1.2, 1.2, 0.5] },
  { key: 'rdelt-r', id: 'shoulders', label: 'Rear Delt', pos: [0.170, 0.440, -0.098], glowScale: [1.2, 1.2, 0.5] },
  { key: 'tricep-l', id: 'triceps', label: 'Tricep', pos: [-0.224, 0.355, -0.065], glowScale: [0.95, 1.65, 0.45] },
  { key: 'tricep-r', id: 'triceps', label: 'Tricep', pos: [0.224, 0.355, -0.065], glowScale: [0.95, 1.65, 0.45] },
  { key: 'glute-l', id: 'glutes', label: 'Glute', pos: [-0.085, 0.050, -0.115], glowScale: [1.45, 1.3, 0.45] },
  { key: 'glute-r', id: 'glutes', label: 'Glute', pos: [0.085, 0.050, -0.115], glowScale: [1.45, 1.3, 0.45] },
  { key: 'ham-l', id: 'hamstrings', label: 'Hamstring', pos: [-0.102, -0.145, -0.088], glowScale: [1.15, 2.0, 0.45] },
  { key: 'ham-r', id: 'hamstrings', label: 'Hamstring', pos: [0.102, -0.145, -0.088], glowScale: [1.15, 2.0, 0.45] },
  { key: 'calf-l', id: 'calves', label: 'Calf', pos: [-0.108, -0.440, -0.125], glowScale: [1.0, 1.75, 0.45] },
  { key: 'calf-r', id: 'calves', label: 'Calf', pos: [0.108, -0.440, -0.125], glowScale: [1.0, 1.75, 0.45] },
]

function createSoftGlowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const half = size / 2

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)')
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.34)')
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.09)')
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function SensorNode({ beacon, status, onHover, isHovered, onSelect, glowTexture }) {
  const color = status?.color || '#22c55e'
  const haloRef = useRef()
  const rippleRef = useRef()
  const selectTimeoutRef = useRef(null)
  const [isRippling, setIsRippling] = useState(false)
  const [sx, sy] = beacon.glowScale || [1.2, 1.2, 0.45]

  useEffect(() => {
    return () => {
      if (selectTimeoutRef.current) clearTimeout(selectTimeoutRef.current)
    }
  }, [])

  useFrame(({ camera }, delta) => {
    if (haloRef.current) {
      haloRef.current.quaternion.copy(camera.quaternion)
      const pulse = 1 + Math.sin(performance.now() * 0.0022) * 0.04
      haloRef.current.scale.set(0.095 * sx * pulse, 0.095 * sy * pulse, 1)
    }

    if (isRippling && rippleRef.current) {
      rippleRef.current.scale.x += delta * 6.5
      rippleRef.current.scale.y += delta * 6.5
      if (rippleRef.current.material.opacity > 0) {
        rippleRef.current.material.opacity = Math.max(0, rippleRef.current.material.opacity - delta * 3.8)
      }
    }
  })

  const triggerClick = () => {
    setIsRippling(true)
    if (selectTimeoutRef.current) clearTimeout(selectTimeoutRef.current)
    selectTimeoutRef.current = setTimeout(() => {
      if (onSelect) onSelect(beacon.id)
    }, 140)
  }

  return (
    <group position={beacon.pos}>
      {/* Soft diffused muscle-shaped aura (non-blocking for hover/orbit) */}
      <mesh ref={haloRef} raycast={() => null} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTexture}
          color={color}
          transparent
          opacity={isHovered ? 0.72 : 0.36}
          depthWrite={false}
          blending={THREE.NormalBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Low-opacity core hit target so hovering & clicking remain reliable */}
      <mesh
        cursor="pointer"
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(beacon.key)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          onHover(null)
        }}
        onClick={(e) => {
          e.stopPropagation()
          triggerClick()
        }}
      >
        <sphereGeometry args={[0.014, 14, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isHovered ? 1.4 : 0.45}
          transparent
          opacity={isHovered ? 0.55 : 0.18}
          depthWrite={false}
          roughness={0.35}
        />
      </mesh>

      {isRippling && (
        <mesh ref={rippleRef} raycast={() => null}>
          <ringGeometry args={[0.018, 0.025, 24]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.75}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {isHovered && (
        <Html distanceFactor={2.0} position={[0.05, 0.02, 0]} style={{ pointerEvents: 'auto' }}>
          <div
            className="hover-muscle-card"
            style={{
              borderColor: color,
              cursor: 'pointer',
              userSelect: 'none'
            }}
            onPointerEnter={() => onHover(beacon.key)}
            onPointerLeave={() => onHover(null)}
            onClick={(e) => {
              e.stopPropagation()
              triggerClick()
            }}
          >
            <div className="hover-card-header">
              <span className="hover-card-title">{beacon.label.toUpperCase()}</span>
              <span className="hover-card-badge" style={{ color: color }}>
                {status?.status ? status.status.toUpperCase() : 'RECOVERED'}
              </span>
            </div>
            <div className="hover-card-body">
              <span>{status?.hours != null ? `Trained ${status.hours}h ago` : '100% Ready (No Fatigue)'}</span>
            </div>
            <div style={{ marginTop: '6px', fontSize: '10px', color: '#10b981', fontWeight: 600 }}>
              View Analytics →
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

export default function ModelMannequin({
  recoveryStatus = {},
  hoveredMuscle,
  onHoverMuscle,
  onSelectMuscle,
  showcaseMode = false,
  modelScale = 0.09
}) {
  const { scene } = useGLTF('/models/mannequin.glb')
  const groupRef = useRef()
  const [isFrontFacing, setIsFrontFacing] = useState(true)

  const glowTexture = useMemo(() => createSoftGlowTexture(), [])

  const mannequinMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#475569'),
        roughness: 0.38,
        metalness: 0.25,
      }),
    []
  )

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.material = mannequinMaterial
      }
    })
  }, [scene, mannequinMaterial])

  useEffect(() => {
    return () => {
      mannequinMaterial.dispose()
      glowTexture.dispose()
    }
  }, [mannequinMaterial, glowTexture])

  useFrame(({ camera }) => {
    const z = camera.position.z
    let nextFront = isFrontFacing
    if (z > 0.08) nextFront = true
    else if (z < -0.08) nextFront = false

    if (nextFront !== isFrontFacing) {
      setIsFrontFacing(nextFront)
    }
  })

  const visibleBeacons = isFrontFacing ? ANTERIOR_BEACONS : POSTERIOR_BEACONS

  return (
    <group ref={groupRef}>
      <Center>
        <primitive
          object={scene}
          scale={modelScale}
          rotation={[0, Math.PI, 0]}
        />
      </Center>

      {!showcaseMode && visibleBeacons.map((b) => (
        <SensorNode
          key={b.key}
          beacon={b}
          status={recoveryStatus[b.id]}
          isHovered={hoveredMuscle === b.key}
          onHover={onHoverMuscle}
          onSelect={onSelectMuscle}
          glowTexture={glowTexture}
        />
      ))}
    </group>
  )
}

useGLTF.preload('/models/mannequin.glb')