import { useEffect, useRef, useState } from 'react'
import MuscleHeatmap from './MuscleHeatmap'
import styles from './LandingPage.module.css'

const dailyQuotes = [
  "Discipline is choosing between what you want now and what you want most.",
  "The body achieves what the mind believes.",
  "Pain is temporary. Pride lasts forever.",
  "Small daily improvements over time lead to stunning results.",
  "Your only limit is you. Push past it today.",
  "Strength does not come from physical capacity. It comes from an indomitable will."
]

const featureBlocks = [
  {
    title: 'Exercise Selector',
    description: 'Browse exercises by muscle group and sub-group, search movements, and assign them to training days.'
  },
  {
    title: '7-Day Routine Builder',
    description: 'Organize custom day routines, rename days, adjust sets, reps, and weights, and copy or clear days.'
  },
  {
    title: 'Active Workout Logger',
    description: 'Log sets and check off targets during sessions with elapsed tracking and automatic history saving.'
  },
  {
    title: '3D Muscle Recovery Heatmap',
    description: 'Inspect muscle groups on an interactive 3D model and see recovery status once logged in.'
  },
  {
    title: 'Workout History & Analytics',
    description: 'Review completed sessions, activity heatmaps, progression graphs, and muscle volume balance.'
  },
  {
    title: 'Training Splits & Cloud Sync',
    description: 'Apply structured training splits and sync routines and workout logs across devices with your account.'
  }
]

