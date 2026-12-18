import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  ChevronDown,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Check,
  MapPin,
  Maximize2,
  Sparkles,
  ArrowUpRight,
  Menu,
  Calendar,
  FileText,
  Compass,
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=95';

const ROOMS = [
  {
    id: 'grand-hall',
    index: '01',
    name: 'The Grand Hall',
    subtitle: 'Double-Height Arrival & Living Pavilion',
    area: '1,850 sq.ft',
    depthLabel: '0m — 20m',
    description:
      'Step across book-matched Roman travertine into a 22-foot vaulted gallery framed by motorized floor-to-ceiling Vitrocsa glass and sculpted oak louvers.',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h1',
        x: 34,
        y: 58,
        title: 'Honed Roman Travertine',
        detail: 'Vein-cut Italian limestone slabs with radiant hydronic heating.',
      },
      {
        id: 'h2',
        x: 68,
        y: 36,
        title: 'Vitrocsa Invisible Glazing',
        detail: '18-foot motorized acoustic glass walls retracting into stone pockets.',
      },
    ],
  },
  {
    id: 'master-bedroom',
    index: '02',
    name: 'Master Bedroom',
    subtitle: 'Private East-Wing Sanctuary',
    area: '1,120 sq.ft',
    depthLabel: '20m — 40m',
    description:
      'An elevated retreat wrapped in fluted European walnut, whisper-quiet acoustic plaster, and panoramic sunrise views across the coastal ridge.',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h3',
        x: 48,
        y: 62,
        title: 'Bespoke Bouclé Platform',
        detail: 'Hand-tailored Belgian linen & cashmere upholstery with integrated lighting.',
      },
      {
        id: 'h4',
        x: 74,
        y: 42,
        title: 'Automated Sheer Drapery',
        detail: 'Lutron HomeWorks circadian shading synced to local sunrise.',
      },
    ],
  },
  {
    id: 'designer-kitchen',
    index: '03',
    name: 'Designer Kitchen',
    subtitle: 'Monolithic Culinary Atelier',
    area: '780 sq.ft',
    depthLabel: '40m — 60m',
    description:
      'Sculpted around a 16-foot Calacatta Viola marble monolith with concealed Gaggenau 400 Series appliances and smoked oak millwork.',
    image:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h5',
        x: 52,
        y: 64,
        title: 'Calacatta Viola Island',
        detail: 'Single-block quarried marble with flush invisible induction burners.',
      },
      {
        id: 'h6',
        x: 28,
        y: 44,
        title: 'Gaggenau 400 Wine Wall',
        detail: 'Dual-zone climate-controlled cellar holding 320 grand cru bottles.',
      },
    ],
  },
  {
    id: 'spa-bathroom',
    index: '04',
    name: 'Spa Bathroom',
    subtitle: 'Private Thermal Hammam & Bath',
    area: '540 sq.ft',
    depthLabel: '60m — 80m',
    description:
      'A serene wellness sanctuary featuring a carved stone soaking vessel, Dornbracht rain sky shower, and backlit alabaster vanity walls.',
    image:
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h7',
        x: 46,
        y: 68,
        title: 'Carved Basalt Soaking Tub',
        detail: 'Hand-honed monolithic stone tub with chromotherapy floor glow.',
      },
      {
        id: 'h8',
        x: 72,
        y: 38,
        title: 'Dornbracht Brushed Champagne',
        detail: 'Thermostatic rainfall and misting hydrotherapy suite.',
      },
    ],
  },
  {
    id: 'guest-bedroom',
    index: '05',
    name: 'Guest Bedroom Suite',
    subtitle: 'Garden-Facing Private Quarters',
    area: '690 sq.ft',
    depthLabel: '80m — 100m',
    description:
      'Designed with the same architectural rigor as the primary wing—opening directly onto a shaded olive terrace with private en-suite bath.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h9',
        x: 38,
        y: 54,
        title: 'Smoked Oak Wall Paneling',
        detail: 'FSC-certified European white oak finished in matte organic oil.',
      },
    ],
  },
  {
    id: 'botanical-courtyard',
    index: '06',
    name: 'Botanical Courtyard',
    subtitle: 'Sculptural Reflection Garden',
    area: '2,400 sq.ft',
    depthLabel: '100m — 120m',
    description:
      'Centuries-old specimen olive trees, travertine stepping monoliths, and a tranquil black-slate reflecting pond cooling the central atrium.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h10',
        x: 56,
        y: 60,
        title: 'Reflecting Water Court',
        detail: 'Zero-edge basalt mirror basin with silent recirculating filtration.',
      },
    ],
  },
  {
    id: 'infinity-pool',
    index: '07',
    name: 'Infinity Pool & Horizon Deck',
    subtitle: 'Cantilevered Sunset Terrace',
    area: '3,100 sq.ft',
    depthLabel: '120m — 140m',
    description:
      'A 75-foot heated saltwater infinity edge merging seamlessly into the horizon, accompanied by a sunken fire lounge and outdoor summer kitchen.',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2400&q=95',
    hotspots: [
      {
        id: 'h11',
        x: 50,
        y: 58,
        title: '75-Foot Zero-Edge Pool',
        detail: 'Mineral saltwater system lined in hand-cut Indonesian Sukabumi stone.',
      },
      {
        id: 'h12',
        x: 78,
        y: 64,
        title: 'Sunken Fire Pavilion',
        detail: 'Linear travertine hearth with weatherproof Loro Piana outdoor textiles.',
      },
    ],
  },
];

