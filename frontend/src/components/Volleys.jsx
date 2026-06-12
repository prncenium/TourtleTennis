import { useEffect, useRef } from 'react';
import { useFetch } from '../hooks/useFetch.js';

const DIFFICULTY_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const DIFFICULTY_COLOR = { beginner: 'green', intermediate: 'amber', advanced: 'red' };
const CATEGORY_ICON = { standard: NetIcon, aggressive: FistIcon, defensive: ShieldIcon, specialty: StarIcon };

/* ── Volley image URLs ──────────────────────────────────────────────────
   Replace '' with a real Cloudinary URL when ready.
   Keys match the volley name from the API (lowercase, spaces → hyphen).    */
const VOLLEY_IMGS = {
  'forehand-volley':  '',
  'backhand-volley':  '',
  'punch-volley':     '',
  'drop-volley':      '',
  'drive-volley':     '',
  'half-volley':      '',
  'lob-volley':       '',
  'reflex-volley':    '',
};

export default function Volleys() {
  const { data: volleys, loading } = useFetch('/api/volleys');
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="volleys">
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
            alt="Diagram showing Punch Volley, Drive Volley, Drop Volley, and Reflex Volley trajectories with player silhouettes and court layout — sourced from Types of volley PDF"
            className="glass-image volley-diagram-img"
            loading="lazy"
          />
          <p className="volley-diagram-caption">
            Net play is about placement, touch, and reading your opponent — not raw power.
          </p>
        </div>

        {/* 8 volley cards */}
        <div className="volley-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="volley-card skeleton" style={{ minHeight: 200 }} />
              ))
            : (volleys ?? []).map(v => {
                const imgKey = v.name.toLowerCase().replace(/\s+/g, '-');
                return <VolleyCard key={v._id} volley={v} img={VOLLEY_IMGS[imgKey] || ''} />;
              })
          }
        </div>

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

/* ─ VolleyCard ─ */
function VolleyCard({ volley, img }) {
  const Icon = CATEGORY_ICON[volley.category] ?? NetIcon;
  const diffColor = DIFFICULTY_COLOR[volley.difficulty] ?? 'default';

  return (
    <div className="volley-card">

      {/* ── Image strip (real img or placeholder) ── */}
      <div className="volley-img-strip">
        {img
          ? <img src={img} alt={`${volley.name} technique`} loading="lazy" className="volley-img" />
          : <VolleyImgPlaceholder name={volley.name} />
        }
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

/* Styled CSS-only placeholder shown until a real URL is provided */
function VolleyImgPlaceholder({ name }) {
  return (
    <div className="volley-img-placeholder">
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="22" stroke="rgba(219,39,119,.35)" strokeWidth="2" strokeDasharray="5 3" />
        <circle cx="24" cy="24" r="10" stroke="rgba(219,39,119,.45)" strokeWidth="1.8" />
        <path d="M8 24 Q24 10 40 24" stroke="rgba(219,39,119,.4)" strokeWidth="1.6" fill="none" />
        <path d="M8 24 Q24 38 40 24" stroke="rgba(219,39,119,.4)" strokeWidth="1.6" fill="none" />
      </svg>
      <span className="volley-ph-label">{name}</span>
      <span className="volley-ph-sub">Image coming soon</span>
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
