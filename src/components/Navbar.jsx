import React, { useEffect, useState } from 'react';

const NAV_LINKS = [
  { href: '#duo', label: 'Formula' },
  { href: '#process', label: 'Process' },
  { href: '#benefits', label: 'Benefits' },
  { href: '#discovery', label: 'Discovery Kit' },
];

export default function Navbar() {
  const [darkHeader, setDarkHeader] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const darkSections = Array.from(document.querySelectorAll('[data-theme="dark"]'));
    if (!darkSections.length) return undefined;

    const update = () => {
      const probeY = 44;
      const onDark = darkSections.some((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom > probeY;
      });
      setDarkHeader(onDark);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <header className={`vv-nav ${darkHeader ? 'is-dark' : ''}`}>
        <div className="vv-nav-inner">
          <a href="#top" className="vv-brand" aria-label="VeraVitalize home">
            <svg
              className="vv-brand-mark"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M19 4C11.5 4.2 5.5 9.2 5 18.5C5 18.8 5.2 19 5.5 19C14.8 18.5 19.8 12.5 20 5C20 4.4 19.6 4 19 4Z"
                fill="currentColor"
              />
              <path
                d="M6.5 17.5L14.5 9.5"
                stroke={darkHeader ? '#0f1f18' : '#f6f8f7'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>VeraVitalize</span>
          </a>

          <nav aria-label="Primary navigation" className="vv-nav-links">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} className="vv-nav-link">
                <span className="vv-roll-label">
                  <span>{item.label}</span>
                  <span aria-hidden="true">{item.label}</span>
                </span>
              </a>
            ))}
          </nav>

          <a href="#discovery" className="vv-nav-cta">
            <span className="vv-roll-label">
              <span>Request Sample</span>
              <span aria-hidden="true">Request Sample</span>
            </span>
          </a>

          <button
            type="button"
            className="vv-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="vv-mobile-drawer"
            onClick={() => setMenuOpen(true)}
          >
            Menu
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          id="vv-mobile-drawer"
          className="vv-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="vv-drawer-top">
            <span className="vv-brand">VeraVitalize</span>
            <button
              type="button"
              className="vv-menu-btn"
              onClick={() => setMenuOpen(false)}
            >
              Close
            </button>
          </div>
          <ul className="vv-drawer-list">
            {NAV_LINKS.map((item, idx) => (
              <li key={item.href} style={{ '--mi': idx }}>
                <a
                  href={item.href}
                  className="vv-drawer-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#discovery"
            className="vv-btn"
            onClick={() => setMenuOpen(false)}
          >
            Request Sample
          </a>
        </div>
      )}
    </>
  );
}
