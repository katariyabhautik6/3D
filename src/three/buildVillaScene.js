import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createVillaTextures } from './proceduralTextures.js';

export const VILLA_ZONES = [
  { index: '01', name: 'Main Entrance', note: 'Arrival Bridge & Pivot Portal', minT: 0, maxT: 0.14 },
  { index: '02', name: 'Grand Living Hall', note: 'Double-Height Travertine Pavilion', minT: 0.14, maxT: 0.30 },
  { index: '03', name: 'Designer Kitchen', note: 'Calacatta Viola Culinary Atelier', minT: 0.30, maxT: 0.48 },
  { index: '04', name: 'Master Bedroom', note: 'Private East-Wing Sanctuary', minT: 0.48, maxT: 0.64 },
  { index: '05', name: 'Spa Bathroom', note: 'Thermal Basalt Bath & Skylight', minT: 0.64, maxT: 0.79 },
  { index: '06', name: 'Botanical Courtyard', note: 'Olive Atrium & Reflecting Pond', minT: 0.79, maxT: 0.90 },
  { index: '07', name: 'Infinity Pool Deck', note: 'Zero-Edge Sunset Terrace', minT: 0.90, maxT: 1.01 },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds one continuous, physically connected 3D luxury villa scene in Three.js.
 * Returns update(progress, elapsed, mouseX, mouseY, speed), resize(w, h), and dispose().
 */
export function buildVillaScene(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1c1916');
  scene.fog = new THREE.FogExp2('#c49b76', 0.0058);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.55;
  roomEnv.dispose();
  pmrem.dispose();

  const textures = createVillaTextures();
  const disposables = [];
  const trackGeo = (g) => {
    disposables.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.push(m);
    return m;
  };

  const mats = {
    travertine: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.travertineColor,
        roughness: 0.36,
        metalness: 0.04,
      })
    ),
    plaster: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.plasterColor,
        roughness: 0.85,
        metalness: 0.02,
      })
    ),
    walnut: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.walnutColor,
        bumpMap: textures.walnutBump,
        bumpScale: 0.025,
        roughness: 0.48,
        metalness: 0.06,
      })
    ),
    oak: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.oakColor,
        roughness: 0.52,
        metalness: 0.04,
      })
    ),
    marble: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.marbleColor,
        roughness: 0.16,
        metalness: 0.08,
      })
    ),
    basalt: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252422',
        roughness: 0.55,
        metalness: 0.08,
      })
    ),
    bronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#8f7454',
        roughness: 0.28,
        metalness: 0.88,
      })
    ),
    darkBronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#26211c',
        roughness: 0.34,
        metalness: 0.82,
      })
    ),
    champagneGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#fff2dc',
        emissive: '#ffcf8f',
        emissiveIntensity: 1.6,
        roughness: 0.2,
      })
    ),
    boucle: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.boucleColor,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    linen: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f2ece2',
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    clearGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#e8f1f4',
        transparent: true,
        opacity: 0.22,
        roughness: 0.06,
        metalness: 0.05,
        reflectivity: 0.9,
        ior: 1.5,
      })
    ),
    frostedGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#efe9df',
        transparent: true,
        opacity: 0.68,
        roughness: 0.45,
        metalness: 0.05,
      })
    ),
    water: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1b4b54',
        roughness: 0.08,
        metalness: 0.45,
        transparent: true,
        opacity: 0.86,
      })
    ),
    poolTile: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.poolTileColor,
        roughness: 0.32,
        metalness: 0.05,
      })
    ),
    foliage: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#5a6b52',
        roughness: 0.82,
      })
    ),
    bark: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#4e4135',
        roughness: 0.9,
      })
    ),
  };

  const addBox = (w, h, d, mat, x, y, z, cast = true, receive = true) => {
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  };

  const buildWallWithOpening = ({
    z,
    xMin = -7.5,
    xMax = 7.5,
    height = 5.2,
    thickness = 0.28,
    openMin,
    openMax,
    openHeight,
    mat = mats.plaster,
  }) => {
    if (openMin > xMin) {
      const w = openMin - xMin;
      addBox(w, height, thickness, mat, xMin + w / 2, height / 2, z);
    }
    if (xMax > openMax) {
      const w = xMax - openMax;
      addBox(w, height, thickness, mat, openMax + w / 2, height / 2, z);
    }
    if (height > openHeight) {
      const w = openMax - openMin;
      const h = height - openHeight;
      addBox(w, h, thickness, mat, openMin + w / 2, openHeight + h / 2, z);
    }
  };

  // ==================== SKY DOME & COASTAL HORIZON ====================
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 512;
  const sCtx = skyCanvas.getContext('2d');
  const grad = sCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#1f2b3d');
  grad.addColorStop(0.38, '#536275');
  grad.addColorStop(0.62, '#c89b72');
  grad.addColorStop(0.75, '#f0c896');
  grad.addColorStop(1.0, '#2a241e');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 512);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(skyTex);

  const skyDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(320, 32, 24)),
    trackMat(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }))
  );
  scene.add(skyDome);

  const ocean = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(600, 360)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1f4252',
        roughness: 0.18,
        metalness: 0.62,
      })
    )
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(-40, -3.5, -180);
  scene.add(ocean);

  addBox(42, 4, 96, mats.basalt, 0, -2.05, -16, false, true);

  // ==================== LIGHTING ====================
  const hemiLight = new THREE.HemisphereLight('#ffebd2', '#4a3c30', 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffd8a8', 2.4);
  sunLight.position.set(-34, 24, -40);
  sunLight.target.position.set(0, 0, -18);
  scene.add(sunLight.target);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 160;
  sunLight.shadow.camera.left = -48;
  sunLight.shadow.camera.right = 48;
  sunLight.shadow.camera.top = 56;
  sunLight.shadow.camera.bottom = -56;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const warmLights = [
    { pos: [0, 2.9, 17], color: '#ffcb8c', intensity: 4.5, dist: 14 },
    { pos: [0, 4.3, 8.0], color: '#ffd9a8', intensity: 14, dist: 22 },
    { pos: [4.5, 2.1, 8.0], color: '#ffae63', intensity: 6, dist: 11 },
    { pos: [2.2, 3.0, -4.5], color: '#ffd6a1', intensity: 10, dist: 16 },
    { pos: [2.6, 2.7, -17.0], color: '#ffcf96', intensity: 9, dist: 15 },
    { pos: [3.2, 2.7, -28.0], color: '#ffe0b8', intensity: 10, dist: 15 },
    { pos: [6.4, 1.4, -51.5], color: '#ff9c4f', intensity: 11, dist: 16 },
  ];
  const dynamicLights = [];
  warmLights.forEach((cfg, i) => {
    const pt = new THREE.PointLight(cfg.color, cfg.intensity, cfg.dist, 1.6);
    pt.position.set(...cfg.pos);
    scene.add(pt);
    if (i === 2 || i === 6) dynamicLights.push({ light: pt, base: cfg.intensity, phase: i });
  });

  // ==================== CONTINUOUS ENVELOPE & FLOORS ====================
  addBox(15, 0.2, 47, mats.travertine, 0, -0.1, -9.5, false, true);

  addBox(0.32, 5.2, 13, mats.plaster, 7.5, 2.6, 7.5);
  addBox(0.32, 3.8, 34, mats.plaster, 7.5, 1.9, -16.0);

  // Recessed ceiling LED coves along right wall
  addBox(0.08, 0.05, 12.2, mats.champagneGlow, 7.22, 5.05, 7.5, false, false);
  addBox(0.08, 0.05, 32.0, mats.champagneGlow, 7.22, 3.68, -16.0, false, false);

  const addGlazingRun = (zStart, zEnd, height) => {
    const len = Math.abs(zStart - zEnd);
    const zMid = (zStart + zEnd) / 2;
    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, height - 0.16, len)), mats.clearGlass);
    glass.position.set(-7.5, height / 2, zMid);
    scene.add(glass);

    addBox(0.14, 0.12, len, mats.darkBronze, -7.5, 0.06, zMid, false, true);
    addBox(0.14, 0.14, len, mats.darkBronze, -7.5, height - 0.07, zMid, true, true);
    const bays = Math.max(2, Math.round(len / 3.6));
    for (let i = 0; i <= bays; i++) {
      const mz = zStart - (i / bays) * len;
      addBox(0.1, height, 0.08, mats.darkBronze, -7.5, height / 2, mz);
    }
  };
  addGlazingRun(14, 1, 5.2);
  addGlazingRun(1, -33, 3.8);

  // Exterior cantilevered coastal terrace outside left glass wall
  addBox(3.6, 0.22, 48, mats.travertine, -9.4, -0.11, -9.5, false, true);
  addBox(0.12, 0.45, 48, mats.basalt, -11.15, 0.12, -9.5);
  [10, -2, -16, -28].forEach((tz) => {
    addBox(1.2, 0.48, 1.2, mats.travertine, -9.8, 0.24, tz);
    const plant = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.62, 1)), mats.foliage);
    plant.position.set(-9.8, 0.92, tz);
    plant.scale.set(1.0, 1.25, 1.0);
    plant.castShadow = true;
    scene.add(plant);
  });

  // Ceilings
  addBox(15.4, 0.25, 13.2, mats.oak, 0, 5.25, 7.5);
  for (let z = 2.0; z <= 13.0; z += 1.1) {
    addBox(14.4, 0.14, 0.18, mats.walnut, 0, 5.08, z, false, false);
  }
  addBox(15.4, 0.25, 24.0, mats.oak, 0, 3.85, -11.0);
  addBox(4.8, 0.25, 10.0, mats.plaster, -5.1, 3.85, -28.0);
  addBox(4.8, 0.25, 10.0, mats.plaster, 5.1, 3.85, -28.0);
  const spaSkylight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.4, 0.06, 9.8)), mats.clearGlass);
  spaSkylight.position.set(0, 3.9, -28.0);
  scene.add(spaSkylight);

  // ==================== ZONE 1: EXTERIOR ENTRANCE & ARRIVAL (z: +26 to +14) ====================
  addBox(3.6, 0.24, 12.2, mats.travertine, 0, -0.05, 20.0, false, true);
  addBox(5.2, 0.12, 11.4, mats.basalt, -4.6, -0.18, 20.0, false, true);
  addBox(5.2, 0.12, 11.4, mats.basalt, 4.6, -0.18, 20.0, false, true);
  const arrivalWaterL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.0, 11.2)), mats.water);
  arrivalWaterL.rotation.x = -Math.PI / 2;
  arrivalWaterL.position.set(-4.6, -0.06, 20.0);
  scene.add(arrivalWaterL);
  const arrivalWaterR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.0, 11.2)), mats.water);
  arrivalWaterR.rotation.x = -Math.PI / 2;
  arrivalWaterR.position.set(4.6, -0.06, 20.0);
  scene.add(arrivalWaterR);

  addBox(0.4, 3.8, 12.0, mats.plaster, -7.5, 1.9, 20.0);
  addBox(0.4, 3.8, 12.0, mats.plaster, 7.5, 1.9, 20.0);
  addBox(9.2, 0.26, 4.6, mats.darkBronze, 0, 3.95, 16.2);
  addBox(8.8, 0.12, 4.2, mats.oak, 0, 3.82, 16.2, false, false);

  [21.8, 18.8, 15.8].forEach((bz) => {
    [-2.05, 2.05].forEach((bx) => {
      addBox(0.14, 0.55, 0.14, mats.darkBronze, bx, 0.28, bz);
      addBox(0.1, 0.08, 0.1, mats.champagneGlow, bx, 0.52, bz, false, false);
    });
  });

  // Main Facade Wall at z = 14 with central doorway + tall glazed sidelights
  buildWallWithOpening({
    z: 14.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 5.2,
    thickness: 0.36,
    openMin: -3.4,
    openMax: 3.4,
    openHeight: 3.55,
    mat: mats.plaster,
  });
  [-2.4, 2.4].forEach((sx) => {
    const sideGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 3.52, 0.05)), mats.clearGlass);
    sideGlass.position.set(sx, 1.76, 14.0);
    scene.add(sideGlass);
  });
  addBox(0.1, 3.6, 0.42, mats.darkBronze, -3.4, 1.8, 14.0);
  addBox(0.1, 3.6, 0.42, mats.darkBronze, 3.4, 1.8, 14.0);
  addBox(0.1, 3.6, 0.42, mats.darkBronze, -1.38, 1.8, 14.0);
  addBox(0.1, 3.6, 0.42, mats.darkBronze, 1.38, 1.8, 14.0);
  addBox(6.9, 0.1, 0.42, mats.darkBronze, 0, 3.58, 14.0);

  [-4.4, 4.4].forEach((wx) => {
    addBox(0.18, 0.65, 0.14, mats.darkBronze, wx, 2.2, 14.22);
    addBox(0.12, 0.52, 0.06, mats.champagneGlow, wx, 2.2, 14.27, false, false);
    addBox(1.1, 0.55, 1.1, mats.travertine, wx, 0.28, 15.2);
    const shrub = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.55, 1)), mats.foliage);
    shrub.position.set(wx, 0.95, 15.2);
    shrub.scale.set(1.1, 0.85, 1.1);
    shrub.castShadow = true;
    scene.add(shrub);
  });

  // Double Pivoting Front Entrance Doors (hinged at x = ±1.35, z = 14)
  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-1.34, 0, 14.0);
  scene.add(frontLeftPivot);
  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(1.34, 0, 14.0);
  scene.add(frontRightPivot);

  const buildFrontLeaf = (pivot, dirSign) => {
    const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.33, 3.52, 0.11)), mats.walnut);
    leaf.position.set(dirSign * 0.665, 1.76, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 1.45, 12)), mats.bronze);
    handle.position.set(dirSign * 1.18, 1.45, 0.085);
    pivot.add(handle);
    const handleIn = handle.clone();
    handleIn.position.z = -0.085;
    pivot.add(handleIn);
  };
  buildFrontLeaf(frontLeftPivot, +1);
  buildFrontLeaf(frontRightPivot, -1);

  // ==================== ZONE 2: THE GRAND LIVING HALL (z: +14 to +1) ====================
  addBox(6.2, 0.02, 7.6, mats.boucle, 2.2, 0.01, 7.5, false, true);

  addBox(4.2, 0.34, 1.15, mats.boucle, 2.8, 0.22, 5.2);
  addBox(4.2, 0.44, 0.24, mats.boucle, 2.8, 0.56, 4.74);
  addBox(1.15, 0.34, 3.8, mats.boucle, 4.35, 0.22, 7.6);
  addBox(0.24, 0.44, 3.8, mats.boucle, 4.82, 0.56, 7.6);
  [-0.9, 0.2, 1.2].forEach((px) => {
    addBox(0.45, 0.38, 0.16, mats.linen, 2.7 + px, 0.56, 5.02);
  });

  addBox(1.7, 0.08, 1.1, mats.travertine, 2.1, 0.38, 7.6);
  addBox(0.45, 0.34, 0.45, mats.travertine, 1.65, 0.17, 7.6);
  addBox(0.45, 0.34, 0.45, mats.travertine, 2.55, 0.17, 7.6);

  addBox(0.55, 4.8, 3.4, mats.basalt, 7.12, 2.4, 7.6);
  addBox(0.62, 0.22, 2.2, mats.champagneGlow, 7.08, 0.85, 7.6, false, false);

  const chandelierGroup = new THREE.Group();
  chandelierGroup.position.set(0.4, 4.2, 7.6);
  scene.add(chandelierGroup);
  [1.15, 0.78].forEach((r, idx) => {
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(r, 0.028, 12, 48)), mats.bronze);
    ring.rotation.x = Math.PI / 2 + (idx === 0 ? 0.12 : -0.15);
    ring.position.y = idx * -0.32;
    chandelierGroup.add(ring);

    const glowRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(r - 0.02, 0.014, 8, 48)), mats.champagneGlow);
    glowRing.rotation.copy(ring.rotation);
    glowRing.position.y = ring.position.y - 0.01;
    chandelierGroup.add(glowRing);
  });

  addBox(0.95, 0.38, 0.95, mats.boucle, -4.8, 0.24, 9.2);
  addBox(0.95, 0.46, 0.2, mats.walnut, -4.8, 0.56, 9.6);

  buildWallWithOpening({
    z: 1.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 5.2,
    thickness: 0.28,
    openMin: -1.65,
    openMax: 1.65,
    openHeight: 3.45,
    mat: mats.plaster,
  });

  const makeGlassDoorPanel = (w, h, zPos, xPos, matGlass = mats.clearGlass) => {
    const g = new THREE.Group();
    g.position.set(xPos, 0, zPos);
    const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, 0.04)), matGlass);
    pane.position.y = h / 2;
    g.add(pane);
    const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.08, 0.08)), mats.darkBronze);
    topBar.position.y = h - 0.04;
    g.add(topBar);
    const sideL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, h, 0.08)), mats.darkBronze);
    sideL.position.set(-w / 2 + 0.03, h / 2, 0);
    g.add(sideL);
    const sideR = sideL.clone();
    sideR.position.x = w / 2 - 0.03;
    g.add(sideR);
    scene.add(g);
    return g;
  };
  const kitchenSlideL = makeGlassDoorPanel(1.66, 3.44, 1.0, -0.83);
  const kitchenSlideR = makeGlassDoorPanel(1.66, 3.44, 1.0, 0.83);

  // ==================== ZONE 3: DESIGNER KITCHEN & DINING (z: +1 to -11) ====================
  addBox(1.35, 0.94, 4.8, mats.marble, 2.6, 0.47, -5.0);
  addBox(1.22, 0.08, 4.65, mats.darkBronze, 2.6, 0.04, -5.0);
  addBox(0.05, 0.36, 0.05, mats.bronze, 2.9, 1.12, -4.4);
  addBox(0.18, 0.04, 0.05, mats.bronze, 2.82, 1.29, -4.4);

  [-6.5, -5.5, -4.5, -3.5].forEach((sz) => {
    addBox(0.42, 0.08, 0.42, mats.walnut, 1.55, 0.66, sz);
    addBox(0.08, 0.24, 0.42, mats.boucle, 1.38, 0.82, sz);
    addBox(0.06, 0.62, 0.06, mats.darkBronze, 1.4, 0.31, sz - 0.14);
    addBox(0.06, 0.62, 0.06, mats.darkBronze, 1.7, 0.31, sz + 0.14);
  });

  [-6.4, -5.0, -3.6].forEach((pz) => {
    addBox(0.015, 1.3, 0.015, mats.darkBronze, 2.6, 3.15, pz, false, false);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 20, 16)), mats.champagneGlow);
    orb.position.set(2.6, 2.46, pz);
    scene.add(orb);
  });

  addBox(0.85, 3.6, 8.6, mats.walnut, 6.95, 1.8, -5.0);
  addBox(0.1, 2.3, 2.2, mats.champagneGlow, 6.54, 1.75, -2.5, false, false);
  for (let wy = 1.0; wy <= 2.4; wy += 0.35) {
    addBox(0.5, 0.03, 2.1, mats.darkBronze, 6.65, wy, -2.5);
  }

  addBox(1.3, 0.08, 3.2, mats.walnut, -4.2, 0.76, -5.2);
  addBox(0.45, 0.72, 0.45, mats.travertine, -4.2, 0.36, -4.2);
  addBox(0.45, 0.72, 0.45, mats.travertine, -4.2, 0.36, -6.2);
  [-6.1, -5.2, -4.3].forEach((cz) => {
    addBox(0.48, 0.45, 0.46, mats.boucle, -3.25, 0.24, cz);
    addBox(0.48, 0.45, 0.46, mats.boucle, -5.15, 0.24, cz);
  });

  buildWallWithOpening({
    z: -11.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 3.8,
    thickness: 0.28,
    openMin: -1.2,
    openMax: 0.4,
    openHeight: 3.25,
    mat: mats.walnut,
  });

  const bedroomDoorPivot = new THREE.Group();
  bedroomDoorPivot.position.set(-1.19, 0, -11.0);
  scene.add(bedroomDoorPivot);
  const bedDoorLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 3.22, 0.09)), mats.walnut);
  bedDoorLeaf.position.set(0.79, 1.61, 0);
  bedDoorLeaf.castShadow = true;
  bedroomDoorPivot.add(bedDoorLeaf);
  const bedHandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 10)), mats.bronze);
  bedHandle.position.set(1.42, 1.32, 0.07);
  bedroomDoorPivot.add(bedHandle);

  // ==================== ZONE 4: MASTER BEDROOM SUITE (z: -11 to -23) ====================
  addBox(10.5, 0.02, 9.5, mats.oak, 1.6, 0.01, -17.0, false, true);
  addBox(5.2, 0.025, 5.2, mats.boucle, 3.4, 0.02, -17.0, false, true);

  addBox(0.24, 3.7, 7.6, mats.walnut, 7.25, 1.85, -17.0);

  addBox(2.6, 0.32, 2.35, mats.boucle, 5.2, 0.18, -17.0);
  addBox(2.35, 0.24, 2.15, mats.linen, 5.15, 0.44, -17.0);
  addBox(0.22, 1.15, 3.6, mats.boucle, 6.75, 0.65, -17.0);
  [-0.55, 0.55].forEach((pz) => {
    addBox(0.45, 0.2, 0.85, mats.linen, 6.25, 0.64, -17.0 + pz);
  });

  [-18.65, -15.35].forEach((nz) => {
    addBox(0.55, 0.22, 0.65, mats.walnut, 6.4, 0.38, nz);
    addBox(0.012, 1.8, 0.012, mats.darkBronze, 6.4, 2.8, nz, false, false);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 14)), mats.champagneGlow);
    orb.position.set(6.4, 1.85, nz);
    scene.add(orb);
  });

  [-13.0, -21.0].forEach((cz) => {
    addBox(0.18, 3.65, 1.4, mats.linen, -7.25, 1.82, cz);
  });

  addBox(0.9, 0.36, 0.9, mats.boucle, -4.5, 0.22, -18.8);
  const sideTbl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.46, 20)), mats.travertine);
  sideTbl.position.set(-4.5, 0.23, -17.4);
  scene.add(sideTbl);

  buildWallWithOpening({
    z: -23.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 3.8,
    thickness: 0.28,
    openMin: -1.5,
    openMax: 0.1,
    openHeight: 3.15,
    mat: mats.plaster,
  });

  const spaDoorPivot = new THREE.Group();
  spaDoorPivot.position.set(-1.49, 0, -23.0);
  scene.add(spaDoorPivot);
  const spaLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 3.12, 0.06)), mats.frostedGlass);
  spaLeaf.position.set(0.79, 1.56, 0);
  spaDoorPivot.add(spaLeaf);
  const spaFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 0.08, 0.08)), mats.bronze);
  spaFrame.position.set(0.79, 3.08, 0);
  spaDoorPivot.add(spaFrame);
  const spaHandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 10)), mats.bronze);
  spaHandle.position.set(1.42, 1.32, 0.06);
  spaDoorPivot.add(spaHandle);

  // ==================== ZONE 5: THERMAL SPA BATHROOM (z: -23 to -33) ====================
  addBox(2.4, 0.12, 1.4, mats.travertine, 2.4, 0.06, -28.0);
  addBox(2.15, 0.04, 1.2, mats.champagneGlow, 2.4, 0.03, -28.0, false, false);
  const tubOuter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.56, 0.62, 32)), mats.basalt);
  tubOuter.scale.set(1.65, 1, 0.92);
  tubOuter.position.set(2.4, 0.42, -28.0);
  tubOuter.castShadow = true;
  scene.add(tubOuter);
  const tubWater = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 28)), mats.water);
  tubWater.scale.set(1.6, 1, 0.86);
  tubWater.position.set(2.4, 0.64, -28.0);
  scene.add(tubWater);
  addBox(0.05, 0.92, 0.05, mats.bronze, 3.62, 0.46, -28.0);
  addBox(0.24, 0.04, 0.05, mats.bronze, 3.52, 0.91, -28.0);

  addBox(0.85, 0.28, 4.4, mats.marble, 6.85, 0.82, -28.0);
  [-29.0, -27.0].forEach((vz) => {
    const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.22, 0.15, 24)), mats.travertine);
    basin.position.set(6.75, 1.03, vz);
    scene.add(basin);
    addBox(0.04, 1.55, 0.95, mats.champagneGlow, 7.29, 2.0, vz, false, false);
    addBox(0.04, 1.45, 0.85, mats.clearGlass, 7.24, 2.0, vz);
  });

  const showerGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 2.9, 2.8)), mats.clearGlass);
  showerGlass.position.set(-4.1, 1.45, -28.2);
  scene.add(showerGlass);
  addBox(0.55, 0.04, 0.55, mats.bronze, -5.6, 2.85, -28.2);

  buildWallWithOpening({
    z: -33.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 3.8,
    thickness: 0.26,
    openMin: -2.2,
    openMax: 2.2,
    openHeight: 3.45,
    mat: mats.plaster,
  });
  const courtyardSlideL = makeGlassDoorPanel(2.22, 3.44, -33.0, -1.11);
  const courtyardSlideR = makeGlassDoorPanel(2.22, 3.44, -33.0, 1.11);

  // ==================== ZONE 6: BOTANICAL COURTYARD (z: -33 to -44) ====================
  addBox(0.32, 3.8, 11.2, mats.plaster, -7.5, 1.9, -38.5);
  addBox(0.32, 3.8, 11.2, mats.plaster, 7.5, 1.9, -38.5);
  addBox(15.2, 0.18, 0.24, mats.darkBronze, 0, 3.85, -33.2);
  addBox(15.2, 0.18, 0.24, mats.darkBronze, 0, 3.85, -43.8);
  for (let pz = -33.8; pz >= -43.4; pz -= 0.72) {
    addBox(14.8, 0.16, 0.12, mats.oak, 0, 3.86, pz, true, false);
  }

  addBox(14.6, 0.18, 11.0, mats.basalt, 0, -0.14, -38.5, false, true);
  const courtyardPond = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(13.6, 9.6)), mats.water);
  courtyardPond.rotation.x = -Math.PI / 2;
  courtyardPond.position.set(0, -0.02, -38.5);
  scene.add(courtyardPond);

  [-34.6, -36.5, -38.5, -40.5, -42.5].forEach((sz) => {
    addBox(2.3, 0.14, 1.25, mats.travertine, -0.25, 0.02, sz, true, true);
  });

  const buildOliveTree = (tx, tz) => {
    addBox(1.8, 0.55, 1.8, mats.travertine, tx, 0.25, tz);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 2.1, 10)), mats.bark);
    trunk.position.set(tx, 1.35, tz);
    trunk.rotation.z = tx < 0 ? -0.12 : 0.12;
    trunk.castShadow = true;
    scene.add(trunk);

    [
      [0.0, 2.65, 0.0, 0.85],
      [0.55, 2.35, 0.35, 0.65],
      [-0.5, 2.45, -0.35, 0.68],
      [0.2, 2.95, -0.25, 0.55],
    ].forEach(([ox, oy, oz, r]) => {
      const canopy = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), mats.foliage);
      canopy.position.set(tx + ox, oy, tz + oz);
      canopy.scale.set(1.25, 0.72, 1.15);
      canopy.castShadow = true;
      scene.add(canopy);
    });
  };
  buildOliveTree(-4.8, -38.5);
  buildOliveTree(4.8, -37.2);

  buildWallWithOpening({
    z: -44.0,
    xMin: -7.5,
    xMax: 7.5,
    height: 3.8,
    thickness: 0.32,
    openMin: -3.2,
    openMax: 3.2,
    openHeight: 3.45,
    mat: mats.plaster,
  });

  // ==================== ZONE 7: INFINITY POOL & HORIZON DECK (z: -44 to -60) ====================
  addBox(19.0, 0.25, 4.4, mats.travertine, 0, -0.12, -46.2, false, true);
  addBox(5.2, 0.25, 11.4, mats.travertine, 6.9, -0.12, -53.8, false, true);
  addBox(2.0, 0.25, 11.4, mats.travertine, -8.5, -0.12, -53.8, false, true);

  addBox(11.8, 0.14, 10.6, mats.poolTile, -1.6, -0.78, -53.7, false, true);
  addBox(11.8, 0.78, 0.18, mats.basalt, -1.6, -0.39, -58.95);
  const poolWater = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.6, 10.4, 24, 24)), mats.water);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(-1.6, -0.06, -53.7);
  scene.add(poolWater);

  addBox(3.4, 0.35, 3.8, mats.travertine, 6.5, 0.15, -52.5);
  addBox(0.95, 0.42, 1.85, mats.basalt, 6.5, 0.32, -52.5);
  const fireStrip = addBox(0.24, 0.14, 1.25, mats.champagneGlow, 6.5, 0.55, -52.5, false, false);

  [5.4, 7.2].forEach((lx) => {
    addBox(0.85, 0.18, 2.05, mats.oak, lx, 0.14, -46.8);
    addBox(0.78, 0.1, 1.95, mats.linen, lx, 0.28, -46.8);
  });

  // ==================== CONTINUOUS CAMERA SPLINE & SIGHTLINES ====================
  const camCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 1.68, 22.8),
      new THREE.Vector3(0.0, 1.66, 17.5),
      new THREE.Vector3(0.0, 1.65, 13.8),
      new THREE.Vector3(-0.6, 1.66, 7.8),
      new THREE.Vector3(-0.15, 1.65, 1.2),
      new THREE.Vector3(-0.85, 1.65, -4.8),
      new THREE.Vector3(-0.4, 1.64, -10.8),
      new THREE.Vector3(-1.05, 1.64, -17.0),
      new THREE.Vector3(-0.65, 1.64, -22.8),
      new THREE.Vector3(-0.45, 1.64, -28.0),
      new THREE.Vector3(-0.15, 1.64, -32.8),
      new THREE.Vector3(-0.25, 1.66, -38.8),
      new THREE.Vector3(-0.45, 1.68, -44.6),
      new THREE.Vector3(-0.85, 1.72, -47.6),
    ],
    false,
    'catmullrom',
    0.45
  );

  const lookCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 1.66, 14.0),
      new THREE.Vector3(0.0, 1.65, 11.0),
      new THREE.Vector3(0.4, 1.68, 6.5),
      new THREE.Vector3(0.7, 1.55, 2.0),
      new THREE.Vector3(0.4, 1.55, -3.0),
      new THREE.Vector3(0.9, 1.42, -8.0),
      new THREE.Vector3(-0.2, 1.55, -14.0),
      new THREE.Vector3(1.1, 1.38, -19.5),
      new THREE.Vector3(-0.3, 1.5, -26.0),
      new THREE.Vector3(1.2, 1.35, -30.5),
      new THREE.Vector3(0.0, 1.55, -37.0),
      new THREE.Vector3(-0.2, 1.5, -43.5),
      new THREE.Vector3(-0.4, 1.45, -53.0),
      new THREE.Vector3(-0.6, 1.25, -66.0),
    ],
    false,
    'catmullrom',
    0.45
  );

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 450);
  const camPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const poolBaseY = poolWater.geometry.attributes.position.array.slice();

  const update = (progress, elapsed, mouseX = 0, mouseY = 0, speed = 0) => {
    const t = Math.min(1, Math.max(0, progress));

    camCurve.getPointAt(t, camPos);
    lookCurve.getPointAt(t, lookTarget);

    const strideBob = Math.sin(t * Math.PI * 64) * 0.016 * Math.min(1, speed * 24 + 0.12);
    camPos.y += strideBob;

    const distToTarget = camPos.distanceTo(lookTarget);
    const rightVec = new THREE.Vector3().subVectors(lookTarget, camPos).cross(new THREE.Vector3(0, 1, 0)).normalize();
    lookTarget.addScaledVector(rightVec, mouseX * distToTarget * 0.14);
    lookTarget.y += -mouseY * distToTarget * 0.09;

    camera.position.copy(camPos);
    camera.lookAt(lookTarget);

    const frontOpen = smoothstep(0.03, 0.12, t);
    frontLeftPivot.rotation.y = frontOpen * 1.52;
    frontRightPivot.rotation.y = -frontOpen * 1.52;

    const kitchenOpen = smoothstep(0.23, 0.305, t);
    kitchenSlideL.position.x = -0.83 - kitchenOpen * 1.62;
    kitchenSlideR.position.x = 0.83 + kitchenOpen * 1.62;

    const bedroomOpen = smoothstep(0.41, 0.485, t);
    bedroomDoorPivot.rotation.y = bedroomOpen * 1.52;

    const spaOpen = smoothstep(0.57, 0.64, t);
    spaDoorPivot.rotation.y = spaOpen * 1.52;

    const courtyardOpen = smoothstep(0.72, 0.785, t);
    courtyardSlideL.position.x = -1.11 - courtyardOpen * 2.15;
    courtyardSlideR.position.x = 1.11 + courtyardOpen * 2.15;

    const posAttr = poolWater.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = poolBaseY[i * 3];
      const y = poolBaseY[i * 3 + 1];
      posAttr.array[i * 3 + 2] = Math.sin(x * 0.9 + elapsed * 1.6) * 0.015 + Math.cos(y * 1.1 - elapsed * 1.3) * 0.015;
    }
    posAttr.needsUpdate = true;

    dynamicLights.forEach((d) => {
      d.light.intensity = d.base + Math.sin(elapsed * 7.5 + d.phase) * 0.85 + Math.cos(elapsed * 12.1) * 0.45;
    });
    fireStrip.scale.y = 0.9 + Math.sin(elapsed * 9.0) * 0.16;

    renderer.render(scene, camera);
  };

  const resize = (w, h) => {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    textures.dispose();
    envTarget.dispose();
  };

  return { update, resize, dispose };
}
