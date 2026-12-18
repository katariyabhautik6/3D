import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroScroll3D from './components/HeroScroll3D';
import ResidencesSection from './components/ResidencesSection';
import DaylightSection from './components/DaylightSection';
import AmenitiesSection from './components/AmenitiesSection';
import LocationSection from './components/LocationSection';
import BookingFooterSection from './components/BookingFooterSection';

export default function App() {
  const [navTheme, setNavTheme] = useState('light');
  const [loadProgress, setLoadProgress] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  const handleLoadProgress = useCallback((p) => {
    setLoadProgress((prev) => Math.max(prev, p));
    if (p >= 1) {
      setTimeout(() => setLoaderDone(true), 220);
    }
  }, []);

  // Safety fallback so loader always clears even on slow network
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadProgress(1);
      setLoaderDone(true);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // Throttled navbar tone switch (native compositor scrolling stays 100% lag-free)
  useEffect(() => {
    let ticking = false;
    const updateNavTheme = () => {
      ticking = false;
      const residencesEl = document.getElementById('residences');
      const daylightEl = document.getElementById('daylight');
      const amenitiesEl = document.getElementById('amenities');
      const locationEl = document.getElementById('location');

      const y = 44;
      const inDarkTextZone = (el) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top <= y && rect.bottom > y;
      };

      let nextTheme = 'light';
      if (inDarkTextZone(residencesEl) || inDarkTextZone(amenitiesEl)) {
        nextTheme = 'dark';
      } else if (inDarkTextZone(daylightEl) || inDarkTextZone(locationEl)) {
        nextTheme = 'light';
      }
      setNavTheme((prev) => (prev === nextTheme ? prev : nextTheme));
    };

    const onScrollOrResize = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateNavTheme);
      }
    };

    updateNavTheme();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={`halvern-app ${loaderDone ? 'ready' : ''}`}>
      {/* film.js-inspired minimal architectural decode loader */}
      <div className={`halvern-loader ${loaderDone ? 'done' : ''}`} aria-hidden="true">
        <span className="halvern-loader-mark">HALVERN</span>
        <span className="halvern-loader-bar">
          <i style={{ transform: `scaleX(${loadProgress})` }} />
        </span>
      </div>

      <Navbar theme={navTheme} onNavigate={scrollToSection} />
      <main>
        <HeroScroll3D onLoadProgress={handleLoadProgress} />
        <ResidencesSection onEnterInside={() => scrollToSection('daylight')} />
        <DaylightSection />
        <AmenitiesSection />
        <LocationSection />
        <BookingFooterSection />
      </main>
    </div>
  );
}
