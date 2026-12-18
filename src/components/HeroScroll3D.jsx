import React, { useEffect, useRef, useState } from 'react';
import { HERO_PHASES } from '../data/halvernData';

const TOTAL_FRAMES = 132;

// Key anchor frames permanently retained in GPU memory for instant seek anywhere on scroll
const PRIORITY_INDICES = [0, 3, 10, 18, 28, 38, 48, 56, 65, 72, 79, 86, 98, 110, 118, 124, 130, 131];
const PRIORITY_SET = new Set(PRIORITY_INDICES);

// Station targets for keyboard ArrowUp/ArrowDown navigation
const STATION_TARGETS = [0.02, 0.14, 0.30, 0.53, 0.76, 0.93];

// Focal center per visual chapter for edge-to-edge desktop & mobile portrait framing
const FOCAL_STOPS = [
  { p: 0.0, fx: 0.5 },
  { p: 0.42, fx: 0.49 },
  { p: 0.625, fx: 0.48 },
  { p: 0.86, fx: 0.5 },
  { p: 1.0, fx: 0.5 },
];

// Piecewise anchor table matching video beats 1:1 to f001..f132 (indices 0..131)
const FRAME_ANCHORS = [
  { p: 0.0, idx: 0 },
  { p: 0.05, idx: 3 },
  { p: 0.16, idx: 18 },
  { p: 0.42, idx: 56 },
  { p: 0.625, idx: 79 },
  { p: 0.65, idx: 82 },
  { p: 0.86, idx: 118 },
  { p: 0.95, idx: 130 },
  { p: 1.0, idx: TOTAL_FRAMES - 1 },
];

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function frameUrl(idx) {
  const num = String(idx + 1).padStart(3, '0');
  return `/assets/seq/f${num}.jpg`;
}

function framePositionAt(p) {
  const x = clamp01(p);
  for (let i = 0; i < FRAME_ANCHORS.length - 1; i += 1) {
    const a = FRAME_ANCHORS[i];
    const b = FRAME_ANCHORS[i + 1];
    if (x <= b.p) {
      const t = (x - a.p) / Math.max(0.0001, b.p - a.p);
      return a.idx + (b.idx - a.idx) * t;
    }
  }
  return TOTAL_FRAMES - 1;
}

function focalAt(p) {
  const x = clamp01(p);
  for (let i = 0; i < FOCAL_STOPS.length - 1; i += 1) {
    const a = FOCAL_STOPS[i];
    const b = FOCAL_STOPS[i + 1];
    if (x <= b.p) {
      const t = (x - a.p) / Math.max(0.0001, b.p - a.p);
      return a.fx + (b.fx - a.fx) * t;
    }
  }
  return 0.5;
}

function nearestReadyBitmap(bitmaps, targetIdx) {
  if (bitmaps[targetIdx]) return bitmaps[targetIdx];
  for (let d = 1; d < TOTAL_FRAMES; d += 1) {
    const hi = targetIdx + d;
    if (hi < TOTAL_FRAMES && bitmaps[hi]) return bitmaps[hi];
    const lo = targetIdx - d;
    if (lo >= 0 && bitmaps[lo]) return bitmaps[lo];
  }
  return null;
}

function resolvePhaseIndex(p) {
  for (let i = 0; i < HERO_PHASES.length; i += 1) {
    if (p >= HERO_PHASES[i].start && p <= HERO_PHASES[i].end) return i;
  }
  return HERO_PHASES.length - 1;
}

/**
 * Zero-lag sequential ImageBitmap scroll hero (2560x1440 studio frames, GPU-composited).
 */
