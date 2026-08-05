import { NavLink, useLocation } from "react-router-dom";
import { useState } from "react";

const NAV_LINKS = [
  {
    to: "/",
    label: "Upload",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1v9M4 4l4-3 4 3M2 12h12v2H2v-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    to: "/dependency-graph",
    label: "Graph",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="3" r="2" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="2.5" cy="12" r="2" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="13.5" cy="12" r="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M7 5l-3.5 5M9 5l3.5 5M5 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    to: "/chat",
    label: "Ask",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M14 1H2a1 1 0 00-1 1v8a1 1 0 001 1h2v3l3-3h7a1 1 0 001-1V2a1 1 0 00-1-1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    to: "/summary",
    label: "Summary",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 4h10M3 7h10M3 10h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="navbar">
      {/* Logo */}
      <NavLink to="/" className="navbar__logo" onClick={() => setMobileOpen(false)}>
        <span className="navbar__logo-icon">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="10" stroke="#6366f1" strokeWidth="1.5"/>
            <circle cx="11" cy="11" r="4" fill="#6366f1" fillOpacity="0.2" stroke="#6366f1" strokeWidth="1.5"/>
            <path d="M11 1v4M11 17v4M1 11h4M17 11h4" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </span>
        <span className="navbar__logo-text">
          Dev<span className="navbar__logo-accent">Mind</span>
        </span>
      </NavLink>

      {/* Desktop links */}
      <ul className="navbar__links">
        {NAV_LINKS.map(({ to, label, icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `navbar__link${isActive ? " navbar__link--active" : ""}`
              }
            >
              <span className="navbar__link-icon">{icon}</span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Badge */}
      <div className="navbar__badge">
        <span className="navbar__badge-dot" />
        Round 1 MVP
      </div>

      {/* Mobile hamburger */}
      <button
        className="navbar__hamburger"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle navigation"
      >
        <span className={`navbar__hamburger-bar${mobileOpen ? " open" : ""}`} />
        <span className={`navbar__hamburger-bar${mobileOpen ? " open" : ""}`} />
        <span className={`navbar__hamburger-bar${mobileOpen ? " open" : ""}`} />
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="navbar__mobile-drawer">
          <ul className="navbar__mobile-links">
            {NAV_LINKS.map(({ to, label, icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    `navbar__mobile-link${isActive ? " navbar__mobile-link--active" : ""}`
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="navbar__link-icon">{icon}</span>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}