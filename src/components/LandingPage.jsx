import MuscleHeatmap from './MuscleHeatmap'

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
  const todayQuote = dailyQuotes[new Date().getDate() % dailyQuotes.length]

  return (
    <div className="landing-stage">
      <div className="landing-split-grid">
        {/* Left Column: Title/Subtitle + Login button */}
        <div className="landing-left-column">
          <div className="landing-brand-block">
            <h1 className="title landing-title-shift">MuscleProject</h1>
            <p className="subtitle landing-subtitle-shift">Your personal workout tracker</p>
          </div>

          {/* In LandingPage.jsx - Replace your login button container with this */}
          <div className="landing-auth-capsule">
            <button
              type="button"
              className="landing-capsule-btn active"
              onClick={() => onOpenAuth(false)} // false = Login mode
            >
              Login
            </button>
            <button
              type="button"
              className="landing-capsule-btn"
              onClick={() => onOpenAuth(true)} // true = Sign Up mode
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Right Column: Quote above model + 3D model on right */}
        <div className="landing-right-column">
          <div className="landing-top-quote">
            <p className="landing-quote-text">"{todayQuote}"</p>
          </div>

          <div className="landing-model-right">
            <MuscleHeatmap
              history={[]}
              onSelectMuscle={() => {}}
              showcaseMode={true}
            />
          </div>
        </div>
      </div>

      {/* Feature Blocks Between Model and Footer */}
      <section className="landing-functions-section" aria-label="App features">
        <div className="landing-functions-grid">
          {featureBlocks.map((block) => (
            <div key={block.title} className="landing-function-block">
              <h3>{block.title}</h3>
              <p>{block.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer with legal links */}
      <footer className="landing-footer">
        <div>© 2026 MuscleProject. All rights reserved.</div>
        <div className="landing-footer-links">
          <a href="#legal" onClick={(e) => { e.preventDefault(); alert("Legal information"); }}>Legal</a>
          <a href="#terms" onClick={(e) => { e.preventDefault(); alert("Terms of Service"); }}>Terms of Service</a>
          <a href="#privacy" onClick={(e) => { e.preventDefault(); alert("Privacy Policy"); }}>Privacy Policy</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); alert("Contact: support@muscleproject.app"); }}>Contacts</a>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage