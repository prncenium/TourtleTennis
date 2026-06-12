import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const LINKS = [
  { to: '/court',      label: 'Court'      },
  { to: '/rules',      label: 'Rules'      },
  { to: '/scoring',    label: 'Scoring'    },
  { to: '/serve',      label: 'Serve'      },
  { to: '/techniques', label: 'Strokes'    },
  { to: '/volleys',    label: 'Volleys'    },
  { to: '/forehand',   label: 'Forehand'   },
  { to: '/backhand',   label: 'Backhand'   },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <nav className="nav-bar" role="navigation" aria-label="Main navigation">
        <Link to="/" className="nav-logo" aria-label="Tourtle Tennis home" onClick={close}>
          <RacketIcon />
          Tourtle Tennis
        </Link>

        <button
          className={`hamburger ${open ? 'open' : ''}`}
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          <span /><span /><span />
        </button>

        <ul className="nav-links" role="list">
          {LINKS.map(l => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Tap-outside overlay — only rendered when drawer is open */}
      {open && (
        <div
          className="drawer-overlay"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <div className={`mobile-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        {LINKS.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            onClick={close}
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </>
  );
}

function RacketIcon() {
  return (
    <svg viewBox="0 0 28 28" fill="none" width="26" height="26" aria-hidden="true">
      <circle cx="11" cy="11" r="9" stroke="#DB2777" strokeWidth="2.2" />
      <line x1="5.5"  y1="11"   x2="16.5" y2="11"   stroke="#DB2777" strokeWidth="1.4" />
      <line x1="11"   y1="5.5"  x2="11"   y2="16.5"  stroke="#DB2777" strokeWidth="1.4" />
      <line x1="7.5"  y1="7.5"  x2="7.5"  y2="14.5"  stroke="#DB2777" strokeWidth="1.2" />
      <line x1="14.5" y1="7.5"  x2="14.5" y2="14.5"  stroke="#DB2777" strokeWidth="1.2" />
      <line x1="5.5"  y1="7.5"  x2="16.5" y2="7.5"   stroke="#DB2777" strokeWidth="1.2" />
      <line x1="5.5"  y1="14.5" x2="16.5" y2="14.5"  stroke="#DB2777" strokeWidth="1.2" />
      <line x1="18.5" y1="18.5" x2="25"   y2="25"    stroke="#DB2777" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
