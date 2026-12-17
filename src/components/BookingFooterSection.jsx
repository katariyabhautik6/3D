import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function BookingFooterSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('A residence in the towers');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <>
      <section id="contact" className="booking-hero">
        <img
          src="/assets/booking-tower.jpg"
          alt="Halvern limestone and bronze tower surrounded by Mediterranean pines"
          className="booking-bg-photo"
        />
        <div className="booking-bg-scrim" />

        <div className="booking-inner">
          <div>
            <div className="booking-eyebrow">Plan Your Visit</div>
            <h2 className="section-heading-lg">
              Come and see
              <br />
              the plan in person.
            </h2>
          </div>

          <div className="booking-form-card">
            <h3>Book a private viewing</h3>
            <p className="booking-form-sub">
              We will set aside an hour in our gallery.
            </p>

            {submitted ? (
              <div className="booking-success">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <CheckCircle2 size={18} color="#1b4973" />
                  <strong>Private viewing requested</strong>
                </div>
                Thank you, {name}. Our gallery team has reserved an enquiry for{' '}
                <strong>{interest}</strong> and will reply to {email}.
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  style={{
                    display: 'block',
                    marginTop: 12,
                    background: 'none',
                    border: 'none',
                    color: '#1b4973',
                    textDecoration: 'underline',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-field">
                  <label htmlFor="visitor-name">Name</label>
                  <input
                    id="visitor-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="visitor-email">Email</label>
                  <input
                    id="visitor-email"
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="visitor-interest">I&apos;m interested in</label>
                  <select
                    id="visitor-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                  >
                    <option value="A residence in the towers">
                      A residence in the towers
                    </option>
                    <option value="A four-bedroom dual-aspect home">
                      A four-bedroom dual-aspect home
                    </option>
                    <option value="A rooftop garden pergola penthouse">
                      A rooftop garden pergola penthouse
                    </option>
                  </select>
                </div>

                <button type="submit" className="booking-submit-btn">
                  <span>Request a viewing</span>
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="halvern-footer">
        <div className="footer-top">
          <div>
            <p className="footer-tagline">
              Come and see
              <br />
              the plan in person.
            </p>
            <div className="footer-wordmark">HALVERN</div>
            <button
              type="button"
              className="footer-cta-pill"
              onClick={() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Book a private viewing
            </button>
          </div>

          <div className="footer-col">
            <h4>Residences</h4>
            <ul>
              <li>Tower A</li>
              <li>Tower B</li>
              <li>Courtyard Villas</li>
              <li>The Penthouses</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Sales Gallery</h4>
            <ul>
              <li>42 Coast Road</li>
              <li>Limassol 3042</li>
              <li>Open daily, 10:00 to 18:00</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul>
              <li>info@halvern.com</li>
              <li>+357 25 000 000</li>
              <li>Instagram</li>
              <li>LinkedIn</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Architecture by Studio Halvern</span>
          <span>© 2026 Halvern Coastal Residences</span>
        </div>
      </footer>
    </>
  );
}
