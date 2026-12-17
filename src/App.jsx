import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroScroll3D from './components/HeroScroll3D';
import ResidencesSection from './components/ResidencesSection';
import DaylightSection from './components/DaylightSection';
import AmenitiesSection from './components/AmenitiesSection';
import LocationSection from './components/LocationSection';
import BookingFooterSection from './components/BookingFooterSection';

export default function App() {
  const [navTheme, setNavTheme] = useState('light');

  // Buttery smooth wheel scroll interpolation (keeps scrollbar dragging & trackpad natural)
  useEffect(() => {
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let isAnimating = false;
    let rafId = 0;
    let lastTime = performance.now();

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const alpha = 1 - Math.exp(-dt * 11.0);
      currentY += (targetY - currentY) * alpha;

      if (Math.abs(targetY - currentY) < 0.4) {
        window.scrollTo(0, targetY);
        currentY = targetY;
        isAnimating = false;
        return;
      }

      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      // Only smooth mouse-wheel/vertical scroll; allow inner scrollable modals/elements
      e.preventDefault();
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + e.deltaY));
      if (!isAnimating) {
        isAnimating = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const onNativeScroll = () => {
      if (!isAnimating) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
    };
  }, []);

  useEffect(() => {
    const updateNavTheme = () => {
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

      if (inDarkTextZone(residencesEl) || inDarkTextZone(amenitiesEl)) {
        setNavTheme('dark');
      } else if (inDarkTextZone(daylightEl) || inDarkTextZone(locationEl)) {
        setNavTheme('light');
      } else {
        setNavTheme('light');
      }
    };

    updateNavTheme();
    window.addEventListener('scroll', updateNavTheme, { passive: true });
    window.addEventListener('resize', updateNavTheme);
    return () => {
      window.removeEventListener('scroll', updateNavTheme);
      window.removeEventListener('resize', updateNavTheme);
    };
  }, []);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="halvern-app">
      <Navbar theme={navTheme} onNavigate={scrollToSection} />
      <main>
        <HeroScroll3D />
        <ResidencesSection onEnterInside={() => scrollToSection('daylight')} />
        <DaylightSection />
        <AmenitiesSection />
        <LocationSection />
        <BookingFooterSection />
      </main>
    </div>
  );
}
