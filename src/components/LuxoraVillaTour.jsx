import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  X,
  Check,
  Calendar,
  FileText,
  Sparkles,
  Menu,
} from 'lucide-react';
import VillaWalkthrough3D from './VillaWalkthrough3D.jsx';
import { VILLA_ZONES } from '../three/buildVillaScene.js';

const DOSSIER_TABS = {
  Overview: {
    headline: 'Architectural Serenity Carved in Stone & Light',
    copy: 'Conceived as a seamless dialogue between monumental minimalism and organic warmth, LUXORA spans 10,480 sq.ft of conditioned interior living and 5,500 sq.ft of landscaped terraces.',
    stats: [
      { label: 'Total Estate Area', value: '15,980 sq.ft' },
      { label: 'Bedrooms / Baths', value: '5 Bed · 6.5 Bath' },
      { label: 'Ceiling Height', value: 'Up to 22 ft' },
      { label: 'Offering Price', value: '$18,500,000' },
    ],
  },
  Specifications: {
    headline: 'Museum-Grade Craftsmanship & Materials',
    copy: 'Every surface is sourced directly from European quarries and master ateliers—selected for longevity, tactile richness, and timeless patina.',
    stats: [
      { label: 'Primary Stone', value: 'Roman Travertine' },
      { label: 'Glazing System', value: 'Vitrocsa Swiss' },
      { label: 'Culinary Suite', value: 'Gaggenau 400' },
      { label: 'Bath Fixtures', value: 'Dornbracht' },
    ],
  },
  'Smart Home': {
    headline: 'Invisible Intelligence, Effortless Control',
    copy: 'Integrated Crestron and Lutron HomeWorks automation orchestrates circadian lighting, climate zones, acoustic glazing, and biometric security.',
    stats: [
      { label: 'Automation Core', value: 'Crestron Home' },
      { label: 'Lighting & Shade', value: 'Lutron QS' },
      { label: 'Audio Architecture', value: 'Sonance Invisible' },
      { label: 'Security', value: 'Biometric + 24/7 AI' },
    ],
  },
  Sustainability: {
    headline: 'Net-Zero Ready Coastal Architecture',
    copy: 'Passive solar orientation, deep cantilevered overhangs, geothermal radiant floors, and a concealed 24 kW solar roof array reduce operational energy demand by 68%.',
    stats: [
      { label: 'Solar Array', value: '24 kW + 40 kWh' },
      { label: 'Climate Control', value: 'Geothermal VRF' },
      { label: 'Water Recovery', value: '12,000L Cistern' },
      { label: 'Certification', value: 'LEED Platinum' },
    ],
  },
};

