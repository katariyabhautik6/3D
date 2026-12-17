import React, { useEffect, useRef, useState } from 'react';
import { HERO_PHASES } from '../data/halvernData';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Extract ONLY newly added architectural elements & dust between camera-locked frames
function extractSplitDiffLayers(imgNext, imgPrev, bounds, splitYFrac, overlapFrac = 0.05) {
  const w = imgNext.naturalWidth;
  const h = imgNext.naturalHeight;

  const cPrev = document.createElement('canvas');
  cPrev.width = w;
  cPrev.height = h;
  const ctxPrev = cPrev.getContext('2d');
  ctxPrev.drawImage(imgPrev, 0, 0);
  const dPrev = ctxPrev.getImageData(0, 0, w, h).data;

  const cUpper = document.createElement('canvas');
  cUpper.width = w;
  cUpper.height = h;
  const ctxUpper = cUpper.getContext('2d');
  ctxUpper.drawImage(imgNext, 0, 0);
  const upperImgData = ctxUpper.getImageData(0, 0, w, h);
  const du = upperImgData.data;

  const cLower = document.createElement('canvas');
  cLower.width = w;
  cLower.height = h;
  const ctxLower = cLower.getContext('2d');
  ctxLower.drawImage(imgNext, 0, 0);
  const lowerImgData = ctxLower.getImageData(0, 0, w, h);
  const dl = lowerImgData.data;

  const xMin = Math.floor(w * bounds.x0);
  const xMax = Math.floor(w * bounds.x1);
  const yMin = Math.floor(h * bounds.y0);
  const yMax = Math.floor(h * bounds.y1);
  const feather = Math.floor(w * 0.04);

  for (let y = 0; y < h; y += 1) {
    const yFrac = y / h;
    const lowerWeight = smoothstep(splitYFrac - overlapFrac, splitYFrac + overlapFrac, yFrac);
    const upperWeight = 1 - lowerWeight;

    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      if (x < xMin || x > xMax || y < yMin || y > yMax) {
        du[idx + 3] = 0;
        dl[idx + 3] = 0;
        continue;
      }

      const diff =
        Math.abs(du[idx] - dPrev[idx]) +
        Math.abs(du[idx + 1] - dPrev[idx + 1]) +
        Math.abs(du[idx + 2] - dPrev[idx + 2]);

      let alpha = smoothstep(26, 68, diff);
      const fx = Math.min(clamp01((x - xMin) / feather), clamp01((xMax - x) / feather));
      const fy = Math.min(clamp01((y - yMin) / feather), clamp01((yMax - y) / feather));
      alpha *= fx * fy;

      du[idx + 3] = Math.round(alpha * upperWeight * 255);
      dl[idx + 3] = Math.round(alpha * lowerWeight * 255);
    }
  }

  ctxUpper.putImageData(upperImgData, 0, 0);
  ctxLower.putImageData(lowerImgData, 0, 0);
  return { upperRigidCanvas: cUpper, lowerDustCanvas: cLower };
}

