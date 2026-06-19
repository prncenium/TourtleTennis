import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useAnchoredZoom, originFromEvent } from '../hooks/useAnchoredZoom.js';

const GRIP_OPTIONS = [
  {
    name: 'Eastern Grip',
    badge: '1',
    bestFor: 'Beginners · All-round play · Flat shots',
    img: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781260960/Gemini_Generated_Image_nt1rlrnt1rlrnt1r_kr2cmt.png',
  },
  {
    name: 'Semi-Western Grip',
    badge: '2',
    bestFor: 'Most popular · Moderate topspin · Versatile',
    img: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781260960/Gemini_Generated_Image_pvuev2pvuev2pvue_y4zwbh.png',
  },
  {
    name: 'Western Grip',
    badge: '3',
    bestFor: 'Advanced · Extreme topspin · High-bounce balls',
    img: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781260960/Gemini_Generated_Image_u2spymu2spymu2sp_ftqiey.png',
  },
];

export default function ForehandTheory() {
  const { data: steps, loading } = useFetch('/api/forehand');
  const ref = useRef(null);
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

  return (
    <section id="forehand">
      {zoomedImg && createPortal(
        <div
          className="grip-zoom-backdrop"
          onClick={() => setZoomedImg(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed grip image"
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
          <h2>Forehand Theory</h2>
          <p className="section-sub">
            A 7-step breakdown of the most powerful stroke in tennis — from grip to follow-through.
          </p>
        </div>

        <div className="theory-layout">

          {/* ── Left: grip images + cue words ── */}
          <div className="theory-visual glass">
            <p className="theory-visual-label">Forehand Grip Options</p>
            <p style={{ fontSize: '.76rem', color: 'var(--text-muted)', marginBottom: 14 }}>
              Choose your grip based on your level. Click any image to zoom.
            </p>

            {/* 3 grip cards — vertical layout so full image is visible */}
            <div className="fh-grip-grid">
              {GRIP_OPTIONS.map((g) => (
                <div
                  className="fh-grip-card"
                  key={g.name}
                  onClick={e => setZoomedImg({ src: g.img, alt: g.name, ...originFromEvent(e) })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && setZoomedImg({ src: g.img, alt: g.name, ...originFromEvent(e) })}
                  aria-label={`Zoom in: ${g.name}`}
                >
                  <div className="fh-grip-img">
                    <img src={g.img} alt={g.name} loading="lazy" />
                    <div className="fh-zoom-hint" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="28" height="28">
                        <circle cx="11" cy="11" r="7"/>
                        <path d="M21 21l-4.35-4.35"/>
                        <line x1="11" y1="8" x2="11" y2="14"/>
                        <line x1="8"  y1="11" x2="14" y2="11"/>
                      </svg>
                      <span>Tap to zoom</span>
                    </div>
                  </div>
                  <div className="fh-grip-body">
                    <div className="grip-img-badge">{g.badge}</div>
                    <div>
                      <h4 className="fh-grip-name">{g.name}</h4>
                      <p className="fh-grip-desc">{g.bestFor}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cue word pills */}
            <div className="cue-strip">
              <p className="cue-strip-label">4 Key Cue Words</p>
              <div className="cue-pills">
                {['Turn', 'Drop', 'Brush', 'Finish'].map((c, i) => (
                  <div key={c} className="cue-pill">
                    <span className="cue-num">{i + 1}</span>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: step-by-step ── */}
          <div className="theory-steps">
            {loading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="theory-step skeleton" style={{ height: 86 }} />
                ))
              : (steps ?? []).map(s => <TheoryStep key={s._id} step={s} />)
            }

            {/* contact diagram image */}
            <div className="glass theory-img-card">
              <img
                src="https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781267903/Gemini_Generated_Image_gi8o13gi8o13gi8o_rfqu59.png"
                alt="Female tennis player shown in ready position / unit turn stance — low center of gravity with racquet held in front, illustrating the forehand unit turn step"
                className="glass-image"
                style={{ width: '100%', height: 420, borderRadius: 14, objectFit: 'contain', background: 'rgba(248,230,236,.35)', display: 'block' }}
                loading="lazy"
              />
              <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                Unit Turn — the start of the power chain
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

function TheoryStep({ step }) {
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

function CueIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14" style={{ flexShrink: 0 }}>
      <path d="M8 1v8M8 13v1" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="8" r="7" stroke="#DB2777" strokeWidth="1.4" />
    </svg>
  );
}
