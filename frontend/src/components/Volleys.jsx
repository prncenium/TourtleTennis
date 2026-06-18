import { useEffect, useRef, useState } from 'react';
import { useFetch } from '../hooks/useFetch.js';

const DIFFICULTY_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const DIFFICULTY_COLOR = { beginner: 'green', intermediate: 'amber', advanced: 'red' };
const CATEGORY_ICON = { standard: NetIcon, aggressive: FistIcon, defensive: ShieldIcon, specialty: StarIcon };

/* The dedicated "front" image per volley type, keyed by exact backend `name` */
const SPECIFIC_IMAGE = {
  'Forehand Volley': 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814826/forehandV_xd6yaj.png',
  'Backhand Volley': 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814826/backhandV_ngme0j.png',
  'Punch Volley':    'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814828/punchV_mcnrjm.png',
  'Drop Volley':     'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814826/dropV_kkhc79.png',
  'Half-Volley':     'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814824/halfV_j3ahd7.png',
  'Swinging Volley': 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814826/swingingV_fmgxof.png',
  'Drive Volley':    'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814828/driveV_wguyha.png',
  'Overhead Smash':  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781814826/overheadSmashV_rykejz.png',
};

/* 3 generic supporting poses, shared by every card as its other 3 views */
const GENERIC_POSES = [
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781386910/ReadyPosition_ni4nnl.png',
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781386911/Compact_2_gwjccy.png',
  'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781386910/Contact_3_m8sjs9.png',
];

/* Every card's own 4 images: its specific "front" shot first, then the 3 generic poses */
function imagesFor(name) {
  return [SPECIFIC_IMAGE[name], ...GENERIC_POSES];
}

const MOBILE_QUERY = '(max-width: 480px)';
const CARDS_PER_PAGE = 4;

