import * as THREE from 'three';

function createCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d'), size };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates seamless procedural architectural textures and disposes them cleanly on teardown.
 */
export function createVillaTextures() {
  const created = [];
  const track = (tex) => {
    created.push(tex);
    return tex;
  };

  // 1. Honed Roman Travertine
  const travertineColor = (() => {
    const { canvas, ctx, size } = createCanvas(512);
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin(y * 0.045) * 6 + Math.cos(y * 0.13) * 3;
      const shade = 224 + Math.round(wave);
      ctx.fillStyle = `rgba(${shade}, ${shade - 10}, ${shade - 24}, 0.28)`;
      ctx.fillRect(0, y, size, 2);
    }

    for (let i = 0; i < 45; i++) {
      const y = (i * 11.7) % size;
      const alpha = 0.06 + (i % 5) * 0.02;
      ctx.fillStyle = `rgba(175, 156, 132, ${alpha})`;
      ctx.fillRect(0, y, size, 1.5);
    }

    ctx.strokeStyle = 'rgba(130, 118, 102, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    return track(finalizeTexture(canvas, 6, 18, true));
  })();

  // 2. Fluted Smoked European Walnut
  const walnutColor = (() => {
    const { canvas, ctx, size } = createCanvas(512);
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 2) {
      const flute = Math.sin((x / size) * Math.PI * 24) * 14;
      const grain = Math.sin(x * 0.27) * 6;
      const r = Math.min(255, Math.max(0, 74 + Math.round(flute + grain)));
      const g = Math.min(255, Math.max(0, 53 + Math.round((flute + grain) * 0.72)));
      const b = Math.min(255, Math.max(0, 37 + Math.round((flute + grain) * 0.5)));
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, 0, 2, size);
    }
    return track(finalizeTexture(canvas, 2, 1, true));
  })();

  const walnutBump = (() => {
    const { canvas, ctx, size } = createCanvas(256);
    for (let x = 0; x < size; x++) {
      const val = Math.round(128 + Math.sin((x / size) * Math.PI * 24) * 95);
      ctx.fillStyle = `rgb(${val},${val},${val})`;
      ctx.fillRect(x, 0, 1, size);
    }
    return track(finalizeTexture(canvas, 2, 1, false));
  })();

  // 3. Wide-Plank Oak Floor
  const oakColor = (() => {
    const { canvas, ctx, size } = createCanvas(512);
    ctx.fillStyle = '#7b5a3c';
    ctx.fillRect(0, 0, size, size);

    const planks = 6;
    const pw = size / planks;
    for (let p = 0; p < planks; p++) {
      const offset = ((p * 37) % 24) - 12;
      ctx.fillStyle = `rgb(${120 + offset}, ${88 + Math.round(offset * 0.7)}, ${58 + Math.round(offset * 0.5)})`;
      ctx.fillRect(p * pw, 0, pw - 2, size);

      for (let i = 0; i < 18; i++) {
        const gx = p * pw + ((i * 19) % (pw - 4));
        ctx.fillStyle = 'rgba(48, 30, 16, 0.14)';
        ctx.fillRect(gx, 0, 1.5, size);
      }
      ctx.fillStyle = 'rgba(35, 22, 12, 0.38)';
      ctx.fillRect(p * pw + pw - 2, 0, 2, size);
    }
    return track(finalizeTexture(canvas, 4, 4, true));
  })();

  // 4. Calacatta Viola Marble
  const marbleColor = (() => {
    const { canvas, ctx, size } = createCanvas(512);
    ctx.fillStyle = '#f3eee7';
    ctx.fillRect(0, 0, size, size);

    const drawVein = (startX, startY, width, alpha, color) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let x = startX;
      let y = startY;
      ctx.moveTo(x, y);
      for (let step = 0; step < 12; step++) {
        x += (size / 12) * 0.95;
        y += Math.sin(step * 1.1 + startY) * 26 + 12;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    for (let i = 0; i < 14; i++) {
      drawVein(-30, (i * 41) % size, 3.5 - (i % 3), 0.22, '#5a3a42');
      drawVein(-20, (i * 63 + 20) % size, 1.4, 0.35, '#3b242a');
    }
    return track(finalizeTexture(canvas, 2, 1, true));
  })();

  // 5. Sukabumi Coastal Pool Mosaic Tile
  const poolTileColor = (() => {
    const { canvas, ctx, size } = createCanvas(256);
    const cols = 8;
    const tile = size / cols;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const v = ((r * 7 + c * 13) % 20) - 10;
        ctx.fillStyle = `rgb(${28 + v}, ${96 + v}, ${98 + v})`;
        ctx.fillRect(c * tile + 1, r * tile + 1, tile - 2, tile - 2);
      }
    }
    return track(finalizeTexture(canvas, 8, 12, true));
  })();

  // 6. Boucle Textile Weave
  const boucleColor = (() => {
    const { canvas, ctx, size } = createCanvas(256);
    ctx.fillStyle = '#ece5d8';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 3) {
        const n = ((x * 13 + y * 29) % 18) - 9;
        ctx.fillStyle = `rgb(${232 + n}, ${225 + n}, ${212 + n})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    return track(finalizeTexture(canvas, 4, 4, true));
  })();

  // 7. Architectural Plaster / Warm Limestone Wall
  const plasterColor = (() => {
    const { canvas, ctx, size } = createCanvas(256);
    ctx.fillStyle = '#ded5c7';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(90,80,68,0.05)';
      ctx.fillRect(x, y, 4, 3);
    }
    return track(finalizeTexture(canvas, 3, 2, true));
  })();

  return {
    travertineColor,
    walnutColor,
    walnutBump,
    oakColor,
    marbleColor,
    poolTileColor,
    boucleColor,
    plasterColor,
    dispose: () => created.forEach((t) => t.dispose()),
  };
}
