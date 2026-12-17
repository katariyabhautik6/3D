import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FLOOR_PLANS } from '../data/halvernData';

function BlueprintSvg({ variant }) {
  if (variant === 'four-bed') {
    return (
      <svg viewBox="0 0 360 210" width="100%" height="100%" style={{ maxWidth: 330 }}>
        <rect x="24" y="24" width="312" height="162" fill="none" stroke="#ffffff" strokeWidth="2.2" />
        <rect x="24" y="24" width="44" height="162" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.7)" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="292" y="24" width="44" height="162" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.7)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="145" y1="24" x2="145" y2="186" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="225" y1="24" x2="225" y2="186" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="68" y1="105" x2="145" y2="105" stroke="rgba(255,255,255,0.85)" strokeWidth="1.3" />
        <line x1="225" y1="84" x2="292" y2="84" stroke="rgba(255,255,255,0.85)" strokeWidth="1.3" />
        <line x1="225" y1="136" x2="292" y2="136" stroke="rgba(255,255,255,0.85)" strokeWidth="1.3" />
        <rect x="160" y="48" width="50" height="20" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
        <rect x="172" y="76" width="26" height="14" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        <rect x="164" y="122" width="42" height="24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
        <rect x="82" y="42" width="38" height="32" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <rect x="82" y="128" width="38" height="32" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <rect x="242" y="38" width="34" height="28" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <rect x="242" y="148" width="34" height="26" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <text x="185" y="108" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="8" fontFamily="monospace">
          LIVING / DINING
        </text>
        <text x="46" y="108" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="7" fontFamily="monospace" transform="rotate(-90 46 108)">
          WEST TERRACE
        </text>
        <text x="314" y="108" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="7" fontFamily="monospace" transform="rotate(90 314 108)">
          EAST TERRACE
        </text>
      </svg>
    );
  }

  if (variant === 'penthouse') {
    return (
      <svg viewBox="0 0 360 210" width="100%" height="100%" style={{ maxWidth: 330 }}>
        <rect x="18" y="18" width="324" height="174" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" strokeDasharray="4 3" />
        {[36, 56, 76, 96, 116, 136].map((x) => (
          <line key={x} x1={x} y1="18" x2={x} y2="62" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        ))}
        <rect x="54" y="54" width="252" height="114" fill="rgba(27,73,115,0.55)" stroke="#ffffff" strokeWidth="2.2" />
        <rect x="242" y="26" width="84" height="22" fill="rgba(125,212,255,0.25)" stroke="rgba(160,230,255,0.9)" strokeWidth="1.2" />
        <text x="284" y="40" textAnchor="middle" fill="rgba(200,240,255,0.9)" fontSize="7" fontFamily="monospace">
          ROOF POOL
        </text>
        <line x1="142" y1="54" x2="142" y2="168" stroke="#ffffff" strokeWidth="1.4" />
        <line x1="234" y1="54" x2="234" y2="168" stroke="#ffffff" strokeWidth="1.4" />
        <line x1="54" y1="112" x2="142" y2="112" stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
        <line x1="234" y1="112" x2="306" y2="112" stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
        <rect x="164" y="76" width="48" height="22" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
        <circle cx="188" cy="134" r="16" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
        <text x="188" y="114" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="8" fontFamily="monospace">
          PAVILION SALON
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 210" width="100%" height="100%" style={{ maxWidth: 330 }}>
      <rect x="30" y="26" width="300" height="158" fill="none" stroke="#ffffff" strokeWidth="2.2" />
      <rect x="30" y="26" width="56" height="158" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.75)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="196" y1="26" x2="196" y2="184" stroke="#ffffff" strokeWidth="1.5" />
      <line x1="196" y1="92" x2="330" y2="92" stroke="rgba(255,255,255,0.85)" strokeWidth="1.3" />
      <line x1="196" y1="138" x2="330" y2="138" stroke="rgba(255,255,255,0.85)" strokeWidth="1.3" />
      <line x1="86" y1="128" x2="196" y2="128" stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
      <rect x="104" y="46" width="66" height="22" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
      <rect x="118" y="80" width="38" height="20" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="220" y="42" width="44" height="34" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="220" y="102" width="38" height="26" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="220" y="148" width="38" height="26" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <text x="58" y="106" textAnchor="middle" fill="rgba(255,255,255,0.68)" fontSize="7" fontFamily="monospace" transform="rotate(-90 58 106)">
        WEST LOGGIA
      </text>
      <text x="141" y="158" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="8" fontFamily="monospace">
        SALON &amp; KITCHEN
      </text>
    </svg>
  );
}

// Precisely aligned clickable floor bands over tower-elevation.jpg (Podium + Levels 01-12 + Roof)
const INTERACTIVE_FLOORS = [
  { level: 13, planId: 'pergola', top: 16.8, height: 5.2, label: 'Roof', aspect: '360° Roof Pergola & Sea Terrace' },
  { level: 12, planId: 'both-four', top: 22.0, height: 4.3, label: '12', aspect: 'High-Altitude Dual Horizon' },
  { level: 11, planId: 'both-four', top: 26.3, height: 4.3, label: '11', aspect: 'Upper Sea & Coastline View' },
  { level: 10, planId: 'both-four', top: 30.6, height: 4.3, label: '10', aspect: 'Four Bedrooms, Dual Aspect' },
  { level: 9, planId: 'both-four', top: 34.9, height: 4.3, label: '09', aspect: 'Elevated West & East Light' },
  { level: 8, planId: 'west-three', top: 39.2, height: 4.3, label: '08', aspect: 'Open Bay Horizon Salon' },
  { level: 7, planId: 'west-three', top: 43.5, height: 4.3, label: '07', aspect: 'Three Bedrooms, West Light' },
  { level: 6, planId: 'west-three', top: 47.8, height: 4.3, label: '06', aspect: 'Mid-Rise Sea & Terrace' },
  { level: 5, planId: 'west-three', top: 52.1, height: 4.3, label: '05', aspect: 'Golden Hour Living & Loggia' },
  { level: 4, planId: 'west-three', top: 56.4, height: 4.3, label: '04', aspect: 'Coastal Pine & Sea Level' },
  { level: 3, planId: 'west-three', top: 60.7, height: 4.3, label: '03', aspect: 'Courtyard Canopy & Water' },
  { level: 2, planId: 'west-three', top: 65.0, height: 4.3, label: '02', aspect: 'Garden Deck & Ocean View' },
  { level: 1, planId: 'west-three', top: 69.3, height: 4.3, label: '01', aspect: 'Podium Terrace Residence' },
  { level: 0, planId: 'west-three', top: 73.6, height: 12.2, label: 'Lobby', aspect: 'Double-Height Limestone Lobby & Pool' },
];

function getFloorInteriorVisual(level) {
  if (level === 13) {
    return {
      src: '/assets/amenity-pool.jpg',
      alt: 'Roof pavilion and sea-facing terrace',
      pos: 'center center',
      filter: 'brightness(1.03) contrast(1.04)',
    };
  }
  if (level === 0) {
    return {
      src: '/assets/booking-tower.jpg',
      alt: 'Double-height podium lobby and garden terrace',
      pos: 'center 82%',
      filter: 'brightness(1.05) contrast(1.03)',
    };
  }
  if (level >= 9) {
    return {
      src: '/assets/interior-golden.jpg',
      alt: `Level ${level} upper residence interior`,
      pos: 'center 42%',
      filter: 'brightness(1.04) contrast(1.03) saturate(0.95)',
    };
  }
  if (level <= 3) {
    return {
      src: '/assets/interior-golden.jpg',
      alt: `Level ${level} coastal residence interior`,
      pos: '38% 58%',
      filter: 'brightness(1.0) contrast(1.04) saturate(1.06)',
    };
  }
  return {
    src: '/assets/interior-golden.jpg',
    alt: `Level ${level} sea-facing residence interior`,
    pos: 'center 52%',
    filter: 'brightness(1.02) contrast(1.03)',
  };
}

export default function ResidencesSection({ onEnterInside }) {
  const [selectedLevel, setSelectedLevel] = useState(2);
  const [hoveredLevel, setHoveredLevel] = useState(null);
  const [viewMode, setViewMode] = useState('interior'); // 'interior' | 'blueprint'
  const [showGrid, setShowGrid] = useState(false);

  const activeFloor =
    INTERACTIVE_FLOORS.find((f) => f.level === selectedLevel) || INTERACTIVE_FLOORS[11];

  const selectedPlan =
    FLOOR_PLANS.find((p) => p.id === activeFloor.planId) || FLOOR_PLANS[0];

  const interiorVisual = getFloorInteriorVisual(activeFloor.level);

  const handleFloorClick = (fl) => {
    setSelectedLevel(fl.level);
    setViewMode('interior');
  };

  return (
    <section id="residences" className="residences-section">
      <div className="residences-watermark">HALVERN</div>

      <div className="residences-grid">
        {/* Left: Editorial Headline + Show Grid */}
        <div className="residences-intro">
          <h2 className="section-heading-lg">
            Choose a floor.
            <br />
            See its plan.
          </h2>

          <p className="residences-hint">
            Click any floor on the tower to step inside its residence.
          </p>

          <button
            type="button"
            className={`show-grid-toggle ${showGrid ? 'active' : ''}`}
            onClick={() => setShowGrid((v) => !v)}
          >
            <span className="toggle-dot" />
            <span>Show grid</span>
          </button>
        </div>

        {/* Center: Photorealistic Tower Elevation with Every Floor Clickable */}
        <div className="tower-elevation-wrap">
          <div className={`tower-grid-overlay ${showGrid ? 'visible' : ''}`} />

          <div className="tower-photo-frame">
            <img
              src="/assets/tower-elevation.jpg"
              alt="Halvern tower architectural front elevation"
              className="tower-elevation-photo"
            />

            {INTERACTIVE_FLOORS.map((fl) => {
              const isSelected = selectedLevel === fl.level;
              const isHovered = hoveredLevel === fl.level;

              return (
                <button
                  key={fl.level}
                  type="button"
                  aria-label={`Inspect floor ${fl.label}`}
                  className={`tower-floor-hitbox ${fl.level === 0 ? 'podium-hitbox' : ''} ${
                    isSelected ? 'selected' : ''
                  } ${isHovered ? 'hovered' : ''}`}
                  style={{
                    top: `${fl.top}%`,
                    height: `${fl.height}%`,
                  }}
                  onMouseEnter={() => setHoveredLevel(fl.level)}
                  onMouseLeave={() => setHoveredLevel(null)}
                  onClick={() => handleFloorClick(fl)}
                >
                  {(showGrid || isSelected || isHovered) && (
                    <span className={`tower-floor-tag ${isSelected ? 'active' : ''}`}>
                      {fl.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile quick floor selector pills (touch-friendly on small screens) */}
          <div className="mobile-floor-strip" aria-label="Quick floor selector">
            {INTERACTIVE_FLOORS.slice()
              .reverse()
              .map((fl) => (
                <button
                  key={`m-${fl.level}`}
                  type="button"
                  className={`mobile-floor-pill ${selectedLevel === fl.level ? 'active' : ''}`}
                  onClick={() => handleFloorClick(fl)}
                >
                  {fl.label}
                </button>
              ))}
          </div>
        </div>

        {/* Right: Real Interior View + Toggleable CAD Plan for Selected Floor */}
        <div className="plan-card">
          <div className="plan-visual-stage">
            {viewMode === 'interior' ? (
              <div className="plan-interior-wrap">
                <img
                  key={`floor-img-${activeFloor.level}`}
                  src={interiorVisual.src}
                  alt={interiorVisual.alt}
                  className="plan-interior-photo"
                  style={{
                    objectPosition: interiorVisual.pos,
                    filter: interiorVisual.filter,
                  }}
                />
                <div className="plan-interior-scrim" />
                <span className="plan-blueprint-label">
                  {activeFloor.level === 0
                    ? 'GROUND LOBBY · REAL VIEW'
                    : activeFloor.level === 13
                    ? 'ROOF PAVILION · REAL VIEW'
                    : `FLOOR ${activeFloor.label} · REAL INTERIOR`}
                </span>
              </div>
            ) : (
              <div className="plan-blueprint-box">
                <span className="plan-blueprint-label">
                  {selectedPlan.floorTag} · CAD PLAN
                </span>
                <span className="plan-blueprint-compass">{selectedPlan.orientation}</span>
                <BlueprintSvg variant={selectedPlan.blueprintVariant} />
              </div>
            )}

            {/* Toggle between Real Interior and CAD Plan */}
            <div className="plan-mode-switch" role="tablist" aria-label="Floor view mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'interior'}
                className={`plan-mode-btn ${viewMode === 'interior' ? 'active' : ''}`}
                onClick={() => setViewMode('interior')}
              >
                Interior
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'blueprint'}
                className={`plan-mode-btn ${viewMode === 'blueprint' ? 'active' : ''}`}
                onClick={() => setViewMode('blueprint')}
              >
                CAD Plan
              </button>
            </div>
          </div>

          <div className="plan-details-body">
            <div className="plan-floor-kicker">
              {activeFloor.level === 0
                ? 'Ground Podium'
                : activeFloor.level === 13
                ? 'Penthouse Roof'
                : `Level ${activeFloor.label}`}{' '}
              — {activeFloor.aspect}
            </div>
            <h3 className="plan-title">{selectedPlan.title}</h3>

            <div className="plan-metrics">
              <div>
                <div className="plan-metric-val">{selectedPlan.internalArea}</div>
                <div className="plan-metric-lbl">Internal</div>
              </div>
              <div>
                <div className="plan-metric-val">{selectedPlan.terraceArea}</div>
                <div className="plan-metric-lbl">Terrace</div>
              </div>
              <div>
                <div className="plan-metric-val">{selectedPlan.bedrooms}</div>
                <div className="plan-metric-lbl">Bedrooms</div>
              </div>
            </div>

            <button
              type="button"
              className="enter-inside-btn"
              onClick={onEnterInside}
            >
              <span>Enter inside daylight study</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
