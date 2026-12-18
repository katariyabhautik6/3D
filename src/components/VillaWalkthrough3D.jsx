import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildVillaScene } from '../three/buildVillaScene.js';

/**
 * Full-viewport WebGL 3D continuous villa walkthrough driven by scroll progress.
 */
export default function VillaWalkthrough3D({
  progressRef,
  mouseRef,
  onReady,
}) {
  const containerRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let villa;
    let rafId;
    let disposed = false;

    try {
      const initW = container.clientWidth || window.innerWidth;
      const initH = container.clientHeight || window.innerHeight;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initW, initH);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      villa = buildVillaScene(renderer);
      villa.resize(initW, initH);
      if (onReady) onReady();

      const clock = new THREE.Clock();
      let lastProgress = progressRef.current;
      let smoothMouseX = 0;
      let smoothMouseY = 0;

      const animate = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        const targetMouse = mouseRef.current;
        const mouseLerp = 1 - Math.exp(-dt * 5.5);
        smoothMouseX += (targetMouse.x - smoothMouseX) * mouseLerp;
        smoothMouseY += (targetMouse.y - smoothMouseY) * mouseLerp;

        const curProgress = progressRef.current;
        const speed = Math.abs(curProgress - lastProgress) / Math.max(dt, 0.001);
        lastProgress = curProgress;

        villa.update(curProgress, elapsed, smoothMouseX, smoothMouseY, speed);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);

      const handleResize = () => {
        if (!container || !renderer || !villa) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        villa.resize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        if (villa) villa.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      setWebglError(true);
      if (onReady) onReady();
    }
  }, [progressRef, mouseRef, onReady]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B0B0A] text-[#F5F2EB] p-8 text-center">
        <div>
          <p className="text-xs tracking-[0.28em] uppercase text-[#C8B08E] mb-2">
            WebGL Required
          </p>
          <p className="text-sm text-white/70 max-w-md">
            Your browser does not currently have WebGL enabled for the 3D villa walkthrough.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full" />;
}
