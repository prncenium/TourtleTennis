import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useAnchoredZoom, originFromEvent } from '../hooks/useAnchoredZoom.js';

/* Bottom posture card — same girl-with-racket image for both tabs */
const POSTURE_IMG = 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781267903/Gemini_Generated_Image_gi8o13gi8o13gi8o_rfqu59.png';

export default function BackhandTheory() {
  const { data: steps, loading } = useFetch('/api/backhand');
  const ref = useRef(null);
  const [activeTab, setActiveTab] = useState('two-handed');
  const [zoomedImg, setZoomedImg] = useState(null); // { src, alt, x, y } | null
  const { panelRef, style: zoomPanelStyle } = useAnchoredZoom(zoomedImg);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  /* Lightbox: ESC to close — page stays scrollable while zoomed in */
  useEffect(() => {
    if (!zoomedImg) return;
    const onKey = (e) => { if (e.key === 'Escape') setZoomedImg(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [zoomedImg]);

  const twoHanded  = (steps ?? []).filter(s => s.variant === 'two-handed');
  const oneHanded  = (steps ?? []).filter(s => s.variant === 'one-handed');
  const activeSteps = activeTab === 'two-handed' ? twoHanded : oneHanded;

  const currentImg = POSTURE_IMG;
  const currentAlt = activeTab === 'two-handed'
    ? 'Two-handed backhand — player in ready stance with racket'
    : 'One-handed backhand — player in ready stance with racket';

  return (
    <section id="backhand">
      {zoomedImg && createPortal(
        <div
          className="grip-zoom-backdrop"
          onClick={() => setZoomedImg(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed backhand image"
        >
          <div ref={panelRef} className="grip-zoom-panel" style={zoomPanelStyle} onClick={e => e.stopPropagation()}>
            <button className="grip-zoom-close" onClick={() => setZoomedImg(null)} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                <line x1="18" y1="6"  x2="6"  y2="18"/>
                <line x1="6"  y1="6"  x2="18" y2="18"/>
              </svg>
            </button>
            <img src={zoomedImg.src} alt={zoomedImg.alt} className="grip-zoom-img" />
            <p className="grip-zoom-label">{zoomedImg.alt}</p>
          </div>
        </div>,
        document.body
      )}
      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Groundstroke</div>
          <h2>Backhand Theory</h2>
          <p className="section-sub">
            Two types — the two-handed backhand for beginners and the one-handed for advanced players. Both demand an early shoulder turn.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="bh-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'two-handed'}
            className={`bh-tab ${activeTab === 'two-handed' ? 'active' : ''}`}
            onClick={() => setActiveTab('two-handed')}
          >
            <TwoHandIcon />
            Two-Handed
            <span className="bh-tab-badge">Beginner Friendly</span>
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'one-handed'}
            className={`bh-tab ${activeTab === 'one-handed' ? 'active' : ''}`}
            onClick={() => setActiveTab('one-handed')}
          >
            <OneHandIcon />
            One-Handed
            <span className="bh-tab-badge bh-tab-badge-adv">Advanced</span>
          </button>
        </div>

        <div className="theory-layout">

          {/* Left: Visual panel */}
          <div className="theory-visual glass">
            <p className="theory-visual-label">
              {activeTab === 'two-handed' ? 'Two-Handed Grip Setup' : 'One-Handed Grip Setup'}
            </p>

            {activeTab === 'two-handed' && (
              <div
                className="bh-img-zoom-wrap"
                onClick={e => setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781300526/Gemini_Generated_Image_115ltg115ltg115l_kdmc8p.png',
                  alt: 'Two-handed backhand grip — both hands on racquet',
                  ...originFromEvent(e),
                })}
                role="button" tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781300526/Gemini_Generated_Image_115ltg115ltg115l_kdmc8p.png',
                  alt: 'Two-handed backhand grip — both hands on racquet',
                  ...originFromEvent(e),
                })}
                aria-label="Zoom in: Two-handed grip diagram"
              >
                <img
                  src="https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781300526/Gemini_Generated_Image_115ltg115ltg115l_kdmc8p.png"
                  alt="Two-handed backhand grip showing both hands on the racquet — right hand (continental) on bottom, left hand (semi-western) hugging above it"
                  className="glass-image theory-img"
                  style={{ objectFit: 'contain', background: 'rgba(248,230,236,.35)' }}
                  loading="lazy"
                />
                <div className="fh-zoom-hint" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="28" height="28">
                    <circle cx="11" cy="11" r="7"/>
                    <path d="M21 21l-4.35-4.35"/>
                    <line x1="11" y1="8" x2="11" y2="14"/>
                    <line x1="8"  y1="11" x2="14" y2="11"/>
                  </svg>
                  <span>Click to zoom</span>
                </div>
              </div>
            )}
            {activeTab === 'one-handed' && (
              <div
                className="bh-img-zoom-wrap"
                onClick={e => setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781333930/Gemini_Generated_Image_6ft4b96ft4b96ft4_qsgltj.png',
                  alt: 'One-handed backhand grip — Eastern backhand, index finger knuckle on bevel 1',
                  ...originFromEvent(e),
                })}
                role="button" tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781333930/Gemini_Generated_Image_6ft4b96ft4b96ft4_qsgltj.png',
                  alt: 'One-handed backhand grip — Eastern backhand, index finger knuckle on bevel 1',
                  ...originFromEvent(e),
                })}
                aria-label="Zoom in: One-handed grip diagram"
              >
                <img
                  src="https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781333930/Gemini_Generated_Image_6ft4b96ft4b96ft4_qsgltj.png"
                  alt="One-handed backhand grip showing Eastern backhand grip with the index finger knuckle on bevel 1"
                  className="glass-image theory-img"
                  style={{ objectFit: 'contain', background: 'rgba(248,230,236,.35)' }}
                  loading="lazy"
                />
                <div className="fh-zoom-hint" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="28" height="28">
                    <circle cx="11" cy="11" r="7"/>
                    <path d="M21 21l-4.35-4.35"/>
                    <line x1="11" y1="8" x2="11" y2="14"/>
                    <line x1="8"  y1="11" x2="14" y2="11"/>
                  </svg>
                  <span>Click to zoom</span>
                </div>
              </div>
            )}

            {activeTab === 'two-handed' ? (
              <div className="grip-table">
                <div className="grip-row header">
                  <span>Hand</span><span>Grip Type</span>
                </div>
                <div className="grip-row">
                  <span><strong>Right (dominant)</strong></span>
                  <span>Continental — like a hammer</span>
                </div>
                <div className="grip-row">
                  <span><strong>Left (non-dominant)</strong></span>
                  <span>Semi-Western forehand</span>
                </div>
              </div>
            ) : (
              <div className="grip-table">
                <div className="grip-row header">
                  <span>Detail</span><span>Value</span>
                </div>
                <div className="grip-row">
                  <span><strong>Grip</strong></span>
                  <span>Eastern backhand</span>
                </div>
                <div className="grip-row">
                  <span><strong>Knuckle Position</strong></span>
                  <span>Bevel 1</span>
                </div>
              </div>
            )}

            {/* Key coaching cue callout */}
            <div className="bh-callout">
              <div className="bh-callout-label">
                <ImportantIcon />
                Most Important Step
              </div>
              <p>
                {activeTab === 'two-handed'
                  ? 'Turn the shoulders immediately as the ball approaches — left shoulder faces the net for right-handed players.'
                  : 'Turn sideways early with the racquet arm straight from the very start of the motion.'
                }
              </p>
            </div>
          </div>

          {/* Right: Steps */}
          <div className="theory-steps">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="theory-step skeleton" style={{ height: 86 }} />
                ))
              : activeSteps.map(s => <BackhandStep key={s._id} step={s} />)
            }

            {/* Practice posture image — click to zoom */}
            <div className="glass theory-img-card">
              <div
                className="bh-img-zoom-wrap"
                onClick={e => setZoomedImg({ src: currentImg, alt: currentAlt, ...originFromEvent(e) })}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setZoomedImg({ src: currentImg, alt: currentAlt, ...originFromEvent(e) })}
                aria-label={`Zoom in: ${currentAlt}`}
              >
                <img
                  src={currentImg}
                  alt={currentAlt}
                  className="glass-image"
                  style={{ width: '100%', height: 420, borderRadius: 12, objectFit: 'contain', background: 'rgba(248,230,236,.35)', display: 'block' }}
                  loading="lazy"
                />
                <div className="fh-zoom-hint" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="30" height="30">
                    <circle cx="11" cy="11" r="7"/>
                    <path d="M21 21l-4.35-4.35"/>
                    <line x1="11" y1="8" x2="11" y2="14"/>
                    <line x1="8"  y1="11" x2="14" y2="11"/>
                  </svg>
                  <span>Click to zoom</span>
                </div>
              </div>
              <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 10 }}>
                {activeTab === 'two-handed'
                  ? 'Two-Handed Backhand — ready position'
                  : 'One-Handed Backhand — arm fully extended at contact'
                }
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