const DOSSIER_TABS = {
  Overview: {
    headline: 'Architectural Serenity Carved in Stone & Light',
    copy: 'Conceived as a seamless dialogue between monumental minimalism and organic warmth, LUXORA spans 10,480 sq.ft of conditioned interior living and 5,500 sq.ft of landscaped terraces. Every sightline is calibrated to draw natural light across travertine, smoked oak, and water.',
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
    copy: 'Integrated Crestron and Lutron HomeWorks automation orchestrates circadian lighting, climate zones, acoustic glazing, and biometric security from flush limestone wall keypads.',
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

const GALLERY_ITEMS = [
  {
    id: 1,
    category: 'Living',
    title: 'Grand Hall & Travertine Gallery',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2400&q=95',
  },
  {
    id: 2,
    category: 'Suites',
    title: 'Primary East-Wing Sanctuary',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=2400&q=95',
  },
  {
    id: 3,
    category: 'Culinary',
    title: 'Calacatta Viola Culinary Atelier',
    image:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=2400&q=95',
  },
  {
    id: 4,
    category: 'Wellness',
    title: 'Thermal Spa & Carved Basalt Bath',
    image:
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=2400&q=95',
  },
  {
    id: 5,
    category: 'Suites',
    title: 'Garden Guest Suite',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2400&q=95',
  },
  {
    id: 6,
    category: 'Exterior',
    title: '75-Foot Horizon Infinity Pool',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2400&q=95',
  },
];

function ArchImage({ src, alt, className = '', ...props }) {
  const [imgSrc, setImgSrc] = useState(src);
  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
      }}
      {...props}
    />
  );
}