export default function HeroScroll3D({ onLoadProgress }) {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const captionStageRef = useRef(null);
  const captionLine1Ref = useRef(null);
  const captionLine2Ref = useRef(null);
  const cueRef = useRef(null);
  const railWrapRef = useRef(null);
  const railBarRef = useRef(null);
  const wipeRef = useRef(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const dirRef = useRef(1);
  const glideCancelRef = useRef(null);
  const phaseIdxRef = useRef(0);

  // React re-renders ONLY on chapter label change (at most 5 times across entire hero)
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

    const blobs = new Array(TOTAL_FRAMES).fill(null);
    const bitmaps = new Array(TOTAL_FRAMES).fill(null);
    const decoding = new Set();
    let destroyed = false;
    let priorityDone = 0;
    let lastDrawIdx = -1;
    let lastCw = 0;
    let lastCh = 0;
    let lastP = -1;

    const decodeIndex = async (idx) => {
      if (destroyed || idx < 0 || idx >= TOTAL_FRAMES) return;
      if (bitmaps[idx] || decoding.has(idx) || !blobs[idx]) return;
      decoding.add(idx);
      try {
        const bm = await createImageBitmap(blobs[idx]);
        if (destroyed) {
          bm.close?.();
        } else {
          bitmaps[idx] = bm;
          lastDrawIdx = -1; // refresh canvas once exact sharper target frame finishes decoding
        }
      } catch {
        // Ignore single-frame decode cancellation
      } finally {
        decoding.delete(idx);
      }
    };

    const manageBitmapWindow = (centerIdx) => {
      const lo = Math.max(0, centerIdx - 14);
      const hi = Math.min(TOTAL_FRAMES - 1, centerIdx + 18);

      // Decode ahead in user scroll direction first
      const dir = dirRef.current >= 0 ? 1 : -1;
      for (let step = 0; step <= 18; step += 1) {
        const ahead = centerIdx + dir * step;
        const behind = centerIdx - dir * step;
        if (ahead >= lo && ahead <= hi) decodeIndex(ahead);
        if (step <= 12 && behind >= lo && behind <= hi) decodeIndex(behind);
      }

      // Evict far non-priority bitmaps cleanly to keep GPU memory low & lag at 0ms
      for (let i = 0; i < TOTAL_FRAMES; i += 1) {
        if (!PRIORITY_SET.has(i) && bitmaps[i] && Math.abs(i - centerIdx) > 22) {
          bitmaps[i].close?.();
          bitmaps[i] = null;
        }
      }
    };

    const fetchFrame = async (idx, isPriority) => {
      if (destroyed || blobs[idx]) return;
      try {
        const res = await fetch(frameUrl(idx));
        if (!res.ok) return;
        const b = await res.blob();
        if (destroyed) return;
        blobs[idx] = b;
        if (isPriority) {
          await decodeIndex(idx);
          if (!destroyed) {
            priorityDone += 1;
            onLoadProgress?.(Math.min(1, priorityDone / PRIORITY_INDICES.length));
          }
        }
      } catch {
        if (isPriority && !destroyed) {
          priorityDone += 1;
          onLoadProgress?.(Math.min(1, priorityDone / PRIORITY_INDICES.length));
        }
      }
    };

    const streamAll = async () => {
      await Promise.all(PRIORITY_INDICES.map((idx) => fetchFrame(idx, true)));
      onLoadProgress?.(1);
      if (destroyed) return;

      const remaining = [];
      for (let i = 0; i < TOTAL_FRAMES; i += 1) {
        if (!PRIORITY_SET.has(i)) remaining.push(i);
      }

      const BATCH = 8;
      for (let s = 0; s < remaining.length; s += BATCH) {
        if (destroyed) return;
        await Promise.all(remaining.slice(s, s + BATCH).map((idx) => fetchFrame(idx, false)));
        manageBitmapWindow(Math.round(framePositionAt(smoothProgressRef.current)));
      }
    };

    streamAll();

    const cancelGlide = () => {
      if (glideCancelRef.current) {
        cancelAnimationFrame(glideCancelRef.current);
        glideCancelRef.current = null;
      }
    };

    const glideToProgress = (targetP) => {
      if (!trackRef.current) return;
      const totalScrollable = trackRef.current.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const startY = window.scrollY;
      const endY = trackRef.current.offsetTop + targetP * totalScrollable;
      const dist = Math.abs(endY - startY);
      if (dist < 4) return;

      cancelGlide();
      const dur = clamp(dist * 0.45, 360, 1050);
      const t0 = performance.now();

      const step = (now) => {
        const e = clamp01((now - t0) / dur);
        const ez = 1 - Math.pow(1 - e, 2.4);
        window.scrollTo(0, startY + (endY - startY) * ez);
        if (e < 1) {
          glideCancelRef.current = requestAnimationFrame(step);
        } else {
          glideCancelRef.current = null;
        }
      };
      glideCancelRef.current = requestAnimationFrame(step);
    };

    const readScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const totalScrollable = trackRef.current.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const raw = clamp01(totalScrollable > 0 ? scrolled / totalScrollable : 0);
      if (Math.abs(raw - targetProgressRef.current) > 0.0001) {
        dirRef.current = raw >= targetProgressRef.current ? 1 : -1;
        targetProgressRef.current = raw;
      }
    };

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag && /INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const p = targetProgressRef.current;
      if (p > 0.97) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        const nextIdx = STATION_TARGETS.findIndex((st) => st > p + 0.03);
        if (nextIdx !== -1) {
          e.preventDefault();
          glideToProgress(STATION_TARGETS[nextIdx]);
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        const prevStations = STATION_TARGETS.filter((st) => st < p - 0.03);
        if (prevStations.length > 0) {
          e.preventDefault();
          glideToProgress(prevStations[prevStations.length - 1]);
        }
      }
    };

    const coverRect = (cw, ch, iw, ih, fx = 0.5) => {
      const ca = cw / ch;
      const ia = iw / ih;
      let dw = cw;
      let dh = ch;
      if (ia > ca) {
        dh = ch;
        dw = ch * ia;
      } else {
        dw = cw;
        dh = cw / ia;
      }
      const dx = clamp(cw * 0.5 - fx * dw, cw - dw, 0);
      const dy = (ch - dh) * 0.5;
      return { dx, dy, dw, dh };
    };

    let stableW = window.innerWidth;
    let stableH = window.innerHeight;
    const onResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      // Ignore small mobile URL-bar height micro-changes during touch scroll
      if (Math.abs(nw - stableW) > 1 || Math.abs(nh - stableH) > 90) {
        stableW = nw;
        stableH = nh;
        lastCw = 0;
      }
      readScroll();
    };

    const syncDomOverlays = (p) => {
      const nextPhase = resolvePhaseIndex(p);
      if (nextPhase !== phaseIdxRef.current) {
        phaseIdxRef.current = nextPhase;
        setPhaseIdx(nextPhase);
      }

      const ph = HERO_PHASES[nextPhase];
      const isBlankBeat = p >= 0.625 && p < 0.65;
      const isFinalReveal = p >= 0.865;
      const showCaption = !isBlankBeat && !isFinalReveal;

      if (captionStageRef.current) {
        if (!showCaption) {
          captionStageRef.current.style.opacity = '0';
        } else {
          const span = Math.max(0.01, ph.end - ph.start);
          const local = (p - ph.start) / span;
          const outFade = 1 - smoothstep(0.84, 1.0, local);
          const l1 = (ph.id === 'lines' ? 1 : smoothstep(0.0, 0.14, local)) * outFade;
          const l2 = (ph.id === 'lines' ? 1 : smoothstep(0.06, 0.2, local)) * outFade;
          captionStageRef.current.style.opacity = l1 > 0 || l2 > 0 ? '1' : '0';

          if (captionLine1Ref.current) {
            captionLine1Ref.current.style.opacity = l1.toFixed(3);
            captionLine1Ref.current.style.transform = `translate3d(0, ${((1 - (ph.id === 'lines' ? 1 : smoothstep(0.0, 0.14, local))) * 14).toFixed(1)}px, 0)`;
          }
          if (captionLine2Ref.current) {
            captionLine2Ref.current.style.opacity = l2.toFixed(3);
            captionLine2Ref.current.style.transform = `translate3d(0, ${((1 - (ph.id === 'lines' ? 1 : smoothstep(0.06, 0.2, local))) * 16).toFixed(1)}px, 0)`;
          }
        }
      }

      if (cueRef.current) {
        cueRef.current.style.opacity = (1 - smoothstep(0.01, 0.08, p)).toFixed(3);
      }
      if (railWrapRef.current) {
        const ro = smoothstep(0.08, 0.14, p) * (1 - smoothstep(0.92, 0.97, p));
        railWrapRef.current.style.opacity = ro.toFixed(3);
      }
      if (railBarRef.current) {
        railBarRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      }
      if (wipeRef.current) {
        const wipeT = smoothstep(0.955, 1.0, p);
        wipeRef.current.style.opacity = wipeT > 0.005 ? '1' : '0';
        wipeRef.current.style.transform = `translate3d(0, ${((1 - wipeT) * 100).toFixed(2)}%, 0)`;
      }
    };

    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('wheel', cancelGlide, { passive: true });
    window.addEventListener('touchstart', cancelGlide, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTime = performance.now();

    const frameLoop = (now) => {
      if (destroyed) return;
      rafId = requestAnimationFrame(frameLoop);

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Responsive, crisp damping with zero input lag
      const alpha = 1 - Math.pow(1 - 0.16, dt / 0.0167);
      const prev = smoothProgressRef.current;
      let p = prev + (targetProgressRef.current - prev) * alpha;
      if (Math.abs(targetProgressRef.current - p) < 0.00004) p = targetProgressRef.current;
      smoothProgressRef.current = p;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (!cw || !ch) return;

      const pw = Math.round(cw * dpr);
      const ph = Math.round(ch * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        lastCw = 0;
      }

      const idxFloat = clamp(framePositionAt(p), 0, TOTAL_FRAMES - 1);
      const activeIdx = Math.min(TOTAL_FRAMES - 1, Math.round(idxFloat));

      if (Math.abs(p - lastP) > 0.00005) {
        lastP = p;
        syncDomOverlays(p);
        manageBitmapWindow(activeIdx);
      }

      // Skip redundant GPU redraw if same crisp frame & same canvas size
      const needBrand = p >= 0.88;
      if (activeIdx === lastDrawIdx && cw === lastCw && ch === lastCh && !needBrand) {
        return;
      }

      const activeBm = nearestReadyBitmap(bitmaps, activeIdx);
      if (!activeBm) return;

      lastDrawIdx = activeIdx;
      lastCw = cw;
      lastCh = ch;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const fx = focalAt(p);
      const r = coverRect(cw, ch, activeBm.width, activeBm.height, fx);
      ctx.drawImage(activeBm, r.dx, r.dy, r.dw, r.dh);

      const brandAlpha = smoothstep(0.885, 0.945, p) * (1 - smoothstep(0.955, 0.99, p));
      if (brandAlpha > 0.01) {
        const mobile = cw <= 720;
        const size = Math.round(Math.min(cw * (mobile ? 0.145 : 0.115), mobile ? 96 : 168));
        ctx.save();
        ctx.font = `400 ${size}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillStyle = `rgba(255, 255, 255, ${(brandAlpha * 0.72).toFixed(3)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = `rgba(18, 22, 28, ${(brandAlpha * 0.25).toFixed(3)})`;
        ctx.shadowBlur = 24;
        const word = 'HALVERN';
        const spanW = cw * (mobile ? 0.78 : 0.64);
        const stepX = spanW / (word.length - 1);
        const startX = cw * 0.5 - spanW * 0.5;
        const wordY = ch * (mobile ? 0.21 : 0.19);
        word.split('').forEach((chLetter, li) => {
          ctx.fillText(chLetter, startX + li * stepX, wordY);
        });
        ctx.restore();
      }

      ctx.restore();
    };

    syncDomOverlays(0);
    rafId = requestAnimationFrame(frameLoop);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      cancelGlide();
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', cancelGlide);
      window.removeEventListener('touchstart', cancelGlide);
      window.removeEventListener('keydown', onKeyDown);
      bitmaps.forEach((bm) => bm?.close?.());
    };
  }, [onLoadProgress]);

  const currentPhase = HERO_PHASES[phaseIdx] || HERO_PHASES[0];

  return (
    <section id="top" ref={trackRef} className="hero-scroll-track">
      <div className="hero-sticky-viewport">
        <div className="hero-photo-stage">
          <canvas key="hero-seq-8k-v20" ref={canvasRef} className="hero-master-canvas" />
          <div className="hero-film-scrim" />
          <div className="hero-cinema-vignette" />
        </div>

        <div ref={captionStageRef} className="hero-caption-stage">
          <div ref={captionLine1Ref} className="hero-caption-line">
            {currentPhase.line1}
          </div>
          <div ref={captionLine2Ref} className="hero-caption-line">
            {currentPhase.line2}
          </div>
        </div>

        <div ref={cueRef} className="hero-cue-vertical">
          <span>Scroll</span>
          <i aria-hidden="true" />
        </div>

        <div ref={railWrapRef} className="hero-rail-vertical">
          <i ref={railBarRef} style={{ transform: 'scaleY(0)' }} />
        </div>

        <div ref={wipeRef} className="hero-light-wipe" style={{ opacity: 0 }} />
      </div>
    </section>
  );
}
