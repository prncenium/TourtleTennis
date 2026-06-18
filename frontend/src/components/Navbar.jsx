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
          <img
            src="https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781816202/edited-photo_u8ia4l.png"
            alt=""
            className="nav-logo-img"
          />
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