export default function Volleys() {
  const { data: volleys, loading } = useFetch('/api/volleys');
  const ref = useRef(null);
  /* zoomed: { name, index } | null — toggles only through that one volley's own 4 images */
  const [zoomed, setZoomed] = useState(null);

  /* Mobile-only pagination: 4 cards per page, only on phone-width screens */
  const [isMobile, setIsMobile] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    setIsMobile(mq.matches);
    const onChange = (e) => { setIsMobile(e.matches); setPage(0); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* Section reveal */
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const allVolleys = volleys ?? [];
  const pageCount = Math.ceil(allVolleys.length / CARDS_PER_PAGE);
  const visibleVolleys = isMobile
    ? allVolleys.slice(page * CARDS_PER_PAGE, page * CARDS_PER_PAGE + CARDS_PER_PAGE)
    : allVolleys;

  /* Lightbox: ESC + arrow keys — only cycles within the zoomed card's own 4 images */
  useEffect(() => {
    if (!zoomed) return;
    const len = imagesFor(zoomed.name).length;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomed(null);
      if (e.key === 'ArrowRight') setZoomed(z => ({ ...z, index: (z.index + 1) % len }));
      if (e.key === 'ArrowLeft')  setZoomed(z => ({ ...z, index: (z.index - 1 + len) % len }));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [zoomed]);

  const zoomedImages = zoomed ? imagesFor(zoomed.name) : null;

  return (
    <section id="volleys">

      {/* ── Zoom lightbox — toggles between this one volley's own 4 images ── */}
      {zoomed && (
        <div
          className="grip-zoom-backdrop"
          onClick={() => setZoomed(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed volley image"
        >
          <div className="grip-zoom-panel" onClick={e => e.stopPropagation()}>
            <button className="grip-zoom-close" onClick={() => setZoomed(null)} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                <line x1="18" y1="6"  x2="6"  y2="18"/>
                <line x1="6"  y1="6"  x2="18" y2="18"/>
              </svg>
            </button>

            <button
              className="volley-zoom-nav prev"
              onClick={() => setZoomed(z => ({ ...z, index: (z.index - 1 + zoomedImages.length) % zoomedImages.length }))}
              aria-label="Previous image"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <img
              src={zoomedImages[zoomed.index]}
              alt={`${zoomed.name} — view ${zoomed.index + 1}`}
              className="grip-zoom-img"
            />

            <button
              className="volley-zoom-nav next"
              onClick={() => setZoomed(z => ({ ...z, index: (z.index + 1) % zoomedImages.length }))}
              aria-label="Next image"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20">
                <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <p className="grip-zoom-label">{zoomed.name} — {zoomed.index + 1} of {zoomedImages.length}</p>

            <div className="volley-zoom-dots">
              {zoomedImages.map((_, i) => (
                <span
                  key={i}
                  className={`volley-zoom-dot ${i === zoomed.index ? 'active' : ''}`}
                  onClick={() => setZoomed(z => ({ ...z, index: i }))}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Net Play</div>
          <h2>Types of Volley</h2>
          <p className="section-sub">
            A volley is a shot hit before the ball bounces. Master all 8 types to dominate the net.
          </p>
        </div>

        {/* overview image strip */}
        <div className="glass volley-overview">
          <img
            src="PLACEHOLDER_LINK"
            alt="Diagram showing Punch Volley, Drive Volley, Drop Volley, and Reflex Volley trajectories with player silhouettes and court layout"
            className="glass-image volley-diagram-img"
            loading="lazy"
          />
          <p className="volley-diagram-caption">
            Net play is about placement, touch, and reading your opponent — not raw power.
          </p>
        </div>

        {/* 8 volley cards — paginated 4-at-a-time on mobile only */}
        <div className="volley-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="volley-card skeleton" style={{ minHeight: 200 }} />
              ))
            : visibleVolleys.map((v) => (
                <VolleyCard
                  key={v._id}
                  volley={v}
                  onZoom={(index) => setZoomed({ name: v.name, index })}
                />
              ))
          }
        </div>

        {/* Mobile-only pagination */}
        {isMobile && !loading && pageCount > 1 && (
          <div className="volley-pagination" role="navigation" aria-label="Volley cards pagination">
            <button
              className="volley-pagination-arrow"
              onClick={() => setPage(p => Math.max(p - 1, 0))}
              disabled={page === 0}
              aria-label="Previous volleys"
            >
              <PageArrowIcon />
            </button>

            <div className="volley-pagination-dots">
              {Array.from({ length: pageCount }).map((_, i) => (
                <button
                  key={i}
                  className={`volley-pagination-dot ${i === page ? 'active' : ''}`}
                  onClick={() => setPage(i)}
                  aria-label={`Go to page ${i + 1}`}
                  aria-current={i === page}
                />
              ))}
            </div>

            <button
              className="volley-pagination-arrow next"
              onClick={() => setPage(p => Math.min(p + 1, pageCount - 1))}
              disabled={page === pageCount - 1}
              aria-label="Next volleys"
            >
              <PageArrowIcon />
            </button>
          </div>
        )}

        {/* pro tip */}
        <div className="pro-tip" style={{ marginTop: 32 }}>
          <div className="pro-tip-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="#CA8A04" strokeWidth="2.5" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" />
            </svg>
            Net Play Tip
          </div>
          <p>
            At the net, <strong>reaction time is everything</strong>. Move toward the net as you volley —
            never back up. Use the <strong>continental grip for all volleys</strong> so you never need
            to switch between forehand and backhand shots.
          </p>
        </div>

      </div>
    </section>
  );
}

/* ─ VolleyCard ─ shows its own front image by default; hovering cycles through
   that card's 4 images (front + 3 generic poses); resets to front on mouse-leave. */
function VolleyCard({ volley, onZoom }) {
  const Icon = CATEGORY_ICON[volley.category] ?? NetIcon;
  const diffColor = DIFFICULTY_COLOR[volley.difficulty] ?? 'default';
  const images = imagesFor(volley.name);
  const [activeIdx, setActiveIdx] = useState(0);
  const intervalRef = useRef(null);

  const startCycle = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      setActiveIdx(i => (i + 1) % images.length);
    }, 900);
  };
  const stopCycle = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    setActiveIdx(0);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const alt = `${volley.name} — view ${activeIdx + 1}`;

  return (
    <div className="volley-card">

      <div
        className="volley-img-strip volley-img-clickable"
        onMouseEnter={startCycle}
        onMouseLeave={stopCycle}
        onClick={() => onZoom(activeIdx)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onZoom(activeIdx)}
        aria-label={`Zoom: ${alt}`}
      >
        <img src={images[activeIdx]} alt={alt} loading="lazy" className="volley-img" />

        <div className="volley-img-dots" aria-hidden="true">
          {images.map((_, i) => (
            <span key={i} className={`volley-img-dot ${i === activeIdx ? 'active' : ''}`} />
          ))}
        </div>

        <div className="volley-zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="24" height="24">
            <circle cx="11" cy="11" r="7"/>
            <path d="M21 21l-4.35-4.35"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8"  y1="11" x2="14" y2="11"/>
          </svg>
          <span>Click to zoom</span>
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="volley-card-body">
        <div className="volley-card-header">
          <div className="volley-icon"><Icon /></div>
          <div>
            <h3 className="volley-name">{volley.name}</h3>
            <span className={`tag tag-${diffColor}`}>{DIFFICULTY_LABEL[volley.difficulty]}</span>
          </div>
        </div>
        <p className="volley-tagline">{volley.tagline}</p>
        <ul className="volley-tips">
          {volley.tips.map((tip, i) => (
            <li key={i}><CheckIcon />{tip}</li>
          ))}
        </ul>
      </div>

    </div>
  );
}

/* ─ Icons ─ */
function NetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="8" width="18" height="1.5" rx="1" fill="currentColor" stroke="none" />
      <line x1="3" y1="9.5" x2="3" y2="20" strokeLinecap="round" />
      <line x1="21" y1="9.5" x2="21" y2="20" strokeLinecap="round" />
      <line x1="7" y1="9.5" x2="7" y2="20" strokeDasharray="2 3" />
      <line x1="12" y1="9.5" x2="12" y2="20" strokeDasharray="2 3" />
      <line x1="17" y1="9.5" x2="17" y2="20" strokeDasharray="2 3" />
      <line x1="3" y1="13" x2="21" y2="13" strokeDasharray="2 3" />
      <line x1="3" y1="17" x2="21" y2="17" strokeDasharray="2 3" />
    </svg>
  );
}

function FistIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M9 11V5a2 2 0 014 0v3" />
      <path d="M13 8V4a2 2 0 014 0v4" />
      <path d="M5 11a2 2 0 012-2h1" />
      <path d="M17 8a2 2 0 012 2v6a5 5 0 01-5 5H9a5 5 0 01-5-5v-5a2 2 0 012-2h1" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
      <circle cx="8" cy="8" r="7" fill="rgba(219,39,119,.12)" />
      <path d="M5 8l2 2 4-4" stroke="#DB2777" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PageArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="16" height="16">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
