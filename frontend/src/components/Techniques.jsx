import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useAnchoredZoom, originFromEvent } from '../hooks/useAnchoredZoom.js';

const TECH_IMGS = {
  forehand: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781254636/Gemini_Generated_Image_2y8syz2y8syz2y8s_d5zvkv.png',
  backhand: 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781255119/Gemini_Generated_Image_ogrqfmogrqfmogrq_qy4pbb.png',
};

export default function Techniques() {
  const { data: techniques, loading } = useFetch('/api/techniques');
  const ref = useRef(null);
  const [zoomedImg, setZoomedImg] = useState(null); // { src, alt, x, y } | null
  const { panelRef, style: zoomPanelStyle } = useAnchoredZoom(zoomedImg);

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

  return (
    <section id="techniques">
      {zoomedImg && <TechZoomModal img={zoomedImg} onClose={() => setZoomedImg(null)} panelRef={panelRef} panelStyle={zoomPanelStyle} />}
      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Strokes</div>
          <h2>Forehand &amp; Backhand</h2>
          <p className="section-sub">The two fundamental groundstrokes. Master both and you control the rally.</p>
        </div>

        <div className="technique-grid">
          {loading
            ? Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="tech-card skeleton" style={{ height: 320 }} />
              ))
            : (techniques ?? []).map(t => (
                <TechCard
                  key={t._id}
                  technique={t}
                  img={TECH_IMGS[t.type]}
                  onZoom={e => setZoomedImg({ src: TECH_IMGS[t.type], alt: `${t.name} Stroke Sequence`, ...originFromEvent(e) })}
                />
              ))
          }
        </div>

        <div className="pro-tip">
          <div className="pro-tip-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="#CA8A04" strokeWidth="2.5" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" />
            </svg>
            Pro Tip
          </div>
          <p>
            On <strong>both strokes</strong>, power comes from a <strong>kinetic chain</strong> — legs push
            off the ground, hips rotate, core engages, shoulder drives through, and the arm follows.
            Never use just your arm. Use the <strong>Continental grip</strong> for all serves and volleys.
            Experiment with Eastern or Semi-Western grips on groundstrokes for more topspin.
          </p>
        </div>

      </div>
    </section>
  );
}

function TechCard({ technique, img, onZoom }) {
  return (
    <div className="tech-card">
      {img && (
        <div
          className="tech-img-strip"
          onClick={onZoom}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onZoom(e)}
          aria-label={`Zoom in: ${technique.name} stroke sequence`}
        >
          <img
            src={img}
            alt={`${technique.name} stroke sequence — 5-phase technique collage`}
            loading="lazy"
          />
          <div className="tech-zoom-hint" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="32" height="32">
              <circle cx="11" cy="11" r="7"/>
              <path d="M21 21l-4.35-4.35"/>
              <line x1="11" y1="8" x2="11" y2="14"/>
              <line x1="8"  y1="11" x2="14" y2="11"/>
            </svg>
            <span>Click to zoom</span>
          </div>
          <div className="tech-img-label">{technique.name} Sequence</div>
        </div>
      )}
      <div className="tech-card-body">
        <div className="tech-icon">
          {technique.type === 'forehand' ? <ForehandIcon /> : <BackhandIcon />}
        </div>
        <h3>{technique.name}</h3>
        <p className="sub">{technique.subtitle}</p>
        <ul className="tech-steps">
          {technique.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TechZoomModal({ img, onClose, panelRef, panelStyle }) {
  return createPortal(
    <div
      className="grip-zoom-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Zoomed technique image"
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

function ForehandIcon() {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="9"  cy="9" r="7.5" stroke="#DB2777" strokeWidth="2" />
      <line x1="4"  y1="9"  x2="14" y2="9"  stroke="#DB2777" strokeWidth="1.3" />
      <line x1="9"  y1="4"  x2="9"  y2="14" stroke="#DB2777" strokeWidth="1.3" />
      <line x1="6"  y1="6"  x2="6"  y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="12" y1="6"  x2="12" y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="4"  y1="6"  x2="14" y2="6"  stroke="#DB2777" strokeWidth="1.1" />
      <line x1="4"  y1="12" x2="14" y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="16" y1="16" x2="24" y2="24" stroke="#DB2777" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 13 Q26 17 22 25" stroke="#F472B6" strokeWidth="1.4" fill="none" strokeDasharray="3,2" />
    </svg>
  );
}

function BackhandIcon() {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="19" cy="9" r="7.5" stroke="#DB2777" strokeWidth="2" />
      <line x1="14" y1="9"  x2="24" y2="9"  stroke="#DB2777" strokeWidth="1.3" />
      <line x1="19" y1="4"  x2="19" y2="14" stroke="#DB2777" strokeWidth="1.3" />
      <line x1="16" y1="6"  x2="16" y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="22" y1="6"  x2="22" y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="14" y1="6"  x2="24" y2="6"  stroke="#DB2777" strokeWidth="1.1" />
      <line x1="14" y1="12" x2="24" y2="12" stroke="#DB2777" strokeWidth="1.1" />
      <line x1="12" y1="16" x2="4"  y2="24" stroke="#DB2777" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 13 Q2 17 6 25" stroke="#F472B6" strokeWidth="1.4" fill="none" strokeDasharray="3,2" />
    </svg>
  );
}
