import React, { useEffect, useRef, useState } from 'react';
import { DAYLIGHT_PRESETS } from '../data/halvernData';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function formatClock(decimalHours) {
  const totalMins = Math.round(decimalHours * 60);
  const hh = Math.floor(totalMins / 60) % 24;
  const mm = totalMins % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function getPhaseLabel(t) {
  if (t < 8.5) return 'first light';
  if (t < 12.5) return 'morning clarity';
  if (t < 14.5) return 'high coastal sun';
  if (t < 17.6) return 'golden hour';
  if (t < 18.8) return 'sunset from the west';
  return 'blue hour, from the west';
}

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uScale;
  uniform float uMorning;
  uniform float uBlue;
  varying vec2 vUv;

  void main() {
    // Aspect-cover UV mapping so photo stays razor sharp without distortion
    vec2 uv = (vUv - 0.5) * uScale + 0.5;
    vec3 col = texture2D(uTex, clamp(uv, 0.001, 0.999)).rgb;

    float lum = dot(col, vec3(0.299, 0.587, 0.114));

    // Window aperture bounds in interior-golden.jpg
    float winX = smoothstep(0.18, 0.20, uv.x) * (1.0 - smoothstep(0.78, 0.80, uv.x));
    float winY = smoothstep(0.13, 0.15, uv.y) * (1.0 - smoothstep(0.60, 0.63, uv.y));
    float inWindow = winX * winY;

    // Separate sky above horizon (~0.43) and sea below horizon
    float skyMask = inWindow * (1.0 - smoothstep(0.415, 0.44, uv.y)) * smoothstep(0.42, 0.66, lum);
    float seaMask = inWindow * smoothstep(0.425, 0.45, uv.y) * (1.0 - smoothstep(0.58, 0.62, uv.y)) * smoothstep(0.30, 0.50, lum);

    // 1) MORNING (06:03 first light) — crisp cool dawn balance, soft blue sky & sea
    if (uMorning > 0.001) {
      float gray = lum;
      vec3 coolRoom = mix(col, vec3(gray) * vec3(0.92, 0.97, 1.06), 0.34);
      coolRoom *= vec3(0.93, 0.96, 1.03);
      vec3 morningSky = mix(vec3(0.48, 0.66, 0.84), vec3(0.84, 0.91, 0.96), smoothstep(0.14, 0.43, uv.y));
      vec3 morningSea = mix(vec3(0.32, 0.48, 0.63), vec3(0.48, 0.63, 0.76), smoothstep(0.43, 0.60, uv.y));
      vec3 morningCol = mix(coolRoom, morningSky, skyMask * 0.82);
      morningCol = mix(morningCol, morningSea, seaMask * 0.65);
      col = mix(col, morningCol, uMorning);
    }

    // 2) BLUE HOUR (19:20 blue hour, from the west) — cobalt twilight sky, coral sunset horizon, warm interior lighting
    if (uBlue > 0.001) {
      vec3 duskRoom = col * vec3(0.44, 0.48, 0.58);
      // Warm 2700K interior ceiling cove & right oak-slat wall illumination
      float ceilingGlow = (1.0 - smoothstep(0.0, 0.24, uv.y)) * smoothstep(0.15, 0.85, uv.x);
      float wallGlow = smoothstep(0.55, 0.98, uv.x) * smoothstep(0.12, 0.82, uv.y);
      float warmLight = clamp(ceilingGlow * 0.55 + wallGlow * 0.65, 0.0, 1.0);
      duskRoom += col * vec3(1.05, 0.68, 0.34) * warmLight * 0.72;

      // Deep cobalt sky + crisp coral-amber sunset horizon line
      float horizonBand = exp(-pow((uv.y - 0.422) / 0.022, 2.0));
      vec3 blueSky = mix(vec3(0.08, 0.16, 0.34), vec3(0.20, 0.34, 0.56), smoothstep(0.14, 0.42, uv.y));
      blueSky = mix(blueSky, vec3(0.92, 0.45, 0.26), horizonBand * 0.85);

      vec3 blueSea = mix(vec3(0.09, 0.18, 0.34), vec3(0.13, 0.24, 0.40), smoothstep(0.43, 0.60, uv.y));
      blueSea += vec3(0.45, 0.20, 0.12) * exp(-pow((uv.y - 0.445) / 0.028, 2.0)) * 0.45;

      vec3 blueCol = mix(duskRoom, blueSky, skyMask * 0.94);
      blueCol = mix(blueCol, blueSea, seaMask * 0.84);
      col = mix(col, blueCol, uBlue);
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export default function DaylightSection() {
  const canvasRef = useRef(null);
  const timeRef = useRef(15.08);
  const [timeOfDay, setTimeOfDay] = useState(15.08);

  useEffect(() => {
    timeRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uScale = gl.getUniformLocation(prog, 'uScale');
    const uMorning = gl.getUniformLocation(prog, 'uMorning');
    const uBlue = gl.getUniformLocation(prog, 'uBlue');

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let imgAspect = 16 / 9;
    let ready = false;
    const img = new Image();
    img.src = '/assets/interior-golden.jpg';
    img.onload = () => {
      imgAspect = img.naturalWidth / img.naturalHeight;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      ready = true;
    };

    let raf = 0;
    let smoothTime = timeRef.current;
    let lastTime = performance.now();

    const render = (now) => {
      raf = requestAnimationFrame(render);
      if (!ready) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const lerpAlpha = 1 - Math.exp(-dt * 9.0);
      smoothTime += (timeRef.current - smoothTime) * lerpAlpha;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);

      const canvasAspect = w / Math.max(1, h);
      let sx = 1;
      let sy = 1;
      if (canvasAspect > imgAspect) {
        sy = imgAspect / canvasAspect;
      } else {
        sx = canvasAspect / imgAspect;
      }

      const t = smoothTime;
      const morning = clamp01(1 - (t - 6.0) / 5.5);
      const blue = clamp01((t - 16.4) / 3.0);

      gl.uniform2f(uScale, sx, sy);
      gl.uniform1f(uMorning, morning);
      gl.uniform1f(uBlue, blue);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="daylight" className="daylight-section">
      <canvas key="daylight-smooth-v3" ref={canvasRef} className="daylight-canvas" />

      {/* Exact 2-line left copy matching 00:15-00:17 */}
      <div className="daylight-copy">
        <h2>
          Follow the light
          <br />
          through your day.
        </h2>
      </div>

      {/* Minimalist floating white time track directly over wooden floor (no dark box) */}
      <div className="daylight-slider-clean">
        <div className="daylight-time-inline">
          <span className="daylight-clock">{formatClock(timeOfDay)}</span>
          <span className="daylight-phase">{getPhaseLabel(timeOfDay)}</span>
        </div>

        <input
          type="range"
          min={6.0}
          max={20.0}
          step={0.02}
          value={timeOfDay}
          onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
          className="daylight-range-clean"
          aria-label="Time of day lighting slider"
        />

        <div className="daylight-presets-clean">
          {DAYLIGHT_PRESETS.filter((p) => p.clock !== '11:15').map((preset) => (
            <button
              key={preset.clock}
              type="button"
              className={`daylight-preset-btn ${
                Math.abs(timeOfDay - preset.time) < 0.45 ? 'active' : ''
              }`}
              onClick={() => setTimeOfDay(preset.time)}
            >
              {preset.clock}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
