import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useAnchoredZoom, originFromEvent } from '../hooks/useAnchoredZoom.js';

/* Grip images ordered by step index:
   0 → Index Knuckle on Bevel 2
   1 → Heel of Hand on Bevel 2
   2 → "V" Shape on Bevel 1 (Top) */
const GRIP_IMGS = [
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781220231/Gemini_Generated_Image_peh3txpeh3txpeh3_mz9gdj.png',
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781220231/Gemini_Generated_Image_peh3txpeh3txpeh3_mz9gdj.png',
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781220249/Gemini_Generated_Image_t527mlt527mlt527_1_itghxc.png',
];

export default function Serve() {
  const { data: steps, loading } = useFetch('/api/serve');
  const ref = useRef(null);
  const [zoomedImg, setZoomedImg] = useState(null); // { src, alt, x, y } | null
  const { panelRef, style: zoomPanelStyle } = useAnchoredZoom(zoomedImg);

  /* Section reveal */
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.1 }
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

  const grip      = (steps ?? []).filter(s => s.category === 'grip');
  const mechanics = (steps ?? []).filter(s => s.category === 'mechanics');
  const faults    = (steps ?? []).filter(s => s.category === 'fault');

  return (
    <section id="serve">
      {/* Full-screen image lightbox */}
      {zoomedImg && (
        <GripZoomModal img={zoomedImg} onClose={() => setZoomedImg(null)} panelRef={panelRef} panelStyle={zoomPanelStyle} />
      )}

      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Serve Mechanics</div>
          <h2>How to Serve</h2>
          <p className="section-sub">The continental grip, service direction, fault rules — everything to start every point right.</p>
        </div>

        <div className="serve-grid">

          {/* ── LEFT: Grip + Bevel ── */}
          <div className="serve-col">
            <div className="glass">
              <h3 style={{ fontSize: '1rem', fontWeight: 750, color: 'var(--text)', marginBottom: 4 }}>
                Continental Grip — The Serve Grip
              </h3>
              <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                Place your hand on the racket using these three checkpoints. Click any image to zoom.
              </p>
              <div className="grip-card-grid">
                {loading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="grip-img-card skeleton" />
                    ))
                  : grip.map((s, i) => (
                      <GripImageCard
                        key={s._id}
                        step={s}
                        img={GRIP_IMGS[i]}
                        onZoom={e => setZoomedImg({ src: GRIP_IMGS[i], alt: s.title, ...originFromEvent(e) })}
                      />
                    ))
                }
              </div>
            </div>

            <div className="bevel-wrap">
              <BevelDiagram />
            </div>
          </div>

          {/* ── RIGHT: Mechanics + Faults ── */}
          <div className="serve-col">
            <div className="glass">
              <h3 style={{ fontSize: '1rem', fontWeight: 750, color: 'var(--text)', marginBottom: 16 }}>
                Service Direction &amp; Court Sides
              </h3>

              <div
                className="serve-direction-wrap bh-img-zoom-wrap"
                onClick={e => setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781217861/Screenshot_2026-06-12_041321_knz0gx.png',
                  alt: 'Service direction and court sides diagram',
                  ...originFromEvent(e),
                })}
                role="button" tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setZoomedImg({
                  src: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781217861/Screenshot_2026-06-12_041321_knz0gx.png',
                  alt: 'Service direction and court sides diagram',
                  ...originFromEvent(e),
                })}
                aria-label="Zoom in: Service direction diagram"
              >
                <img
                  src="https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781217861/Screenshot_2026-06-12_041321_knz0gx.png"
                  alt="Service direction and court sides diagram"
                  style={{ width: '100%', borderRadius: 10, display: 'block' }}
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

              <div className="step-list">
                {loading
                  ? Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="step-item skeleton" style={{ height: 68 }} />
                    ))
                  : mechanics.map(s => (
                      <StepItem key={s._id} step={s} />
                    ))
                }
              </div>
            </div>

            <div className="glass">
              <h3 style={{ fontSize: '.95rem', fontWeight: 750, color: 'var(--text)', marginBottom: 14 }}>
                Faults &amp; Double Faults
              </h3>
              <div className="fault-grid">
                {loading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className={`fault-card skeleton ${i === 2 ? 'full' : ''}`} style={{ height: 80 }} />
                    ))
                  : faults.map((s, i) => {
                      const cls = s.variant === 'green' ? 'good' : 'bad';
                      return (
                        <div key={s._id} className={`fault-card ${cls} ${i === faults.length - 1 ? 'full' : ''}`}>
                          <h4>{s.title}</h4>
                          <p>{s.description}</p>
                        </div>
                      );
                    })
                }
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ─ Sub-components ─ */

