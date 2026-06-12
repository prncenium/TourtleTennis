import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import TennisDecor from './TennisDecor.jsx';

const CRUMB_MAP = {
  '/court':      'Court Dimensions',
  '/rules':      'Rules of Tennis',
  '/scoring':    'Scoring System',
  '/serve':      'Serve Mechanics',
  '/techniques': 'Groundstrokes',
  '/volleys':    'Types of Volley',
  '/forehand':   'Forehand Theory',
  '/backhand':   'Backhand Theory',
};

export default function PageLayout({ children }) {
  const { pathname } = useLocation();
  const label = CRUMB_MAP[pathname] ?? '';

  /* scroll to top on every page navigation */
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);

  return (
    <div className="page-layout">
      <TennisDecor />

      {/* breadcrumb bar */}
      <div className="breadcrumb-bar">
        <div className="container breadcrumb-inner">
          <Link to="/" className="breadcrumb-home">
            <HomeIcon />
            Home
          </Link>
          <span className="breadcrumb-sep" aria-hidden="true">/</span>
          <span className="breadcrumb-current">{label}</span>
        </div>
      </div>

      {/* page content */}
      <div className="page-content">
        {children}
      </div>

      {/* bottom CTA strip */}
      <div className="page-footer-strip">
        <div className="container">
          <span>Explore more topics</span>
          <Link to="/" className="btn btn-secondary btn-sm">
            <GridIcon /> All Topics
          </Link>
        </div>
      </div>
    </div>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" aria-hidden="true">
      <rect x="3" y="3" width="6" height="6" rx="1" /><rect x="11" y="3" width="6" height="6" rx="1" />
      <rect x="3" y="11" width="6" height="6" rx="1" /><rect x="11" y="11" width="6" height="6" rx="1" />
    </svg>
  );
}
