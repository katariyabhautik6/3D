import React from 'react';

export default function AmenitiesSection() {
  return (
    <section id="amenities" className="amenities-section">
      <div className="amenities-inner">
        <div className="amenities-header">
          <h2 className="section-heading-lg">
            A garden deck between the
            <br />
            towers, and the sea past the pool.
          </h2>
          <p className="amenities-lead">
            Residences share a forty-metre pool, a double-height clubhouse and a quiet garden deck
            over the podium roof.
          </p>
        </div>

        <div className="amenities-cards">
          <div className="amenity-card">
            <img
              src="/assets/amenity-pool.jpg"
              alt="40-metre sea-facing infinity pool between the Halvern towers"
              style={{ objectPosition: 'center center' }}
            />
          </div>

          <div className="amenity-card">
            <img
              src="/assets/booking-tower.jpg"
              alt="Landscaped limestone garden terrace and Mediterranean pines"
              style={{ objectPosition: 'center 76%' }}
            />
          </div>

          <div className="amenity-card">
            <img
              src="/assets/amenity-facade.jpg"
              alt="Honed limestone and anodized bronze fin facade detail"
              style={{ objectPosition: 'center 24%' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
