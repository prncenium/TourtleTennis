import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const TURTLE_IMG = 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781816202/edited-photo_u8ia4l.png';

/* Plays once every time the Home page mounts (hard reload or client-side
   nav back to "/"): 4 real cloud shapes hover on screen — the two center
   ones flank the Tourtle mascot + ball, then on exit those two slide hard
   apart (left ↔ right, like doors opening) while the corner clouds drift
   off and everything fades to reveal the page underneath. */
export default function IntroSplash() {
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const holdMs = reduced ? 450 : 2000;
    const fadeMs = reduced ? 150 : 800;

    document.body.style.overflow = 'hidden';

    const t1 = setTimeout(() => setLeaving(true), holdMs);
    const t2 = setTimeout(() => {
      setDone(true);
      document.body.style.overflow = '';
    }, holdMs + fadeMs);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
  }, []);

  if (done) return null;

  return createPortal(
    <div className={`intro-splash ${leaving ? 'is-leaving' : ''}`} aria-hidden="true">
      {/* Corner clouds — just hover and fade out */}
      <Cloud className="intro-cloud-corner intro-cloud-tl" />
      <Cloud className="intro-cloud-corner intro-cloud-br" />

      {/* The two "door" clouds — slide hard apart on exit */}
      <Cloud className="intro-cloud-door intro-cloud-mid-left" />
      <Cloud className="intro-cloud-door intro-cloud-mid-right" />

      <div className="intro-gear">
        <img src={TURTLE_IMG} alt="Tourtle" className="intro-turtle" />
        <BallIcon className="intro-ball" />
      </div>

      <div className="intro-brand">Tourtle Tennis</div>
    </div>,
    document.body
  );
}

function Cloud({ className }) {
  return (
    <div className={`intro-cloud ${className}`}>
      <span className="intro-cloud-bump intro-cloud-bump-1" />
      <span className="intro-cloud-bump intro-cloud-bump-2" />
      <span className="intro-cloud-bump intro-cloud-bump-3" />
    </div>
  );
}

function BallIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#CDDC39" stroke="#AFB42B" strokeWidth="1" />
      <path d="M4.5 6.5C7 9 7 15 4.5 17.5"  stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M19.5 6.5C17 9 17 15 19.5 17.5" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