function StepItem({ step }) {
  return (
    <div className="step-item">
      <div className={`step-num ${step.variant === 'green' ? 'green' : ''}`}>
        {step.stepNumber}
      </div>
      <div className="step-copy">
        <h4>{step.title}</h4>
        <p>{step.description}</p>
      </div>
    </div>
  );
}

function GripImageCard({ step, img, onZoom }) {
  return (
    <div className="grip-img-card">
      <div className="grip-img-thumb" onClick={onZoom} role="button" tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onZoom(e)}
        aria-label={`Zoom in: ${step.title}`}>
        <img src={img} alt={step.title} loading="lazy" />
        <div className="grip-zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="28" height="28">
            <circle cx="11" cy="11" r="7"/>
            <path d="M21 21l-4.35-4.35"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8"  y1="11" x2="14" y2="11"/>
          </svg>
        </div>
      </div>
      <div className="grip-img-body">
        <div className="grip-img-badge">{step.stepNumber}</div>
        <h4>{step.title}</h4>
        <p>{step.description}</p>
      </div>
    </div>
  );
}

function GripZoomModal({ img, onClose, panelRef, panelStyle }) {
  return createPortal(
    <div
      className="grip-zoom-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Zoomed grip image"
    >
      <div ref={panelRef} className="grip-zoom-panel" style={panelStyle} onClick={e => e.stopPropagation()}>
        <button className="grip-zoom-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
            <line x1="18" y1="6"  x2="6"  y2="18"/>
            <line x1="6"  y1="6"  x2="18" y2="18"/>
          </svg>
        </button>
        <img src={img.src} alt={img.alt} className="grip-zoom-img" />
        <p className="grip-zoom-label">{img.alt}</p>
      </div>
    </div>,
    document.body
  );
}

function BevelDiagram() {
  return (
    <svg viewBox="0 0 240 240" width="100%" style={{ maxWidth: 320 }} aria-label="Tennis racket octagonal bevel diagram numbered 1 through 8 clockwise from the top">
      <polygon points="120,22 170,48 150,52 120,36 90,52 70,48" fill="rgba(219,39,119,.2)" />
      <polygon points="170,48 208,80 200,96 170,66 150,52"      fill="rgba(219,39,119,.1)" />
      <polygon points="120,22 190,55 212,120 190,185 120,218 50,185 28,120 50,55" fill="rgba(255,255,255,.55)" stroke="#DB2777" strokeWidth="2.4" />
      <text x="120" y="38"  textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="17" fontWeight="900" fill="#DB2777">1</text>
      <text x="183" y="64"  textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="800" fill="#BE185D">2</text>
      <text x="208" y="125" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">3</text>
      <text x="183" y="190" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">4</text>
      <text x="120" y="210" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">5</text>
      <text x="57"  y="190" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">6</text>
      <text x="32"  y="125" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">7</text>
      <text x="57"  y="64"  textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="16" fontWeight="700" fill="#9D4E7C">8</text>
      <text x="120" y="110" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9.5" fontWeight="600" fill="#831843">Bevels on</text>
      <text x="120" y="124" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9.5" fontWeight="600" fill="#831843">Tennis Racket</text>
      <text x="120" y="56"  textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="7.5" fill="#DB2777">(Top)</text>
      <text x="196" y="82"  textAnchor="start"  fontFamily="Inter,sans-serif" fontSize="7"   fill="#BE185D">Grip</text>
    </svg>
  );
}