// Extract floating window & bronze louver frames against pure sky in Frame 4
function buildFrame4Layers(img4) {
  const w = img4.naturalWidth;
  const h = img4.naturalHeight;

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w;
  baseCanvas.height = h;
  const bCtx = baseCanvas.getContext('2d');
  bCtx.drawImage(img4, 0, 0);

  const leftFly = document.createElement('canvas');
  leftFly.width = w;
  leftFly.height = h;
  const lCtx = leftFly.getContext('2d');
  lCtx.drawImage(img4, 0, 0);

  const rightFly = document.createElement('canvas');
  rightFly.width = w;
  rightFly.height = h;
  const rCtx = rightFly.getContext('2d');
  rCtx.drawImage(img4, 0, 0);

  const extractSkyObject = (flyCtx, box, cleanSkySampleX) => {
    const imgData = flyCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const baseData = bCtx.getImageData(0, 0, w, h);
    const bd = baseData.data;

    const x0 = Math.floor(w * box.x0);
    const x1 = Math.floor(w * box.x1);
    const y0 = Math.floor(h * box.y0);
    const y1 = Math.floor(h * box.y1);
    const sx = Math.floor(w * cleanSkySampleX);

    for (let y = 0; y < h; y += 1) {
      const skyIdx = (y * w + sx) * 4;
      const sr = bd[skyIdx];
      const sg = bd[skyIdx + 1];
      const sb = bd[skyIdx + 2];

      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        if (x < x0 || x > x1 || y < y0 || y > y1) {
          d[idx + 3] = 0;
          continue;
        }
        const skyDiff =
          Math.abs(d[idx] - sr) + Math.abs(d[idx + 1] - sg) + Math.abs(d[idx + 2] - sb);
        const objAlpha = smoothstep(22, 54, skyDiff);
        d[idx + 3] = Math.round(objAlpha * 255);

        if (objAlpha > 0.02) {
          bd[idx] = Math.round(bd[idx] * (1 - objAlpha) + sr * objAlpha);
          bd[idx + 1] = Math.round(bd[idx + 1] * (1 - objAlpha) + sg * objAlpha);
          bd[idx + 2] = Math.round(bd[idx + 2] * (1 - objAlpha) + sb * objAlpha);
        }
      }
    }

    flyCtx.putImageData(imgData, 0, 0);
    bCtx.putImageData(baseData, 0, 0);
  };

  extractSkyObject(lCtx, { x0: 0.11, x1: 0.195, y0: 0.24, y1: 0.48 }, 0.05);
  extractSkyObject(rCtx, { x0: 0.855, x1: 0.925, y0: 0.23, y1: 0.47 }, 0.96);

  return { baseCanvas, leftFly, rightFly };
}

