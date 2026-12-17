import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar({ theme = 'light', onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (id) => {
    setMenuOpen(false);
    onNavigate?.(id);
  };

  return (
    <>
      <nav className={`halvern-nav ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
        <a
          className="nav-brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLink('top');
          }}
        >
          HALVERN
        </a>

        <ul className="nav-links">
          <li>
            <button type="button" onClick={() => handleLink('residences')}>
              Residences
            </button>
          </li>
          <li>
            <button type="button" onClick={() => handleLink('amenities')}>
              Amenities
            </button>
          </li>
          <li>
            <button type="button" onClick={() => handleLink('location')}>
              Location
            </button>
          </li>
          <li>
            <button type="button" onClick={() => handleLink('contact')}>
              Contact
            </button>
          </li>
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-btn-outline"
            onClick={() => handleLink('contact')}
          >
            BOOK A VIEWING
          </button>
          <button
            type="button"
            className="nav-menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <span>MENU</span>
            <Menu size={13} strokeWidth={2} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="menu-overlay" role="dialog" aria-modal="true">
          <div className="menu-overlay-top">
            <span className="nav-brand" style={{ color: '#fff' }}>
              HALVERN
            </span>
            <button
              type="button"
              className="menu-close-btn"
              onClick={() => setMenuOpen(false)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                CLOSE <X size={13} />
              </span>
            </button>
          </div>

          <div className="menu-grid">
            <div className="menu-big-links">
              <button type="button" onClick={() => handleLink('top')}>
                01. The Architecture
              </button>
              <button type="button" onClick={() => handleLink('residences')}>
                02. Residences &amp; Plans
              </button>
              <button type="button" onClick={() => handleLink('daylight')}>
                03. Daylight Study
              </button>
              <button type="button" onClick={() => handleLink('amenities')}>
                04. Garden &amp; Pool
              </button>
              <button type="button" onClick={() => handleLink('location')}>
                05. Coastal Location
              </button>
              <button type="button" onClick={() => handleLink('contact')}>
                06. Book a Viewing
              </button>
            </div>

            <div className="menu-meta">
              <div>
                <strong>Sales Gallery</strong>
                42 Coast Road, Limassol 3042
                <br />
                Open daily, 10:00 – 18:00
              </div>
              <div>
                <strong>Private Enquiries</strong>
                info@halvern.com
                <br />
                +357 25 000 000
              </div>
              <div>
                <strong>Architecture</strong>
                Honed limestone, anodized bronze louvers, and forty-metre sea-facing pool.
              </div>
            </div>
          </div>

          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.42)' }}>
            © 2026 HALVERN COASTAL RESIDENCES
          </div>
        </div>
      )}
    </>
  );
}