function BackhandStep({ step }) {
  return (
    <div className="theory-step">
      <div className="theory-step-num">{step.stepNumber}</div>
      <div className="theory-step-copy">
        <h4>{step.title}</h4>
        <p>{step.description}</p>
        {step.cue && (
          <div className="theory-cue">
            <CueIcon />
            {step.cue}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─ Icons ─ */
function CueIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14" style={{ flexShrink: 0 }}>
      <path d="M8 1v8M8 13v1" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="8" r="7" stroke="#DB2777" strokeWidth="1.4" />
    </svg>
  );
}

function ImportantIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="7" fill="rgba(219,39,119,.15)" />
      <path d="M8 5v4" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="11.5" r="0.8" fill="#DB2777" />
    </svg>
  );
}

function TwoHandIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="18" height="18">
      <path d="M6 8V5a2 2 0 014 0v3" />
      <path d="M10 7V4a2 2 0 014 0v3" />
      <path d="M4 10a2 2 0 012-2h8a2 2 0 012 2v4a4 4 0 01-4 4H8a4 4 0 01-4-4v-4z" />
    </svg>
  );
}

function OneHandIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="18" height="18">
      <path d="M8 8V4a2 2 0 014 0v4" />
      <path d="M6 10a2 2 0 012-2h4a2 2 0 012 2v4a4 4 0 01-4 4h0a4 4 0 01-4-4v-4z" />
    </svg>
  );
}