function LandingPage({ onOpenAuth }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [hasInteractedWithModel, setHasInteractedWithModel] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  )
  const containerRef = useRef(null)
  const stageRef = useRef(null)
  const dragStartX = useRef(null)
  const didDrag = useRef(false)
  const wheelAccumX = useRef(0)
  const wheelCooldownUntil = useRef(0)

  const todayQuote = dailyQuotes[new Date().getDate() % dailyQuotes.length]
  const totalFeatures = featureBlocks.length

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handleChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [])

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalFeatures) % totalFeatures)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalFeatures)
  }

  useEffect(() => {
    if (isMobile) return
    const stageEl = stageRef.current
    if (!stageEl) return

    const onWheel = (e) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2
      if (!isHorizontal) return

      e.preventDefault()

      const now = Date.now()
      if (now < wheelCooldownUntil.current) {
        wheelAccumX.current = 0
        return
      }

      if (
        (wheelAccumX.current > 0 && e.deltaX < 0) ||
        (wheelAccumX.current < 0 && e.deltaX > 0)
      ) {
        wheelAccumX.current = 0
      }

      wheelAccumX.current += e.deltaX

      if (Math.abs(wheelAccumX.current) >= 65) {
        if (wheelAccumX.current > 0) goNext()
        else goPrev()
        wheelAccumX.current = 0
        wheelCooldownUntil.current = now + 240
      }
    }

    stageEl.addEventListener('wheel', onWheel, { passive: false })
    return () => stageEl.removeEventListener('wheel', onWheel)
  }, [totalFeatures, isMobile])

  const handleContainerPointerMove = (e) => {
    if (isMobile) return
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()

    const spotRadiusPx = 120
    const spotStrength = 1
    const dotSizePx = '2.7px'
    const dotAlpha = 0.92
    const dotSpacingPx = 16

    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
    el.style.setProperty('--spot-opacity', String(spotStrength))
    el.style.setProperty('--spot-radius', `${spotRadiusPx}px`)
    el.style.setProperty('--dot-size', dotSizePx)
    el.style.setProperty('--dot-color', `rgba(136, 101, 255, ${dotAlpha})`)
    el.style.setProperty('--dot-spacing', `${dotSpacingPx}px`)
  }

  const handleContainerPointerLeave = () => {
    if (isMobile) return
    const el = containerRef.current
    if (!el) return
    el.style.setProperty('--spot-opacity', '0')
  }

  const handleDragStart = (clientX) => {
    dragStartX.current = clientX
    didDrag.current = false
  }

  const handleDragMove = (clientX) => {
    if (dragStartX.current === null) return
    if (Math.abs(clientX - dragStartX.current) > 10) {
      didDrag.current = true
    }
  }

  const handleDragEnd = (clientX) => {
    if (dragStartX.current === null) return
    const deltaX = dragStartX.current - clientX
    if (Math.abs(deltaX) > 28) {
      if (deltaX > 0) goNext()
      else goPrev()
    }
    dragStartX.current = null
    setTimeout(() => {
      didDrag.current = false
    }, 0)
  }

  const getCardSlotClass = (index) => {
    if (index === activeIndex) return styles.cardCenter
    if (index === (activeIndex - 1 + totalFeatures) % totalFeatures) return styles.cardLeft
    if (index === (activeIndex + 1) % totalFeatures) return styles.cardRight
    return styles.cardHidden
  }

  const handleFeatureClick = (index) => {
    if (didDrag.current) return
    if (index === activeIndex) {
      onOpenAuth(true)
      return
    }
    setActiveIndex(index)
  }

  return (
    <div
      ref={containerRef}
      className={styles.landingContainer}
      onPointerMove={handleContainerPointerMove}
      onPointerLeave={handleContainerPointerLeave}
    >
      {!isMobile && (
        <>
          <div className={styles.ambientDotWave} aria-hidden="true" />
          <div className={styles.cursorDotSpotlight} aria-hidden="true" />
        </>
      )}

      <section className={styles.heroSection}>
        <div className={styles.heroLeft}>
          <h1 className={styles.brandTitle}>MuscleProject</h1>
          <p className={styles.brandSubtitle}>Your personal workout tracker</p>

          <div className={styles.authButtonGroup}>
            <button
              type="button"
              className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
              onClick={() => onOpenAuth(false)}
            >
              Login
            </button>
            <button
              type="button"
              className={`${styles.actionButton} ${styles.actionButtonSecondary}`}
              onClick={() => onOpenAuth(true)}
            >
              Sign Up
            </button>
          </div>

          {!isMobile && <p className={styles.quoteSlot}>"{todayQuote}"</p>}
        </div>

        <div
          className={styles.heroRight}
          onPointerDown={() => setHasInteractedWithModel(true)}
          onTouchStart={() => setHasInteractedWithModel(true)}
        >
          <span
            className={`${styles.modelHintBadge} ${
              hasInteractedWithModel ? styles.modelHintHidden : ''
            }`}
          >
            Drag to spin
          </span>
          <div className={styles.landingModelRight}>
            <MuscleHeatmap
              history={[]}
              onSelectMuscle={() => {}}
              showcaseMode={true}
            />
          </div>
        </div>
      </section>

      {!isMobile && (
        <section className={styles.showcaseSection} aria-label="App features">
          <div
            ref={stageRef}
            className={styles.showcaseStage}
            onPointerDown={(e) => handleDragStart(e.clientX)}
            onPointerMove={(e) => handleDragMove(e.clientX)}
            onPointerUp={(e) => handleDragEnd(e.clientX)}
            onPointerCancel={() => { dragStartX.current = null }}
            onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
            onTouchMove={(e) => handleDragMove(e.touches[0].clientX)}
            onTouchEnd={(e) => handleDragEnd(e.changedTouches[0].clientX)}
          >
            {featureBlocks.map((block, index) => {
              const isCenter = index === activeIndex
              return (
                <div
                  key={block.title}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFeatureClick(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleFeatureClick(index)
                    }
                  }}
                  className={`${styles.featureCard} ${getCardSlotClass(index)}`}
                >
                  <h3 className={styles.cardTitle}>{block.title}</h3>
                  <p className={styles.cardDescription}>{block.description}</p>
                  <svg
                    className={styles.curveUnderline}
                    viewBox="0 0 180 14"
                    aria-hidden="true"
                  >
                    <path
                      className={styles.curveUnderlinePath}
                      d="M 10 3 Q 90 13 170 3"
                    />
                  </svg>
                  {isCenter && (
                    <span className={styles.cardActionHint}>Click to sign up & start →</span>
                  )}
                </div>
              )
            })}
          </div>

          <div className={styles.carouselDots} role="tablist" aria-label="Feature slides">
            {featureBlocks.map((block, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={block.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${block.title}`}
                  className={`${styles.dotButton} ${isActive ? styles.dotActive : ''}`}
                  onClick={() => setActiveIndex(index)}
                />
              )
            })}
          </div>
        </section>
      )}

      <footer className={styles.landingFooter}>
        <div>© 2026 MuscleProject. All rights reserved.</div>
        <div className={styles.landingFooterLinks}>
          <a
            className={styles.footerLink}
            href="#legal"
            onClick={(e) => { e.preventDefault(); alert("Legal information"); }}
          >
            Legal
          </a>
          <a
            className={styles.footerLink}
            href="#terms"
            onClick={(e) => { e.preventDefault(); alert("Terms of Service"); }}
          >
            Terms of Service
          </a>
          <a
            className={styles.footerLink}
            href="#privacy"
            onClick={(e) => { e.preventDefault(); alert("Privacy Policy"); }}
          >
            Privacy Policy
          </a>
          <a
            className={styles.footerLink}
            href="#contact"
            onClick={(e) => { e.preventDefault(); alert("Contact: support@muscleproject.app"); }}
          >
            Contacts
          </a>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage