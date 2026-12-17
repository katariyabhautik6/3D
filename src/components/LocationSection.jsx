import React, { useState } from 'react';
import { LOCATION_LANDMARKS } from '../data/halvernData';

const STRIP_THUMBS = [
  {
    id: 'marina',
    src: '/assets/amenity-facade.jpg',
    label: 'Marina',
    pos: '50% 45%',
  },
  {
    id: 'beach',
    src: '/assets/amenity-pool.jpg',
    label: 'Beach',
    pos: '50% 42%',
  },
  {
    id: 'district',
    src: '/assets/hero-2-slabs.jpg',
    label: 'District',
    pos: '22% 55%',
  },
  {
    id: 'airport',
    src: '/assets/hero-5-complete.jpg',
    label: 'Airport',
    pos: '78% 45%',
  },
];

export default function LocationSection() {
  const [activeId, setActiveId] = useState('marina');

  const activeLandmark =
    LOCATION_LANDMARKS.find((l) => l.id === activeId) || LOCATION_LANDMARKS[0];

  const siteCoords = { x: 640, y: 318 };

  return (
    <section id="location" className="location-section">
      {/* Isometric Blueprint Vector Coastal Map matching 00:21-00:23 */}
      <div className="location-map-svg-wrap">
        <svg
          viewBox="0 0 1200 680"
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
        >
          <defs>
            <pattern id="mapGrid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            </pattern>
            <linearGradient id="seaTint" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#143c63" />
              <stop offset="100%" stopColor="#0b243e" />
            </linearGradient>
            <radialGradient id="siteGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(232, 134, 82, 0.72)" />
              <stop offset="100%" stopColor="rgba(232, 134, 82, 0)" />
            </radialGradient>
          </defs>

          <rect width="1200" height="680" fill="#18446e" />
          <rect width="1200" height="680" fill="url(#mapGrid)" />

          {/* Sea lower-right coastal bay */}
          <path
            d="M 0 460 Q 280 410 540 375 T 890 315 T 1200 260 L 1200 680 L 0 680 Z"
            fill="url(#seaTint)"
            stroke="rgba(165, 222, 255, 0.6)"
            strokeWidth="2"
          />

          {/* Coastal Contour Bathymetry */}
          <path
            d="M 0 510 Q 300 460 580 420 T 940 360 T 1200 305"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray="5 5"
          />
          <path
            d="M 0 565 Q 340 515 620 475 T 990 410 T 1200 355"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
          />

          {/* Architectural Street & Block Grid */}
          <g stroke="rgba(255,255,255,0.18)" fill="rgba(255,255,255,0.04)" strokeWidth="1">
            {[
              [240, 120, 88, 52],
              [345, 110, 96, 56],
              [460, 95, 110, 62],
              [590, 90, 105, 58],
              [715, 85, 92, 54],
              [280, 195, 92, 54],
              [395, 185, 102, 58],
              [520, 178, 95, 52],
              [640, 172, 115, 58],
              [780, 155, 125, 64],
              [930, 130, 110, 56],
              [430, 265, 85, 48],
              [740, 240, 95, 46],
            ].map(([bx, by, bw, bh], i) => (
              <g key={i}>
                <rect x={bx} y={by} width={bw} height={bh} />
                {/* 3D wireframe extrusion offset */}
                <rect
                  x={bx - 4}
                  y={by - 5}
                  width={bw}
                  height={bh}
                  fill="none"
                  stroke="rgba(255,255,255,0.24)"
                />
              </g>
            ))}
          </g>

          {/* Coast Road */}
          <path
            d="M 0 390 Q 320 355 640 318 T 1200 225"
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="3"
          />
          <path
            d="M 330 0 L 455 345 M 625 0 L 640 318 M 870 0 L 840 285"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1.6"
          />

          {/* Marina Harbor Piers */}
          <g stroke="rgba(255,255,255,0.58)" strokeWidth="1.8">
            <path d="M 755 345 L 785 415 L 895 392" fill="none" />
            <line x1="785" y1="340" x2="805" y2="392" />
            <line x1="808" y1="335" x2="828" y2="387" />
            <line x1="831" y1="330" x2="851" y2="382" />
            <line x1="854" y1="325" x2="874" y2="377" />
          </g>

          {/* Active Route Line with smooth animated transition */}
          <line
            key={activeId}
            x1={siteCoords.x}
            y1={siteCoords.y}
            x2={activeLandmark.coords.x}
            y2={activeLandmark.coords.y}
            stroke="#e49263"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="location-route-line"
          />

          {/* Landmark Pins */}
          {LOCATION_LANDMARKS.map((lm) => {
            const isActive = lm.id === activeId;
            return (
              <g
                key={lm.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveId(lm.id)}
              >
                <circle
                  cx={lm.coords.x}
                  cy={lm.coords.y}
                  r={isActive ? 12 : 6}
                  fill={isActive ? 'rgba(228, 146, 99, 0.28)' : 'rgba(255,255,255,0.14)'}
                  stroke={isActive ? '#e49263' : '#ffffff'}
                  strokeWidth="1.5"
                />
                <circle
                  cx={lm.coords.x}
                  cy={lm.coords.y}
                  r="3.5"
                  fill={isActive ? '#e49263' : '#ffffff'}
                />
                <text
                  x={lm.coords.x + 14}
                  y={lm.coords.y + 4}
                  fill="#ffffff"
                  fontSize="11"
                  fontFamily="monospace"
                  opacity={isActive ? 1 : 0.72}
                >
                  {lm.name.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* HALVERN Glowing Terracotta Architectural Footprint */}
          <g transform={`translate(${siteCoords.x}, ${siteCoords.y})`}>
            <circle cx="0" cy="0" r="56" fill="url(#siteGlow)" />
            <rect
              x="-26"
              y="-18"
              width="52"
              height="36"
              fill="#e4d6c3"
              stroke="#e49263"
              strokeWidth="2"
            />
            <rect x="-17" y="-12" width="13" height="24" fill="#c97a4f" />
            <rect x="4" y="-12" width="13" height="24" fill="#c97a4f" />
            <text
              x="0"
              y="-26"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="600"
              letterSpacing="3"
            >
              HALVERN
            </text>
          </g>
        </svg>
      </div>

      {/* Left Editorial Copy & Clean Text Links matching 00:21 */}
      <div className="location-overlay-content">
        <h2 className="section-heading-lg">
          On the coast road,
          <br />
          close to everything.
        </h2>

        <div className="location-landmarks">
          {LOCATION_LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className={`landmark-btn ${activeId === lm.id ? 'active' : ''}`}
              onClick={() => setActiveId(lm.id)}
              onMouseEnter={() => setActiveId(lm.id)}
            >
              <span>{lm.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Clean Architectural Photo Strip matching 00:22-00:23 */}
      <div className="location-strip">
        {STRIP_THUMBS.map((thumb) => (
          <div
            key={thumb.id}
            role="button"
            tabIndex={0}
            className={`location-thumb ${activeId === thumb.id ? 'active' : ''}`}
            onClick={() => setActiveId(thumb.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setActiveId(thumb.id);
            }}
          >
            <img
              src={thumb.src}
              alt={thumb.label}
              className="location-thumb-img"
              style={{ objectPosition: thumb.pos }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
