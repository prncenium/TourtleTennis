import { Link } from 'react-router-dom';
import TennisCourt3D from '../components/TennisCourt3D.jsx';
import TennisDecor from '../components/TennisDecor.jsx';

const TOPICS = [
  {
    to: '/court',
    icon: <RulerIcon />,
    label: 'Court Dimensions',
    desc: 'Every official measurement — baselines, sidelines, service boxes, net height.',
    color: '#2E7D32',
    bg: 'rgba(46,125,50,.1)',
  },
  {
    to: '/rules',
    icon: <ClipboardIcon />,
    label: 'Rules of Tennis',
    desc: '12 essential rules covering basic play, boundaries, penalties and serve rules.',
    color: '#DB2777',
    bg: 'rgba(219,39,119,.1)',
  },
  {
    to: '/scoring',
    icon: <TrophyIcon />,
    label: 'Scoring System',
    desc: 'Love → 15 → 30 → 40 → Game. Deuce, Advantage — all explained simply.',
    color: '#CA8A04',
    bg: 'rgba(202,138,4,.1)',
  },
  {
    to: '/serve',
    icon: <ServeIcon />,
    label: 'Serve Mechanics',
    desc: 'Continental grip, service direction, fault rules and double fault explained.',
    color: '#7C3AED',
    bg: 'rgba(124,58,237,.1)',
  },
  {
    to: '/techniques',
    icon: <SwingIcon />,
    label: 'Groundstrokes',
    desc: 'Forehand and backhand fundamentals — the two strokes that control every rally.',
    color: '#0891B2',
    bg: 'rgba(8,145,178,.1)',
  },
  {
    to: '/volleys',
    icon: <NetIcon />,
    label: 'Types of Volley',
    desc: '8 net play shots — from the basic forehand volley to the overhead smash.',
    color: '#DC2626',
    bg: 'rgba(220,38,38,.1)',
  },
  {
    to: '/forehand',
    icon: <TargetIcon />,
    label: 'Forehand Theory',
    desc: '7-step breakdown: grip, unit turn, lag, contact, follow-through + cue words.',
    color: '#DB2777',
    bg: 'rgba(219,39,119,.1)',
  },
  {
    to: '/backhand',
    icon: <RotateIcon />,
    label: 'Backhand Theory',
    desc: 'Two-handed (beginner) and one-handed (advanced) — complete coaching guide.',
    color: '#059669',
    bg: 'rgba(5,150,105,.1)',
  },
];

export default function Home() {
  return (
    <div className="home-page">
      <TennisDecor />

      {/* ── Hero ── */}
      <section className="home-hero">
        <div className="container">
          <div className="home-hero-grid">

            <div className="home-hero-copy">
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
                From court dimensions to serve mechanics, volley types to backhand theory —
                everything a tennis player needs, beautifully organised.
              </p>
              <a href="#topics" className="btn btn-primary home-cta">
                <PlayIcon /> Explore Topics
              </a>
            </div>

            <div className="hero-court home-court-wrap" aria-label="Interactive 3D tennis court">
              <div style={{ position:'absolute', inset:0, borderRadius:'inherit', overflow:'hidden' }}>
                <TennisCourt3D />
              </div>
              <div className="hero-court-badge">Move cursor to rotate</div>
            </div>

          </div>

          {/* stat strip */}
          <div className="home-stats">
            {[
              { val:'8',  lbl:'Topics'           },
              { val:'12', lbl:'Rules'             },
              { val:'8',  lbl:'Volley Types'      },
              { val:'7',  lbl:'Forehand Steps'    },
              { val:'9',  lbl:'Backhand Steps'    },
              { val:'6',  lbl:'Court Dimensions'  },
            ].map(s => (
              <div key={s.lbl} className="home-stat">
                <span className="home-stat-val">{s.val}</span>
                <span className="home-stat-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Topic Cards ── */}
      <section id="topics" className="home-topics">
        <div className="container">
          <div className="section-head" style={{ marginBottom:40 }}>
            <div className="section-chip"><span className="dot" />Choose Your Topic</div>
            <h2>Where do you want to start?</h2>
            <p className="section-sub">
              Each topic is its own focused page — no endless scrolling, just what you need.
            </p>
          </div>

          <div className="topic-grid">
            {TOPICS.map(t => (
              <TopicCard key={t.to} {...t} />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

function TopicCard({ to, icon, label, desc, color, bg }) {
  return (
    <Link to={to} className="topic-card" style={{ '--card-color': color, '--card-bg': bg }}>
      <div className="topic-icon" style={{ background: bg, color }}>
        {icon}
      </div>
      <div className="topic-copy">
        <h3>{label}</h3>
        <p>{desc}</p>
      </div>
      <div className="topic-arrow" style={{ color }}>
        <ArrowIcon />
      </div>
    </Link>
  );
}

/* ─ Icons ─ */
function PlayIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 3l14 9-14 9V3z" /></svg>;
}
function RulerIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 12l18-9-9 18-2-7-7-2z" /></svg>;
}
function ClipboardIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" /></svg>;
}
function TrophyIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9H3V5h3M18 9h3V5h-3M8 21h8M12 21v-4M9 9a3 3 0 006 0V5H9v4z" /></svg>;
}
function ServeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6" /><line x1="13.5" y1="13.5" x2="21" y2="21" strokeWidth="3" /><line x1="3" y1="9" x2="15" y2="9" /><line x1="9" y1="3" x2="9" y2="15" /></svg>;
}
function SwingIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 19l7-7M12 12l2-2M14 10l3-3M17 7l2-2" /><circle cx="19" cy="5" r="2" /><path d="M3 21h18" /></svg>;
}
function NetIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="3" y1="8" x2="21" y2="8" strokeWidth="2.5" /><line x1="3" y1="8" x2="3" y2="18" /><line x1="21" y1="8" x2="21" y2="18" /><line x1="8" y1="8" x2="8" y2="18" strokeDasharray="2 3" /><line x1="12" y1="8" x2="12" y2="18" strokeDasharray="2 3" /><line x1="16" y1="8" x2="16" y2="18" strokeDasharray="2 3" /><line x1="3" y1="12" x2="21" y2="12" strokeDasharray="2 3" /><line x1="3" y1="16" x2="21" y2="16" strokeDasharray="2 3" /></svg>;
}
function TargetIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>;
}
function RotateIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 12a9 9 0 109-9M3 12V7M3 12H8" /></svg>;
}
function ArrowIcon() {
  return <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" /></svg>;
}