export default function LuxoraVillaTour() {
  const walkthroughRef = useRef(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const isAutoWalkingRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [activeZone, setActiveZone] = useState(VILLA_ZONES[0]);
  const [isAutoWalking, setIsAutoWalking] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dossierOpen, setDossierOpen] = useState(false);
  const [activeDossierTab, setActiveDossierTab] = useState('Overview');
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [brochureSubmitted, setBrochureSubmitted] = useState(false);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    date: '',
    type: 'In-Person Private Tour',
    notes: '',
  });

  useEffect(() => {
    isAutoWalkingRef.current = isAutoWalking;
  }, [isAutoWalking]);

  const handleSceneReady = useCallback(() => {
    setTimeout(() => setIsReady(true), 250);
  }, []);

  // Continuous silky scroll-to-3D-camera synchronization + Auto-Walk
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let lastZoneIndex = '';
    let lastScrolled = false;

    const updateTargetFromScroll = () => {
      if (!walkthroughRef.current) return;
      const scrollableDistance = walkthroughRef.current.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;
      const raw = Math.min(1, Math.max(0, window.scrollY / scrollableDistance));
      targetProgressRef.current = raw;
    };

    const stopAutoWalkOnManualInput = () => {
      if (isAutoWalkingRef.current) {
        setIsAutoWalking(false);
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isAutoWalkingRef.current && walkthroughRef.current) {
        const maxScroll = walkthroughRef.current.offsetHeight - window.innerHeight;
        if (window.scrollY < maxScroll - 2) {
          window.scrollBy(0, dt * 195);
        } else {
          setIsAutoWalking(false);
        }
      }

      const damp = 1 - Math.exp(-dt * 6.0);
      currentProgressRef.current += (targetProgressRef.current - currentProgressRef.current) * damp;

      const t = currentProgressRef.current;
      const scrolledNow = t > 0.015;
      if (scrolledNow !== lastScrolled) {
        lastScrolled = scrolledNow;
        setHasScrolled(scrolledNow);
      }

      const zone =
        VILLA_ZONES.find((z) => t >= z.minT && t < z.maxT) || VILLA_ZONES[VILLA_ZONES.length - 1];
      if (zone.index !== lastZoneIndex) {
        lastZoneIndex = zone.index;
        setActiveZone(zone);
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('wheel', stopAutoWalkOnManualInput, { passive: true });
    window.addEventListener('touchstart', stopAutoWalkOnManualInput, { passive: true });
    updateTargetFromScroll();
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('wheel', stopAutoWalkOnManualInput);
      window.removeEventListener('touchstart', stopAutoWalkOnManualInput);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDossierOpen(false);
        setBookingOpen(false);
        setBrochureModalOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMouseMove = useCallback((e) => {
    mouseRef.current = {
      x: (e.clientX / window.innerWidth - 0.5) * 2,
      y: (e.clientY / window.innerHeight - 0.5) * 2,
    };
  }, []);

  return (
    <div
      className="bg-[#0B0B0A] text-[#F5F2EB] relative selection:bg-[#C8B08E]/30"
      onMouseMove={handleMouseMove}
    >
      {/* Minimal Preloader */}
      {!isReady && (
        <div className="fixed inset-0 z-[100] bg-[#0B0B0A] flex flex-col items-center justify-center px-6">
          <p className="text-[11px] tracking-[0.4em] uppercase text-[#C8B08E] mb-3">
            LUXORA
          </p>
          <p className="font-serif text-2xl md:text-4xl font-light tracking-wide text-[#F5F2EB]/90">
            Entering Villa
          </p>
        </div>
      )}

      {/* Minimal Floating Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-black/50 to-transparent py-5 pointer-events-none">
        <div className="max-w-7xl mx-auto px-5 md:px-10 flex items-center justify-between">
          <button
            onClick={() => {
              setIsAutoWalking(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-left pointer-events-auto"
          >
            <span className="font-serif text-xl md:text-2xl tracking-[0.28em] font-medium block">
              LUXORA
            </span>
            <span className="text-[9px] tracking-[0.35em] uppercase text-[#C8B08E] block -mt-0.5">
              The Art of Living
            </span>
          </button>

          <div className="flex items-center gap-3 pointer-events-auto">
            <nav className="hidden md:flex items-center gap-6 mr-3 text-[11px] tracking-[0.2em] uppercase text-white/75">
              <button
                onClick={() => setDossierOpen(true)}
                className="hover:text-[#C8B08E] transition-colors"
              >
                Dossier
              </button>
              <button
                onClick={() => {
                  setBookingSubmitted(false);
                  setBookingOpen(true);
                }}
                className="hover:text-[#C8B08E] transition-colors"
              >
                Private Viewing
              </button>
            </nav>

            <button
              onClick={() => setIsAutoWalking((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] tracking-[0.18em] uppercase border transition-all backdrop-blur-md ${
                isAutoWalking
                  ? 'bg-[#C8B08E] text-[#0B0B0A] border-[#C8B08E] font-medium'
                  : 'bg-black/35 text-white border-white/20 hover:border-[#C8B08E]'
              }`}
            >
              {isAutoWalking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {isAutoWalking ? 'Pause' : 'Auto-Walk'}
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-full bg-black/35 border border-white/20 text-white backdrop-blur-md"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-[#0B0B0A]/95 backdrop-blur-xl flex flex-col justify-between p-8">
          <div className="flex justify-between items-center">
            <span className="font-serif text-2xl tracking-[0.28em]">LUXORA</span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-full border border-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col gap-6 font-serif text-3xl">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setDossierOpen(true);
              }}
              className="text-left"
            >
              Property Dossier
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setBookingSubmitted(false);
                setBookingOpen(true);
              }}
              className="text-left"
            >
              Book Private Viewing
            </button>
          </div>
          <p className="text-xs tracking-[0.2em] uppercase text-white/40">
            Point Dume Ridge · Malibu
          </p>
        </div>
      )}

      {/* CONTINUOUS CONNECTED 3D HOUSE WALKTHROUGH */}
      <main ref={walkthroughRef} className="relative h-[1200vh] bg-[#0B0B0A]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <VillaWalkthrough3D
            progressRef={currentProgressRef}
            mouseRef={mouseRef}
            onReady={handleSceneReady}
          />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(11,11,10,0.46)_100%)]" />

          {/* Minimal Information Appearing During Scrolling (no white dots, no side line) */}
          <div
            className={`pointer-events-none absolute bottom-7 left-5 md:left-10 z-30 transition-all duration-700 ease-out ${
              hasScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#C8B08E]/90 mb-0.5">
              {activeZone.index}
            </p>
            <h1 className="font-serif text-2xl md:text-3xl font-light text-[#F5F2EB] drop-shadow-md">
              {activeZone.name}
            </h1>
            <p className="text-[11px] tracking-[0.16em] uppercase text-white/60 mt-0.5">
              {activeZone.note}
            </p>
          </div>
        </div>
      </main>

      {/* PROPERTY DOSSIER MODAL */}
      {dossierOpen && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#F5F2EB] text-[#0B0B0A] p-6 md:p-10 relative shadow-2xl">
            <button
              onClick={() => setDossierOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-black/5 hover:bg-black/10 text-black/70"
              aria-label="Close dossier"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs tracking-[0.3em] uppercase text-[#8A7356] mb-2">
              Architectural Dossier
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-light mb-6">
              Engineered for Timeless Living
            </h2>

            <div className="flex flex-wrap gap-2 border-b border-black/10 pb-4 mb-7">
              {Object.keys(DOSSIER_TABS).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveDossierTab(tab)}
                  className={`px-4 py-2 rounded-full text-xs tracking-[0.18em] uppercase transition-all ${
                    activeDossierTab === tab
                      ? 'bg-[#0B0B0A] text-[#F5F2EB]'
                      : 'bg-black/5 text-black/70 hover:bg-black/10'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <h3 className="font-serif text-2xl md:text-3xl mb-3">
              {DOSSIER_TABS[activeDossierTab].headline}
            </h3>
            <p className="text-black/75 leading-relaxed mb-7 text-sm md:text-base">
              {DOSSIER_TABS[activeDossierTab].copy}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-7">
              {DOSSIER_TABS[activeDossierTab].stats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-2xl bg-white border border-black/5 shadow-sm"
                >
                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/50 mb-1">
                    {stat.label}
                  </p>
                  <p className="font-serif text-xl text-[#0B0B0A]">{stat.value}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setDossierOpen(false);
                setBrochureSubmitted(false);
                setBrochureModalOpen(true);
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0B0B0A] text-[#F5F2EB] text-xs tracking-[0.2em] uppercase hover:bg-[#23211E] transition-colors"
            >
              <FileText className="w-4 h-4 text-[#C8B08E]" />
              <span>Request Private Brochure</span>
            </button>
          </div>
        </div>
      )}

      {/* PRIVATE BROCHURE MODAL */}
      {brochureModalOpen && (
        <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-3xl bg-[#141312] border border-white/15 p-7 relative">
            <button
              onClick={() => setBrochureModalOpen(false)}
              className="absolute top-5 right-5 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {brochureSubmitted ? (
              <div className="text-center py-6">
                <Sparkles className="w-8 h-8 text-[#C8B08E] mx-auto mb-3" />
                <h3 className="font-serif text-2xl mb-2">Dossier Dispatched</h3>
                <p className="text-xs text-white/70">
                  The architectural monograph and floorplans have been sent to your inbox.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBrochureSubmitted(true);
                }}
                className="space-y-4"
              >
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#C8B08E]">
                  Confidential Monograph
                </p>
                <h3 className="font-serif text-3xl">Request Private Brochure</h3>
                <input
                  type="email"
                  required
                  placeholder="Enter your private email"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#C8B08E] text-[#0B0B0A] text-xs font-semibold tracking-[0.2em] uppercase"
                >
                  Send Architectural Dossier
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* PRIVATE VIEWING BOOKING MODAL */}
      {bookingOpen && (
        <div className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#121110] border border-white/15 p-6 md:p-10 relative">
            <button
              onClick={() => setBookingOpen(false)}
              className="absolute top-5 right-5 text-white/50 hover:text-white"
              aria-label="Close booking modal"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs tracking-[0.3em] uppercase text-[#C8B08E] mb-2">
              Private Representation
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-light mb-6">
              Schedule a Private Viewing
            </h2>

            {bookingSubmitted ? (
              <div className="p-8 rounded-2xl bg-white/5 border border-[#C8B08E]/40 text-center">
                <div className="w-12 h-12 rounded-full bg-[#C8B08E]/20 text-[#C8B08E] flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl mb-2">Private Viewing Confirmed</h3>
                <p className="text-sm text-white/70 mb-5">
                  Thank you, {bookingForm.name}. Our concierge has reserved your{' '}
                  <span className="text-[#C8B08E]">{bookingForm.type}</span> request.
                </p>
                <button
                  onClick={() => setBookingSubmitted(false)}
                  className="px-5 py-2 rounded-full border border-white/20 text-xs tracking-[0.2em] uppercase hover:border-[#C8B08E]"
                >
                  Modify Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingSubmitted(true);
                }}
                className="space-y-5"
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={bookingForm.name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, name: e.target.value })
                    }
                    placeholder="Full Name"
                    className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                  <input
                    type="email"
                    required
                    value={bookingForm.email}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, email: e.target.value })
                    }
                    placeholder="Email Address"
                    className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="date"
                    required
                    value={bookingForm.date}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, date: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                  <select
                    value={bookingForm.type}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, type: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  >
                    <option>In-Person Private Tour</option>
                    <option>Helicopter Arrival & Sunset Viewing</option>
                    <option>Live 4K Concierge Virtual Tour</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, notes: e.target.value })
                  }
                  placeholder="Special requirements (optional)"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#C8B08E] text-[#0B0B0A] text-xs font-semibold tracking-[0.22em] uppercase hover:bg-[#D8C2A2] transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request Private Appointment</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
