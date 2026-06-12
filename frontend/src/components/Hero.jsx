import TennisCourt3D from './TennisCourt3D.jsx';

export default function Hero() {
  return (
    <section id="hero" className="hero-section">
      <div className="container">
        <div className="hero-grid">

          {/* ── Copy ── */}
          <div className="hero-content">
            <div className="hero-tag">
              <span className="blink" aria-hidden="true" />
              Complete Reference Guide
            </div>

            <h1>
              Master<br />
              <span className="accent">Tennis</span><br />
              <span className="thin">from the ground up</span>
            </h1>

            <p className="hero-desc">
              Official court dimensions, General Rules of Tennis, scoring explained,
              continental grip mastery, and serve mechanics — one beautiful guide.
            </p>

            <div className="hero-actions">
              <a href="#court" className="btn btn-primary">
                <PlayIcon /> Start Learning
              </a>
              <a href="#rules" className="btn btn-secondary">
                <ClipboardIcon /> View Rules
              </a>
            </div>

            <div className="hero-stats">
              <Stat val="10+" lbl="Official Rules"    />
              <Stat val="3"   lbl="Serve Steps"       />
              <Stat val="4"   lbl="Score Levels"      />
              <Stat val="6"   lbl="Court Dimensions"  />
            </div>
          </div>

          {/* ── Interactive 3D Court ── */}
          <div className="hero-court" role="img" aria-label="Interactive 3D tennis court — move your cursor to rotate">
            <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', overflow: 'hidden' }}>
              <TennisCourt3D />
            </div>
            <div className="hero-court-badge">Move your cursor to rotate the court</div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ─ Sub-components ─ */

function Stat({ val, lbl }) {
  return (
    <div className="stat">
      <div className="stat-val">{val}</div>
      <div className="stat-lbl">{lbl}</div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M5 3l14 9-14 9V3z" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