export default function LuxoraVillaTour() {
  const walkthroughRef = useRef(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [preloadPercent, setPreloadPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAutoWalking, setIsAutoWalking] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [mouseParallax, setMouseParallax] = useState({ x: 0, y: 0 });
  const [navSolid, setNavSolid] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dossier, Gallery, Lightbox, Modals
  const [activeDossierTab, setActiveDossierTab] = useState('Overview');
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [brochureSubmitted, setBrochureSubmitted] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    date: '',
    type: 'In-Person Private Tour',
    notes: '',
  });

  // Preload all 7 room HD images
  useEffect(() => {
    let loaded = 0;
    const total = ROOMS.length;
    ROOMS.forEach((room) => {
      const img = new Image();
      const done = () => {
        loaded += 1;
        setPreloadPercent(Math.round((loaded / total) * 100));
        if (loaded >= total) {
          setTimeout(() => setIsLoaded(true), 350);
        }
      };
      img.onload = done;
      img.onerror = done;
      img.src = room.image;
    });
  }, []);

  // Scroll progress tracking + lerped requestAnimationFrame camera physics
  useEffect(() => {
    let rafId;

    const handleScroll = () => {
      setNavSolid(window.scrollY > 40);
      if (!walkthroughRef.current) return;
      const rect = walkthroughRef.current.getBoundingClientRect();
      const scrollableDistance = walkthroughRef.current.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;
      const raw = Math.min(1, Math.max(0, -rect.top / scrollableDistance));
      targetProgressRef.current = raw;
    };

    const tick = () => {
      if (isAutoWalking && walkthroughRef.current) {
        const maxScroll =
          walkthroughRef.current.offsetTop +
          walkthroughRef.current.offsetHeight -
          window.innerHeight;
        if (window.scrollY < maxScroll - 2) {
          window.scrollBy(0, 3.2);
        } else {
          setIsAutoWalking(false);
        }
      }

      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.0001) {
        currentProgressRef.current += diff * 0.085;
        setProgress(currentProgressRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, [isAutoWalking]);

  // Subtle 3D desktop mouse parallax
  const handleMouseMove = useCallback((e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setMouseParallax({ x: nx, y: ny });
  }, []);

  const totalSegments = ROOMS.length - 1;
  const exactIndex = progress * totalSegments;
  const activeRoomIndex = Math.min(ROOMS.length - 1, Math.round(exactIndex));
  const activeRoom = ROOMS[activeRoomIndex];
  const depthMeters = Math.round(progress * 140);

  const scrollToRoom = (index) => {
    if (!walkthroughRef.current) return;
    setIsAutoWalking(false);
    setActiveHotspot(null);
    const scrollableDistance = walkthroughRef.current.offsetHeight - window.innerHeight;
    const targetY =
      walkthroughRef.current.offsetTop + (index / totalSegments) * scrollableDistance;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    setIsAutoWalking(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredGallery =
    galleryFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setLightboxZoomed(false);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % filteredGallery.length);
        setLightboxZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex(
          (prev) => (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
        setLightboxZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredGallery.length]);

  return (
    <div
      className="min-h-screen bg-[#0B0B0A] text-[#F5F2EB] relative"
      onMouseMove={handleMouseMove}
    >
      {/* Preloader Overlay */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[100] bg-[#0B0B0A] flex flex-col items-center justify-center px-6">
          <p className="text-xs tracking-[0.4em] uppercase text-[#C8B08E] mb-4">
            LUXORA · The Art of Living
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-light tracking-wide mb-8 text-center">
            Preparing Ultra-HD Walkthrough
          </h1>
          <div className="w-64 h-[2px] bg-white/10 overflow-hidden rounded-full">
            <div
              className="h-full bg-[#C8B08E] transition-all duration-300"
              style={{ width: `${preloadPercent}%` }}
            />
          </div>
          <p className="mt-4 text-xs tracking-[0.25em] text-white/60">
            {preloadPercent}%
          </p>
        </div>
      )}

      {/* Adaptive Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navSolid
          ? 'bg-[#0B0B0A]/80 backdrop-blur-xl border-b border-white/10 py-3.5'
          : 'bg-gradient-to-b from-black/70 to-transparent py-5'
          }`}
      >
        <div className="max-w-7xl mx-auto px-5 md:px-10 flex items-center justify-between">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-left group"
          >
            <span className="font-serif text-xl md:text-2xl tracking-[0.28em] font-medium block">
              LUXORA
            </span>
            <span className="text-[9px] tracking-[0.35em] uppercase text-[#C8B08E] block -mt-0.5">
              The Art of Living
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-white/80">
            <button
              onClick={() => scrollToRoom(0)}
              className="hover:text-[#C8B08E] transition-colors"
            >
              Walkthrough
            </button>
            <button
              onClick={() => scrollToSection('dossier')}
              className="hover:text-[#C8B08E] transition-colors"
            >
              Dossier
            </button>
            <button
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#C8B08E] transition-colors"
            >
              Gallery
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="hover:text-[#C8B08E] transition-colors"
            >
              Private Viewing
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAutoWalking((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] tracking-[0.18em] uppercase border transition-all ${isAutoWalking
                ? 'bg-[#C8B08E] text-[#0B0B0A] border-[#C8B08E] font-medium'
                : 'bg-white/5 text-white border-white/20 hover:border-[#C8B08E]'
                }`}
            >
              {isAutoWalking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {isAutoWalking ? 'Pause Walk' : 'Auto-Walk'}
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-full border border-white/20 text-white"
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
            <button onClick={() => { setMobileMenuOpen(false); scrollToRoom(0); }} className="text-left">
              01 · Interactive Walkthrough
            </button>
            <button onClick={() => scrollToSection('dossier')} className="text-left">
              02 · Property Dossier
            </button>
            <button onClick={() => scrollToSection('gallery')} className="text-left">
              03 · Curated HD Gallery
            </button>
            <button onClick={() => scrollToSection('contact')} className="text-left">
              04 · Book Private Viewing
            </button>
          </div>
          <p className="text-xs tracking-[0.2em] uppercase text-white/40">
            Malibu Coastal Ridge · By Appointment Only
          </p>
        </div>
      )}

      {/* CONTINUOUS Z-AXIS DOLLY-IN WALKTHROUGH STAGE (900vh) */}
      <section ref={walkthroughRef} className="relative h-[900vh] bg-[#0B0B0A]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Layered Room Camera Stage */}
          {ROOMS.map((room, idx) => {
            const delta = exactIndex - idx; // 0 = centered, >0 = passing camera, <0 = ahead
            const isVisible = Math.abs(delta) < 1.35;
            if (!isVisible) return null;

            let opacity = 1;
            let scale = 1;
            let blur = 0;

            if (delta < 0) {
              // Emerging ahead from center
              const t = Math.min(1, Math.abs(delta));
              opacity = Math.max(0, 1 - t * 1.15);
              scale = 0.88 + (1 - t) * 0.12;
              blur = t * 8;
            } else {
              // Dollying forward past camera
              const t = Math.min(1, delta);
              opacity = Math.max(0, 1 - Math.pow(t, 1.35));
              scale = 1 + t * 0.65;
              blur = t * 6;
            }

            const tx = -mouseParallax.x * 14;
            const ty = -mouseParallax.y * 10;

            return (
              <div
                key={room.id}
                className="absolute inset-0 will-change-transform"
                style={{
                  opacity,
                  zIndex: ROOMS.length - idx,
                  pointerEvents: idx === activeRoomIndex ? 'auto' : 'none',
                }}
              >
                <div
                  className="w-full h-full transition-transform duration-150 ease-out"
                  style={{
                    transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
                    filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  }}
                >
                  <ArchImage
                    src={room.image}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Interactive Material Hotspots */}
                {idx === activeRoomIndex &&
                  room.hotspots.map((spot) => (
                    <div
                      key={spot.id}
                      className="absolute z-30"
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    >
                      <button
                        onClick={() =>
                          setActiveHotspot(activeHotspot?.id === spot.id ? null : spot)
                        }
                        className="group relative flex items-center justify-center w-8 h-8 -translate-x-1/2 -translate-y-1/2"
                        aria-label={spot.title}
                      >
                        <span className="absolute inset-0 rounded-full bg-[#C8B08E]/40 animate-ping" />
                        <span className="relative w-3.5 h-3.5 rounded-full bg-[#F5F2EB] border-2 border-[#0B0B0A] shadow-lg group-hover:scale-125 transition-transform" />
                      </button>

                      {activeHotspot?.id === spot.id && (
                        <div className="absolute left-5 top-0 w-64 p-4 rounded-xl bg-[#0B0B0A]/85 backdrop-blur-xl border border-[#C8B08E]/40 shadow-2xl z-40">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="text-xs font-medium tracking-wide text-[#C8B08E]">
                              {spot.title}
                            </span>
                            <button
                              onClick={() => setActiveHotspot(null)}
                              className="text-white/50 hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-white/80 leading-relaxed">
                            {spot.detail}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            );
          })}

          {/* Volumetric Warm Bloom, Vignette & Film Grain */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_40%,rgba(200,176,142,0.12),transparent_55%),linear-gradient(to_top,rgba(11,11,10,0.82)_0%,rgba(11,11,10,0.12)_40%,rgba(11,11,10,0.45)_100%)]" />
          <div className="pointer-events-none absolute inset-0 z-20 film-grain opacity-35" />

          {/* Bottom-Left Architectural Room HUD */}
          <div className="absolute bottom-8 left-5 md:left-10 z-30 max-w-md pointer-events-auto">
            <div className="bg-[#0B0B0A]/65 backdrop-blur-xl border border-white/15 rounded-2xl p-5 md:p-6 shadow-2xl">
              <div className="flex items-center justify-between text-[10px] tracking-[0.28em] uppercase text-[#C8B08E] mb-2">
                <span>
                  Zone {activeRoom.index} / 07 · {activeRoom.area}
                </span>
                <span>{activeRoom.depthLabel}</span>
              </div>
              <h2 className="font-serif text-3xl md:text-4xl font-light text-[#F5F2EB] leading-tight">
                {activeRoom.name}
              </h2>
              <p className="text-xs tracking-[0.15em] uppercase text-white/60 mt-1 mb-3">
                {activeRoom.subtitle}
              </p>
              <p className="text-xs md:text-sm text-white/80 leading-relaxed">
                {activeRoom.description}
              </p>
            </div>
          </div>

          {/* Bottom-Center Scroll Cue & Depth Meter */}
          <div className="hidden lg:flex flex-col items-center gap-2 absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B0B0A]/65 backdrop-blur-md border border-white/15 text-[11px] tracking-[0.22em] uppercase text-white/80">
              <Compass className="w-3.5 h-3.5 text-[#C8B08E]" />
              <span>Depth {depthMeters}m / 140m</span>
            </div>
            {progress < 0.06 && (
              <div className="flex items-center gap-1.5 text-[10px] tracking-[0.25em] uppercase text-[#C8B08E] animate-bounce mt-1">
                <span>Scroll to Walk Inside</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          {/* Right-Side Room Progress Rail */}
          <aside className="hidden md:flex flex-col gap-2.5 absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-30">
            {ROOMS.map((room, idx) => {
              const isActive = idx === activeRoomIndex;
              return (
                <button
                  key={room.id}
                  onClick={() => scrollToRoom(idx)}
                  className="group flex items-center justify-end gap-3 text-right"
                >
                  <span
                    className={`text-[10px] tracking-[0.2em] uppercase transition-all ${isActive
                      ? 'text-[#C8B08E] opacity-100 translate-x-0 font-medium'
                      : 'text-white/60 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'
                      }`}
                  >
                    {room.index} · {room.name}
                  </span>
                  <span
                    className={`block rounded-full transition-all ${isActive
                      ? 'w-7 h-1.5 bg-[#C8B08E]'
                      : 'w-2 h-2 bg-white/35 group-hover:bg-white/80'
                      }`}
                  />
                </button>
              );
            })}
          </aside>
        </div>
      </section>

      {/* PROPERTY DOSSIER SECTION */}
      <section id="dossier" className="py-24 md:py-32 px-5 md:px-10 bg-[#F5F2EB] text-[#0B0B0A]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-[#8A7356] mb-3">
                Architectural Dossier
              </p>
              <h2 className="font-serif text-4xl md:text-6xl font-light leading-tight">
                Engineered for Timeless Living
              </h2>
            </div>
            <button
              onClick={() => {
                setBrochureSubmitted(false);
                setBrochureModalOpen(true);
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0B0B0A] text-[#F5F2EB] text-xs tracking-[0.2em] uppercase hover:bg-[#23211E] transition-colors self-start md:self-auto"
            >
              <FileText className="w-4 h-4 text-[#C8B08E]" />
              <span>Request Private Brochure</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-black/10 pb-4 mb-12">
            {Object.keys(DOSSIER_TABS).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveDossierTab(tab)}
                className={`px-5 py-2.5 rounded-full text-xs tracking-[0.2em] uppercase transition-all ${activeDossierTab === tab
                  ? 'bg-[#0B0B0A] text-[#F5F2EB]'
                  : 'bg-black/5 text-black/70 hover:bg-black/10'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Active Tab Content */}
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <h3 className="font-serif text-3xl md:text-4xl font-normal mb-5">
                {DOSSIER_TABS[activeDossierTab].headline}
              </h3>
              <p className="text-black/75 leading-relaxed mb-8 text-base">
                {DOSSIER_TABS[activeDossierTab].copy}
              </p>
              <div className="grid grid-cols-2 gap-4">
                {DOSSIER_TABS[activeDossierTab].stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="p-5 rounded-2xl bg-white border border-black/5 shadow-sm"
                  >
                    <p className="text-[10px] tracking-[0.22em] uppercase text-black/50 mb-1.5">
                      {stat.label}
                    </p>
                    <p className="font-serif text-2xl text-[#0B0B0A]">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl">
                <ArchImage
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=95"
                  alt="LUXORA Architectural Elevation"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-5 left-5 right-5 p-4 rounded-xl bg-[#0B0B0A]/75 backdrop-blur-md text-[#F5F2EB] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs tracking-wider">
                    <MapPin className="w-4 h-4 text-[#C8B08E]" />
                    <span>Point Dume Ridge, Malibu, California</span>
                  </div>
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#C8B08E]">
                    Private Estate
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CURATED HD GALLERY SECTION */}
      <section id="gallery" className="py-24 md:py-32 px-5 md:px-10 bg-[#0B0B0A] text-[#F5F2EB]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-[#C8B08E] mb-3">
                Curated HD Gallery
              </p>
              <h2 className="font-serif text-4xl md:text-6xl font-light">
                Every Perspective, Unfiltered
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Living', 'Suites', 'Culinary', 'Wellness', 'Exterior'].map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-4 py-2 rounded-full text-[11px] tracking-[0.18em] uppercase border transition-all ${galleryFilter === cat
                      ? 'bg-[#C8B08E] text-[#0B0B0A] border-[#C8B08E] font-medium'
                      : 'border-white/15 text-white/70 hover:border-white/40'
                      }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  setLightboxIndex(idx);
                  setLightboxZoomed(false);
                }}
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-white/5 text-left"
              >
                <ArchImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4 text-[#C8B08E]" />
                </div>
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="text-[10px] tracking-[0.25em] uppercase text-[#C8B08E] block mb-1">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-xl text-white">{item.title}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PRIVATE VIEWING BOOKING SECTION */}
      <section id="contact" className="py-24 md:py-32 px-5 md:px-10 bg-[#121110] border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.3em] uppercase text-[#C8B08E] mb-3">
              Private Representation
            </p>
            <h2 className="font-serif text-4xl md:text-6xl font-light mb-4">
              Schedule a Private Viewing
            </h2>
            <p className="text-sm text-white/65 max-w-xl mx-auto">
              Arrange an in-person architectural tour or a live 4K concierge walkthrough with
              our senior estate advisor.
            </p>
          </div>

          {bookingSubmitted ? (
            <div className="p-10 rounded-3xl bg-white/5 border border-[#C8B08E]/40 text-center">
              <div className="w-14 h-14 rounded-full bg-[#C8B08E]/20 text-[#C8B08E] flex items-center justify-center mx-auto mb-5">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-3xl mb-2">Private Viewing Confirmed</h3>
              <p className="text-sm text-white/70 mb-6">
                Thank you, {bookingForm.name}. Our concierge has reserved your{' '}
                <span className="text-[#C8B08E]">{bookingForm.type}</span> request and will
                contact you at {bookingForm.email}.
              </p>
              <button
                onClick={() => setBookingSubmitted(false)}
                className="px-6 py-2.5 rounded-full border border-white/20 text-xs tracking-[0.2em] uppercase hover:border-[#C8B08E]"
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
              className="p-7 md:p-10 rounded-3xl bg-white/[0.03] border border-white/10 space-y-6"
            >
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingForm.name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, name: e.target.value })
                    }
                    placeholder="Alexander Vance"
                    className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={bookingForm.email}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, email: e.target.value })
                    }
                    placeholder="alexander@vancecapital.com"
                    className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-2">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.date}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, date: e.target.value })
                    }
                    className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-2">
                    Experience Format
                  </label>
                  <select
                    value={bookingForm.type}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, type: e.target.value })
                    }
                    className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                  >
                    <option>In-Person Private Tour</option>
                    <option>Helicopter Arrival & Sunset Viewing</option>
                    <option>Live 4K Concierge Virtual Tour</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-2">
                  Special Requirements (Optional)
                </label>
                <textarea
                  rows={3}
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, notes: e.target.value })
                  }
                  placeholder="NDA requirements, architect consultation, or evening lighting preview..."
                  className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/15 text-sm focus:outline-none focus:border-[#C8B08E]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#C8B08E] text-[#0B0B0A] text-xs font-semibold tracking-[0.24em] uppercase hover:bg-[#D8C2A2] transition-colors flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Request Private Appointment</span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 px-5 md:px-10 bg-[#0B0B0A] border-t border-white/10 text-center md:text-left">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-serif text-xl tracking-[0.28em]">LUXORA</span>
            <p className="text-xs text-white/45 mt-1">
              © {new Date().getFullYear()} LUXORA Estates. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-6 text-[11px] tracking-[0.2em] uppercase text-white/50">
            <button onClick={() => scrollToRoom(0)} className="hover:text-[#C8B08E]">
              Back to Entrance
            </button>
            <button
              onClick={() => setBrochureModalOpen(true)}
              className="hover:text-[#C8B08E] inline-flex items-center gap-1"
            >
              <span>Brochure</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* HD LIGHTBOX MODAL */}
      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-5 md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] tracking-[0.25em] uppercase text-[#C8B08E]">
                {filteredGallery[lightboxIndex].category} · {lightboxIndex + 1} /{' '}
                {filteredGallery.length}
              </span>
              <h3 className="font-serif text-xl md:text-2xl text-white">
                {filteredGallery[lightboxIndex].title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLightboxZoomed((z) => !z)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                aria-label="Toggle zoom"
              >
                {lightboxZoomed ? (
                  <ZoomOut className="w-4 h-4" />
                ) : (
                  <ZoomIn className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => {
                  setLightboxIndex(null);
                  setLightboxZoomed(false);
                }}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <button
              onClick={() => {
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                );
                setLightboxZoomed(false);
              }}
              className="absolute left-2 md:left-4 z-20 p-3 rounded-full bg-black/60 border border-white/20 hover:border-[#C8B08E]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <ArchImage
              src={filteredGallery[lightboxIndex].image}
              alt={filteredGallery[lightboxIndex].title}
              onClick={() => setLightboxZoomed((z) => !z)}
              className={`max-h-[75vh] max-w-full object-contain rounded-xl cursor-zoom-in transition-transform duration-500 ${lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
            />

            <button
              onClick={() => {
                setLightboxIndex((lightboxIndex + 1) % filteredGallery.length);
                setLightboxZoomed(false);
              }}
              className="absolute right-2 md:right-4 z-20 p-3 rounded-full bg-black/60 border border-white/20 hover:border-[#C8B08E]"
            >
              <ChevronRight className="w-5 h-5" />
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
                  The 48-page architectural monograph and CAD floorplans have been sent to
                  your inbox.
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
                <p className="text-xs text-white/65">
                  Receive full architectural floorplans, material schedules, and private
                  offering terms.
                </p>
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
    </div>
  );
}