export default function HeroScroll3D() {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const readScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const totalScrollable = trackRef.current.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      targetProgressRef.current = clamp01(
        totalScrollable > 0 ? scrolled / totalScrollable : 0
      );
    };

    let raf = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const alpha = 1 - Math.exp(-dt * 9.5);
      const prev = smoothProgressRef.current;
      const next = prev + (targetProgressRef.current - prev) * alpha;
      const vel = (next - prev) / Math.max(0.001, dt);
      velocityRef.current += (vel - velocityRef.current) * 0.2;

      if (Math.abs(next - prev) > 0.00005) {
        smoothProgressRef.current = next;
        setProgress(next);
      }
      raf = requestAnimationFrame(tick);
    };

    readScroll();
    raf = requestAnimationFrame(tick);
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sources = [
      '/assets/frame-1.jpg',
      '/assets/frame-2.jpg',
      '/assets/frame-3.jpg',
      '/assets/frame-4.jpg',
      '/assets/frame-5.jpg',
      '/assets/hero-5-complete.jpg',
    ];

    let imgs = null;
    let firstFrameImg = null;
    let colsLayers = null;
    let slabsLayers = null;
    let frame4Parts = null;
    let destroyed = false;

    const firstImg = new Image();
    firstImg.src = sources[0];
    firstImg.onload = () => {
      if (!destroyed) firstFrameImg = firstImg;
    };

    Promise.all(
      sources.map(
        (src) =>
          new Promise((resolve) => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.src = src;
          })
      )
    ).then((loaded) => {
      if (destroyed) return;
      imgs = loaded;
      colsLayers = extractSplitDiffLayers(
        loaded[1],
        loaded[0],
        { x0: 0.2, x1: 0.78, y0: 0.14, y1: 0.82 },
        0.37,
        0.045
      );
      slabsLayers = extractSplitDiffLayers(
        loaded[2],
        loaded[1],
        { x0: 0.16, x1: 0.86, y0: 0.1, y1: 0.82 },
        0.35,
        0.045
      );
      frame4Parts = buildFrame4Layers(loaded[3]);
    });

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.sin(i * 73.1) * 0.5 + 0.5,
      y: Math.cos(i * 29.7) * 0.5 + 0.5,
      r: 0.8 + (i % 3) * 0.55,
      speed: 0.35 + (i % 5) * 0.14,
      phase: i * 1.3,
    }));

    const seaGlints = Array.from({ length: 24 }, (_, i) => ({
      x: 0.04 + (i / 24) * 0.42,
      y: 0.17 + ((i * 7) % 13) * 0.014,
      w: 8 + (i % 4) * 6,
      phase: i * 0.9,
    }));

    const coverRect = (cw, ch, iw, ih, scale = 1, panX = 0, panY = 0) => {
      const ca = cw / ch;
      const ia = iw / ih;
      let dw = cw;
      let dh = ch;
      if (ca > ia) {
        dh = cw / ia;
      } else {
        dw = ch * ia;
      }
      dw *= scale;
      dh *= scale;
      const dx = (cw - dw) * 0.5 + panX * cw;
      const dy = (ch - dh) * 0.5 + panY * ch;
      return { dx, dy, dw, dh };
    };

    let rafId = 0;
    const render = (now) => {
      rafId = requestAnimationFrame(render);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (!imgs || !colsLayers || !slabsLayers || !frame4Parts) {
        if (firstFrameImg) {
          if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
            canvas.width = Math.floor(cw * dpr);
            canvas.height = Math.floor(ch * dpr);
          }
          ctx.save();
          ctx.scale(dpr, dpr);
          const r0 = coverRect(cw, ch, firstFrameImg.naturalWidth, firstFrameImg.naturalHeight, 1.02, 0, 0.01);
          ctx.drawImage(firstFrameImg, r0.dx, r0.dy, r0.dw, r0.dh);
          ctx.restore();
        }
        return;
      }

      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, cw, ch);

      const p = smoothProgressRef.current;
      const timeSec = now * 0.001;

      const pulse1 = Math.exp(-Math.pow((p - 0.17) / 0.013, 2)) * Math.sin(p * 260) * 0.0022;
      const pulse2 = Math.exp(-Math.pow((p - 0.36) / 0.014, 2)) * Math.sin(p * 260) * 0.0025;
      const pulse3 = Math.exp(-Math.pow((p - 0.76) / 0.016, 2)) * Math.sin(p * 240) * 0.0024;
      const impactY = pulse1 + pulse2 + pulse3;

      // ================================================================
      // 00:00 -> 00:03 (0.00 -> 0.45): Locked-Camera Blueprint Construction (Frames 1 -> 2 -> 3)
      // Camera pushes slightly in during 00:00-00:01, then PULLS BACK WIDE during 00:02-00:03!
      // ================================================================
      if (p < 0.46) {
        const phaseAlpha = 1 - smoothstep(0.425, 0.455, p);

        let scale = 1.02;
        let panY = 0.01;
        if (p < 0.22) {
          // 00:00 -> 00:01: subtle push in as walls & columns assemble
          const t1 = easeInOutCubic(p / 0.22);
          scale = 1.02 + t1 * 0.10; // -> 1.12
          panY = 0.01 - t1 * 0.015 + impactY;
        } else {
          // 00:02 -> 00:03: camera PULLS BACK WIDE just like video!
          const t2 = easeInOutCubic((p - 0.22) / 0.23);
          scale = 1.12 - t2 * 0.12; // 1.12 -> 1.00
          panY = -0.005 + t2 * 0.005 + impactY;
        }

        const r = coverRect(cw, ch, imgs[0].naturalWidth, imgs[0].naturalHeight, scale, 0, panY);

        ctx.save();
        ctx.globalAlpha = phaseAlpha;
        ctx.drawImage(imgs[0], r.dx, r.dy, r.dw, r.dh);

        // Live Mediterranean sea sun-glints
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        seaGlints.forEach((sg) => {
          const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 2.2 + sg.phase);
          if (shimmer > 0.45) {
            ctx.fillStyle = `rgba(255, 248, 225, ${(shimmer - 0.45) * 0.55 * phaseAlpha})`;
            ctx.fillRect(r.dx + r.dw * sg.x, r.dy + r.dh * sg.y, sg.w * shimmer, 1.4);
          }
        });
        ctx.restore();

        // 00:01 (0.045 -> 0.20): Columns fall cleanly through sky, THEN ground dust erupts upward!
        if (p >= 0.045 && p < 0.23) {
          const colDropT = easeOutCubic(smoothstep(0.05, 0.175, p));
          const colOffsetY = -(1 - colDropT) * r.dh * 0.28;
          const colAlpha = smoothstep(0.045, 0.075, p);

          if (colDropT < 0.96) {
            const shAlpha = colDropT * 0.26 * phaseAlpha * colAlpha;
            const shGrad = ctx.createRadialGradient(
              r.dx + r.dw * 0.5,
              r.dy + r.dh * 0.62,
              10,
              r.dx + r.dw * 0.5,
              r.dy + r.dh * 0.62,
              r.dw * 0.18
            );
            shGrad.addColorStop(0, `rgba(14, 24, 38, ${shAlpha})`);
            shGrad.addColorStop(1, 'rgba(14, 24, 38, 0)');
            ctx.fillStyle = shGrad;
            ctx.fillRect(r.dx + r.dw * 0.3, r.dy + r.dh * 0.44, r.dw * 0.4, r.dh * 0.34);
          }

          ctx.save();
          ctx.globalAlpha = phaseAlpha * colAlpha;
          ctx.drawImage(colsLayers.upperRigidCanvas, r.dx, r.dy + colOffsetY, r.dw, r.dh);
          ctx.restore();

          const dustEruptT = easeOutCubic(smoothstep(0.13, 0.215, p));
          if (dustEruptT > 0.01) {
            const dustScale = 0.72 + dustEruptT * 0.28;
            const dustRiseY = (1 - dustEruptT) * r.dh * 0.06;
            const dwDust = r.dw * dustScale;
            const dhDust = r.dh * dustScale;
            const dxDust = r.dx + (r.dw - dwDust) * 0.5;
            const dyDust = r.dy + (r.dh - dhDust) * 0.56 + dustRiseY;

            ctx.save();
            ctx.globalAlpha = phaseAlpha * dustEruptT;
            ctx.drawImage(colsLayers.lowerDustCanvas, dxDust, dyDust, dwDust, dhDust);
            ctx.restore();
          }
        }
        if (p >= 0.195) {
          const settle2 = smoothstep(0.195, 0.225, p);
          ctx.save();
          ctx.globalAlpha = phaseAlpha * settle2;
          ctx.drawImage(imgs[1], r.dx, r.dy, r.dw, r.dh);
          ctx.restore();
        }

        // 00:02 -> 00:03 (0.23 -> 0.41): Roof slabs drop down + portico dust erupts as camera pulls back!
        if (p >= 0.23 && p < 0.425) {
          const slabDropT = easeOutCubic(smoothstep(0.235, 0.365, p));
          const slabOffsetY = -(1 - slabDropT) * r.dh * 0.25;
          const slabAlpha = smoothstep(0.23, 0.265, p);

          if (slabDropT < 0.96) {
            const shAlpha = slabDropT * 0.26 * phaseAlpha * slabAlpha;
            const shGrad = ctx.createRadialGradient(
              r.dx + r.dw * 0.52,
              r.dy + r.dh * 0.56,
              12,
              r.dx + r.dw * 0.52,
              r.dy + r.dh * 0.56,
              r.dw * 0.22
            );
            shGrad.addColorStop(0, `rgba(14, 24, 38, ${shAlpha})`);
            shGrad.addColorStop(1, 'rgba(14, 24, 38, 0)');
            ctx.fillStyle = shGrad;
            ctx.fillRect(r.dx + r.dw * 0.26, r.dy + r.dh * 0.36, r.dw * 0.52, r.dh * 0.38);
          }

          ctx.save();
          ctx.globalAlpha = phaseAlpha * slabAlpha;
          ctx.drawImage(slabsLayers.upperRigidCanvas, r.dx, r.dy + slabOffsetY, r.dw, r.dh);
          ctx.restore();

          const slabDustT = easeOutCubic(smoothstep(0.315, 0.405, p));
          if (slabDustT > 0.01) {
            const dustScale = 0.78 + slabDustT * 0.22;
            const dustRiseY = (1 - slabDustT) * r.dh * 0.05;
            const dwDust = r.dw * dustScale;
            const dhDust = r.dh * dustScale;
            const dxDust = r.dx + (r.dw - dwDust) * 0.5;
            const dyDust = r.dy + (r.dh - dhDust) * 0.52 + dustRiseY;

            ctx.save();
            ctx.globalAlpha = phaseAlpha * slabDustT;
            ctx.drawImage(slabsLayers.lowerDustCanvas, dxDust, dyDust, dwDust, dhDust);
            ctx.restore();
          }
        }
        if (p >= 0.395) {
          const settle3 = smoothstep(0.395, 0.425, p);
          ctx.save();
          ctx.globalAlpha = phaseAlpha * settle3;
          ctx.drawImage(imgs[2], r.dx, r.dy, r.dw, r.dh);
          ctx.restore();
        }

        ctx.restore();
      }

      // ================================================================
      // 00:05 (0.44 -> 0.67): "Bronze fins, set to the sun." (Frame 4)
      // Emerges from 00:04 warm golden-dust veil, bronze louvers & glass fly inward
      // ================================================================
      if (p >= 0.435 && p <= 0.68) {
        const fadeIn = smoothstep(0.435, 0.465, p);
        const fadeOut = 1 - smoothstep(0.645, 0.675, p);
        const alpha = Math.min(fadeIn, fadeOut);
        if (alpha > 0.002) {
          const t = easeInOutCubic((p - 0.445) / 0.225);
          const scale = 1.07 - t * 0.055;
          const panX = 0.022 - t * 0.044;
          const r = coverRect(cw, ch, imgs[3].naturalWidth, imgs[3].naturalHeight, scale, panX, 0);

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.drawImage(frame4Parts.baseCanvas, r.dx, r.dy, r.dw, r.dh);

          const flyT = easeOutCubic(smoothstep(0.455, 0.65, p));
          const leftOffsetX = (-0.075 + flyT * 0.09) * r.dw;
          const rightOffsetX = (0.075 - flyT * 0.085) * r.dw;
          const arcY = -Math.sin(flyT * Math.PI) * r.dh * 0.015;

          ctx.drawImage(frame4Parts.leftFly, r.dx + leftOffsetX, r.dy + arcY, r.dw, r.dh);
          ctx.drawImage(frame4Parts.rightFly, r.dx + rightOffsetX, r.dy + arcY, r.dw, r.dh);

          ctx.restore();
        }
      }

      // ================================================================
      // 00:07 -> 00:08 (0.66 -> 0.87): "A garden pavilion on every roof." (Frame 5)
      // Emerges from 00:06 bronze-dust sweep looking up at roof, then PULLS BACK & TILTS DOWN!
      // ================================================================
      if (p >= 0.655 && p <= 0.875) {
        const fadeIn = smoothstep(0.655, 0.685, p);
        const fadeOut = 1 - smoothstep(0.84, 0.87, p);
        const alpha = Math.min(fadeIn, fadeOut);
        if (alpha > 0.002) {
          const t = easeInOutCubic((p - 0.665) / 0.205);
          // 00:07 tight close-up (1.14) -> 00:08 pulls back (1.03) & shifts downward
          const scale = 1.14 - t * 0.11;
          const panY = 0.028 - t * 0.048 + impactY;
          const r = coverRect(cw, ch, imgs[4].naturalWidth, imgs[4].naturalHeight, scale, 0, panY);

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.drawImage(imgs[4], r.dx, r.dy, r.dw, r.dh);

          ctx.globalCompositeOperation = 'screen';
          const roofGlow = ctx.createRadialGradient(
            r.dx + r.dw * 0.48,
            r.dy + r.dh * 0.18,
            10,
            r.dx + r.dw * 0.48,
            r.dy + r.dh * 0.18,
            r.dw * 0.28
          );
          roofGlow.addColorStop(0, `rgba(255, 222, 174, ${0.14 * alpha})`);
          roofGlow.addColorStop(1, 'rgba(255, 222, 174, 0)');
          ctx.fillStyle = roofGlow;
          ctx.fillRect(0, 0, cw, ch);

          ctx.restore();
        }
      }

      // ================================================================
      // 00:09 (0.85 -> 1.00): Completed Twin Towers + HALVERN wordmark BEHIND towers!
      // ================================================================
      if (p >= 0.845) {
        const revealFade = smoothstep(0.845, 0.885, p);
        const localT = easeInOutCubic((p - 0.855) / 0.145);
        const scale = 1.08 - localT * 0.08;
        const hero5 = imgs[5];
        const r = coverRect(cw, ch, hero5.naturalWidth, hero5.naturalHeight, scale, 0, -0.012 * (1 - localT));

        ctx.save();
        ctx.globalAlpha = revealFade;
        ctx.drawImage(hero5, r.dx, r.dy, r.dw, r.dh);

        const wordAlpha = smoothstep(0.875, 0.935, p);
        const wordSlideY = (1 - smoothstep(0.875, 0.94, p)) * 18;
        if (wordAlpha > 0.005) {
          ctx.save();
          ctx.globalAlpha = revealFade * wordAlpha * 0.92;
          const isMobile = cw < 640;
          const fontSize = isMobile
            ? Math.max(cw * 0.105, 34)
            : Math.min(Math.max(cw * 0.135, 68), 230);
          ctx.font = `500 ${fontSize}px 'Instrument Sans', 'Inter', sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const wordY = r.dy + r.dh * (isMobile ? 0.36 : 0.41) + wordSlideY;
          const letters = ['H', 'A', 'L', 'V', 'E', 'R', 'N'];
          const totalW = cw * (isMobile ? 0.84 : 0.78);
          letters.forEach((chLetter, idx) => {
            const lx = cw * 0.5 - totalW * 0.5 + (idx / (letters.length - 1)) * totalW;
            ctx.fillText(chLetter, lx, wordY);
          });
          ctx.restore();
        }

        const towerSlices = [
          { x0: 0.281, x1: 0.451, y0: 0.14, y1: 0.65 },
          { x0: 0.549, x1: 0.719, y0: 0.14, y1: 0.65 },
        ];
        towerSlices.forEach((ts) => {
          ctx.drawImage(
            hero5,
            hero5.naturalWidth * ts.x0,
            hero5.naturalHeight * ts.y0,
            hero5.naturalWidth * (ts.x1 - ts.x0),
            hero5.naturalHeight * (ts.y1 - ts.y0),
            r.dx + r.dw * ts.x0,
            r.dy + r.dh * ts.y0,
            r.dw * (ts.x1 - ts.x0),
            r.dh * (ts.y1 - ts.y0)
          );
        });

        ctx.restore();
      }

      // ================================================================
      // 00:04 & 00:06 EXACT VIDEO DUST-VEIL CAMERA SWEEPS
      // Matches the warm sandy fog wipe at 00:04 and dark-bronze dust wipe at 00:06!
      // ================================================================
      const veil1 = Math.exp(-Math.pow((p - 0.445) / 0.017, 2)) * 0.92; // 00:04 warm golden dust veil
      const veil2 = Math.exp(-Math.pow((p - 0.665) / 0.017, 2)) * 0.94; // 00:06 dark bronze dust veil
      const veil3 = Math.exp(-Math.pow((p - 0.855) / 0.015, 2)) * 0.55; // 00:08->00:09 warm mist bridge

      if (veil1 > 0.01) {
        ctx.save();
        const g1 = ctx.createLinearGradient(0, 0, 0, ch);
        g1.addColorStop(0, `rgba(116, 94, 68, ${veil1 * 0.92})`);
        g1.addColorStop(0.55, `rgba(182, 152, 114, ${veil1})`);
        g1.addColorStop(1, `rgba(132, 106, 76, ${veil1 * 0.95})`);
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      if (veil2 > 0.01) {
        ctx.save();
        const g2 = ctx.createLinearGradient(0, 0, 0, ch);
        g2.addColorStop(0, `rgba(52, 40, 30, ${veil2 * 0.96})`);
        g2.addColorStop(0.6, `rgba(98, 72, 46, ${veil2})`);
        g2.addColorStop(1, `rgba(62, 46, 32, ${veil2 * 0.96})`);
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      if (veil3 > 0.01) {
        ctx.save();
        const g3 = ctx.createLinearGradient(0, 0, 0, ch);
        g3.addColorStop(0, `rgba(184, 198, 212, ${veil3 * 0.7})`);
        g3.addColorStop(0.65, `rgba(226, 196, 158, ${veil3})`);
        g3.addColorStop(1, `rgba(168, 146, 122, ${veil3 * 0.85})`);
        ctx.fillStyle = g3;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      // Subtle golden sunbeam rays & sharp motes
      const moteAlpha = (1 - smoothstep(0.86, 0.96, p)) * (1 - Math.max(veil1, veil2) * 0.7);
      if (moteAlpha > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const rayGrad = ctx.createLinearGradient(cw * 0.85, 0, cw * 0.35, ch * 0.75);
        rayGrad.addColorStop(0, `rgba(255, 228, 185, ${0.1 * moteAlpha})`);
        rayGrad.addColorStop(0.6, `rgba(255, 212, 160, ${0.04 * moteAlpha})`);
        rayGrad.addColorStop(1, 'rgba(255, 212, 160, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(cw * 0.55, 0);
        ctx.lineTo(cw, 0);
        ctx.lineTo(cw * 0.62, ch);
        ctx.lineTo(cw * 0.18, ch);
        ctx.closePath();
        ctx.fill();

        motes.forEach((m) => {
          const mx = ((m.x + p * 0.12 * m.speed + Math.sin(timeSec * 0.4 + m.phase) * 0.01) % 1) * cw;
          const my = ((m.y - p * 0.18 * m.speed + Math.cos(timeSec * 0.35 + m.phase) * 0.01 + 1) % 1) * ch;
          ctx.fillStyle = `rgba(255, 234, 198, ${0.38 * moteAlpha})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const currentPhase =
    HERO_PHASES.find((ph) => progress >= ph.start && progress <= ph.end) ||
    HERO_PHASES[HERO_PHASES.length - 1];

  // Match video: 00:06 dark sweep briefly hides caption, 00:09 HALVERN reveal hides bottom-left caption
  const isBlankBeat06 = progress >= 0.65 && progress < 0.685;
  const isFinalReveal = progress >= 0.865;
  const showCaption = !isBlankBeat06 && !isFinalReveal;

  // 00:09 -> 00:10 upward rising white sheet wipe matching the video!
  const wipeT = smoothstep(0.955, 1.0, progress);
  const scrollCueOpacity = 1 - smoothstep(0.01, 0.06, progress);

  const phaseSpan = Math.max(0.01, currentPhase.end - currentPhase.start);
  const phaseLocal = (progress - currentPhase.start) / phaseSpan;
  const outFade = 1 - smoothstep(0.84, 1.0, phaseLocal);

  const line1In = currentPhase.id === 'lines' ? 1 : smoothstep(0.0, 0.14, phaseLocal);
  const line2In = currentPhase.id === 'lines' ? 1 : smoothstep(0.06, 0.20, phaseLocal);

  const line1Alpha = line1In * outFade;
  const line2Alpha = line2In * outFade;
  const line1Y = (1 - line1In) * 14;
  const line2Y = (1 - line2In) * 16;

  const velTilt = clamp01(Math.abs(velocityRef.current) * 0.4) * Math.sign(velocityRef.current);
  const stageTiltX = (velTilt * 0.85).toFixed(3);

  return (
    <section id="top" ref={trackRef} className="hero-scroll-track">
      <div className="hero-sticky-viewport">
        <div
          className="hero-photo-stage"
          style={{
            transform: `perspective(1400px) rotateX(${stageTiltX}deg)`,
          }}
        >
          <canvas key="hero-video-exact-v16" ref={canvasRef} className="hero-master-canvas" />
          <div className="hero-cinema-vignette" />
        </div>

        {showCaption && (
          <div
            className="hero-caption-stage"
            style={{
              opacity: line1Alpha > 0 || line2Alpha > 0 ? 1 : 0,
            }}
          >
            <div
              className="hero-caption-line"
              style={{
                opacity: line1Alpha,
                transform: `translate3d(0, ${line1Y.toFixed(1)}px, 0)`,
              }}
            >
              {currentPhase.line1}
            </div>
            <div
              className="hero-caption-line"
              style={{
                opacity: line2Alpha,
                transform: `translate3d(0, ${line2Y.toFixed(1)}px, 0)`,
              }}
            >
              {currentPhase.line2}
            </div>
          </div>
        )}

        <div className="hero-scroll-cue" style={{ opacity: scrollCueOpacity }}>
          <span>Scroll</span>
          <span style={{ fontSize: 13 }}>↓</span>
        </div>

        <div className="hero-bottom-hairline">
          <div
            className="hero-bottom-hairline-fill"
            style={{ width: `${(progress * 100).toFixed(2)}%` }}
          />
        </div>

        {/* Rising #f4f2ee stone sheet matching 00:09 -> 00:10 transition */}
        <div
          className="hero-light-wipe"
          style={{
            opacity: wipeT > 0.005 ? 1 : 0,
            transform: `translate3d(0, ${((1 - wipeT) * 100).toFixed(2)}%, 0)`,
          }}
        />
      </div>
    </section>
  );
}
