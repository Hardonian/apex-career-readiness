import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ZONES } from '../content/zones';
import type { Reality, ZoneId } from '../content/types';
import type {
  AvatarPersona,
  CameraMode,
  EngineTelemetry,
  InputSource,
  LightingPreset,
} from '../lib/kpis';
import {
  CAMPUS_RADIUS,
  findCampusPath,
  isBlockedPoint,
  nearestZoneInReach,
  stepAvatar,
  zoneArrivalPoint,
} from './navigation';

export type Quality = 'high' | 'low';

export interface WorldOptions {
  onSelect: (id: ZoneId) => void;
  onArriveZone?: (id: ZoneId) => void;
  onInteractZone?: (id: ZoneId) => void;
  onStepSound?: () => void;
  onTelemetry?: (t: EngineTelemetry) => void;
  reducedMotion: boolean;
  quality: Quality;
  reality: Reality;
  activeZone: ZoneId;
  cameraMode: CameraMode;
  lighting: LightingPreset;
  avatar: AvatarPersona;
}

export interface WorldHandle {
  setActiveZone: (id: ZoneId, focus?: boolean) => void;
  setReality: (reality: Reality) => void;
  setReducedMotion: (value: boolean) => void;
  setQuality: (quality: Quality) => void;
  setCameraMode: (mode: CameraMode) => void;
  setLighting: (lighting: LightingPreset) => void;
  setAvatarPersona: (avatar: AvatarPersona) => void;
  setAvatarAppearance: (avatar: AvatarPersona, moodHex?: string, coatHex?: string) => void;
  walkToZone: (id: ZoneId) => void;
  resetView: () => void;
  dispose: () => void;
}

type ZoneObject = {
  id: ZoneId;
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
  ring?: THREE.Mesh;
  path?: THREE.Mesh;
  strip?: THREE.Mesh;
  stripMat?: THREE.MeshStandardMaterial;
  light: THREE.PointLight;
  marker: HTMLButtonElement;
  core?: THREE.Object3D;
};

const COLORS = {
  ground: '#191d22',
  plaza: '#20262d',
  path: '#2b323a',
  structure: '#4a545e',
  structureDark: '#353d46',
};

const LIGHTING_CONFIGS: Record<
  LightingPreset,
  { fog: string; hemiSky: string; hemiGround: string; hemiInt: number; sunColor: string; sunInt: number; sunPos: [number, number, number]; fillColor: string; fillInt: number; exposure: number }
> = {
  night: {
    fog: '#0B0E12',
    hemiSky: '#a9c0d2',
    hemiGround: '#22201c',
    hemiInt: 1.15,
    sunColor: '#fff0d6',
    sunInt: 2.3,
    sunPos: [-32, 52, 24],
    fillColor: '#7fa6cc',
    fillInt: 0.8,
    exposure: 1.35,
  },
  dusk: {
    fog: '#181421',
    hemiSky: '#f2b885',
    hemiGround: '#261e2e',
    hemiInt: 1.35,
    sunColor: '#ffae6d',
    sunInt: 2.65,
    sunPos: [-48, 22, 32],
    fillColor: '#7994c7',
    fillInt: 0.95,
    exposure: 1.42,
  },
  day: {
    fog: '#192938',
    hemiSky: '#e4f2fb',
    hemiGround: '#3d464a',
    hemiInt: 1.55,
    sunColor: '#fff9ec',
    sunInt: 2.95,
    sunPos: [-24, 64, 28],
    fillColor: '#a2c6e8',
    fillInt: 1.05,
    exposure: 1.48,
  },
};

function buildSkyTexture(preset: LightingPreset): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (preset === 'night') {
    grad.addColorStop(0.0, '#050811');
    grad.addColorStop(0.45, '#0c1626');
    grad.addColorStop(0.78, '#162536');
    grad.addColorStop(1.0, '#0b1018');
  } else if (preset === 'dusk') {
    grad.addColorStop(0.0, '#141329');
    grad.addColorStop(0.42, '#3b2544');
    grad.addColorStop(0.74, '#9b4f4e');
    grad.addColorStop(0.92, '#e3945d');
    grad.addColorStop(1.0, '#1a1524');
  } else {
    grad.addColorStop(0.0, '#1e4a7a');
    grad.addColorStop(0.45, '#4b86b8');
    grad.addColorStop(0.78, '#9dc9e3');
    grad.addColorStop(0.95, '#d9e9f2');
    grad.addColorStop(1.0, '#2a3d4d');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  if (preset === 'night' || preset === 'dusk') {
    const count = preset === 'night' ? 160 : 55;
    for (let i = 0; i < count; i++) {
      const sx = (i * 197 + 43) % 512;
      const sy = (i * 113 + 19) % 270;
      const r = (i % 5 === 0) ? 1.5 : 0.9;
      const a = preset === 'night' ? 0.35 + (i % 6) * 0.1 : 0.22 + (i % 4) * 0.08;
      ctx.fillStyle = `rgba(235, 244, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function facadeTexture(accent: string): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 256;
  const eCtx = emCanvas.getContext('2d')!;

  cCtx.fillStyle = '#3f4954';
  cCtx.fillRect(0, 0, 256, 256);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 256, 256);

  // Architectural cladding panels
  cCtx.strokeStyle = 'rgba(20, 26, 32, 0.55)';
  cCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 64) {
    cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(256, y); cCtx.stroke();
  }
  for (let x = 0; x < 256; x += 64) {
    cCtx.beginPath(); cCtx.moveTo(x, 0); cCtx.lineTo(x, 256); cCtx.stroke();
  }

  // Lit architectural windows
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = col * 64 + 12;
      const wy = row * 64 + 16;
      const lit = ((row * 7 + col * 13) % 5) !== 0;
      const warm = ((row + col) % 2) === 0;
      cCtx.fillStyle = lit ? (warm ? '#d6c198' : '#8dbbd1') : '#1c242c';
      cCtx.fillRect(wx, wy, 40, 30);
      cCtx.strokeStyle = '#232b34';
      cCtx.lineWidth = 2;
      cCtx.strokeRect(wx, wy, 40, 30);

      if (lit) {
        eCtx.fillStyle = warm ? '#c7a46c' : '#5e9bb5';
        eCtx.fillRect(wx + 2, wy + 2, 36, 26);
      }
    }
  }

  // Subtle accent trim stripe at floor level
  cCtx.fillStyle = accent;
  cCtx.fillRect(0, 248, 256, 8);
  eCtx.fillStyle = accent;
  eCtx.fillRect(0, 250, 256, 4);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;

  return { map, emissiveMap };
}

function concreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 149) % 512;
    const v = 20 + ((i * 37) % 18);
    ctx.fillStyle = `rgba(${v},${v + 3},${v + 6},0.35)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.strokeStyle = 'rgba(120,130,140,0.08)';
  ctx.lineWidth = 1;
  for (let p = 0; p <= 512; p += 64) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function standard(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.12, ...opts });
}

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function batchZoneGroup(
  group: THREE.Group,
  dynamicCore: THREE.Object3D | undefined,
  shadowMats: Set<THREE.Material>,
): void {
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const toRemove: THREE.Mesh[] = [];
  for (const child of [...group.children]) {
    if (child === dynamicCore || !(child instanceof THREE.Mesh)) continue;
    const mat = Array.isArray(child.material) ? child.material[0] : child.material;
    if (!mat) continue;
    child.updateMatrix();
    const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    geo.applyMatrix4(child.matrix);
    const list = buckets.get(mat) ?? [];
    list.push(geo);
    buckets.set(mat, list);
    toRemove.push(child);
  }
  for (const mesh of toRemove) {
    mesh.geometry.dispose();
    group.remove(mesh);
  }
  buckets.forEach((geos, mat) => {
    if (geos.length === 1) {
      const mesh = new THREE.Mesh(geos[0], mat);
      mesh.castShadow = shadowMats.has(mat);
      mesh.receiveShadow = true;
      group.add(mesh);
      return;
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = shadowMats.has(mat);
    mesh.receiveShadow = true;
    group.add(mesh);
  });
}

function colorizeGeo(raw: THREE.BufferGeometry, hex: string, matrix: THREE.Matrix4): THREE.BufferGeometry {
  const geo = raw.index ? raw.toNonIndexed() : raw.clone();
  if (raw.index) raw.dispose();
  geo.applyMatrix4(matrix);
  const count = geo.getAttribute('position').count;
  const col = new THREE.Color(hex);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function buildZone(zoneIndex: number, accent: string): {
  group: THREE.Group; materials: THREE.MeshStandardMaterial[]; textures: THREE.Texture[]; core?: THREE.Object3D;
} {
  const group = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];
  const facade = facadeTexture(accent);
  const textures: THREE.Texture[] = [facade.map, facade.emissiveMap];
  const shell = standard('#9aa6b2', {
    map: facade.map,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: facade.emissiveMap,
    emissiveIntensity: 0.24,
    roughness: 0.62,
    metalness: 0.18,
  });
  const dark = standard(COLORS.structureDark, { roughness: 0.72, metalness: 0.22 });
  const glow = standard(accent, { emissive: new THREE.Color(accent), emissiveIntensity: 0.42, roughness: 0.35, metalness: 0.38 });
  const glass = standard('#7ca4b8', { transparent: true, opacity: 0.34, roughness: 0.1, metalness: 0.72, envMapIntensity: 1.5, side: THREE.DoubleSide });
  materials.push(shell, dark, glow, glass);

  let core: THREE.Object3D | undefined;

  switch (zoneIndex) {
    case 1: {
      group.add(box(11, 1, 7, dark, 0, 0.5, 0));
      group.add(box(10, 3, 5, shell, 0, 2.5, 0));
      const canopy = box(12, 0.4, 6.5, glow, 0, 4.3, 0);
      canopy.rotation.z = -0.05;
      group.add(canopy);
      for (const x of [-4.5, 0, 4.5]) group.add(box(0.5, 4, 0.5, dark, x, 2, 3.2));
      group.add(box(0.9, 9, 0.9, glow, 0, 8.6, -2.2));
      break;
    }
    case 2: {
      group.add(box(12, 0.8, 9, dark, 0, 0.4, 0));
      group.add(box(4.5, 5, 7, shell, -3.6, 3, 0));
      group.add(box(4.5, 4, 7, shell, 3.6, 2.5, 0));
      group.add(box(3, 2.4, 3, glass, 0, 2.2, 0));
      for (let i = 0; i < 3; i++) group.add(box(3.2, 0.18, 1.4, glow, -3.6, 2 + i * 1.4, 3.6));
      group.add(box(0.6, 6, 0.6, glow, 5.6, 3, -3.4));
      break;
    }
    case 3: {
      group.add(box(12, 0.8, 10, dark, 0, 0.4, 0));
      const hall = box(9, 5.5, 7, glass, 0, 3.2, 0);
      group.add(hall);
      for (const x of [-4.5, 4.5]) for (const z of [-3.5, 3.5]) group.add(box(0.35, 5.6, 0.35, glow, x, 3.2, z));
      core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), glow);
      core.position.set(0, 3.4, 0);
      group.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.08, 8, 64), glow);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 3.4;
      group.add(ring);
      break;
    }
    case 4: {
      group.add(box(13, 0.7, 9, dark, 0, 0.35, 0));
      const heights = [3, 5, 4, 6.5];
      const xs = [-4.5, -1.5, 1.5, 4.5];
      heights.forEach((h, i) => {
        group.add(box(2.4, h, 5.5, i % 2 ? shell : dark, xs[i], h / 2 + 0.7, 0));
        group.add(box(2.0, 0.16, 0.5, glow, xs[i], h + 0.8, 2.6));
      });
      break;
    }
    case 5: {
      group.add(box(11, 0.9, 11, dark, 0, 0.45, 0));
      for (let i = 0; i < 6; i++) group.add(box(7.2, 0.55, 7.2, i % 2 ? shell : dark, 0, 1.1 + i * 1.7, 0));
      group.add(box(8.2, 0.35, 8.2, glow, 0, 11.6, 0));
      group.add(box(0.5, 3, 0.5, glow, 0, 13.2, 0));
      group.add(box(3.2, 1.6, 0.3, glass, 0, 2.2, 5.6));
      break;
    }
    default: {
      group.add(box(12, 0.5, 12, dark, 0, 0.25, 0));
      const frame = standard(accent, { emissive: new THREE.Color(accent), emissiveIntensity: 0.55, roughness: 0.35 });
      materials.push(frame);
      for (const x of [-4, 0, 4]) for (const z of [-4, 0, 4]) {
        group.add(box(0.22, 6, 0.22, frame, x, 3, z));
      }
      for (let y = 1.5; y <= 6; y += 1.5) {
        group.add(box(8.2, 0.16, 0.16, frame, 0, y, -4));
        group.add(box(8.2, 0.16, 0.16, frame, 0, y, 4));
        group.add(box(0.16, 0.16, 8.2, frame, -4, y, 0));
        group.add(box(0.16, 0.16, 8.2, frame, 4, y, 0));
      }
      core = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), frame);
      core.position.y = 3.4;
      group.add(core);
    }
  }

  batchZoneGroup(group, core, new Set([shell]));
  return { group, materials, textures, core };
}

function buildAvatar(persona: AvatarPersona) {
  const root = new THREE.Group();
  const coatHex = persona === 'omar' ? '#E0A458' : '#a897c8';
  const coatMat = standard(coatHex, { emissive: new THREE.Color(coatHex), emissiveIntensity: 0.16, roughness: 0.45, metalness: 0.15 });
  const skinMat = standard('#c99774', { roughness: 0.68 });
  const pantsMat = standard('#242e38', { roughness: 0.82 });
  const hairMat = standard('#232730', { roughness: 0.8 });
  const trimMat = standard('#f2ede2', { roughness: 0.55 });

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.9, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.9, 10), pantsMat);
  leftLegMesh.position.y = -0.45;
  leftLeg.add(leftLegMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.9, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.9, 10), pantsMat);
  rightLegMesh.position.y = -0.45;
  rightLeg.add(rightLegMesh);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 1.02, 12), coatMat);
  torso.position.set(0, 1.4, 0);
  torso.scale.set(1.12, 1, 0.72);
  torso.castShadow = true;

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 18), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.9, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), skinMat);
  head.position.set(0, 2.22, 0);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
  hair.position.set(0, 2.25, -0.02);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 1.82, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.8, 10), coatMat);
  leftArmMesh.position.y = -0.36;
  leftArm.add(leftArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.48, 1.82, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.8, 10), coatMat);
  rightArmMesh.position.y = -0.36;
  rightArm.add(rightArmMesh);

  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.88, 36),
    standard(coatHex, { emissive: new THREE.Color(coatHex), emissiveIntensity: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = 0.08;

  const plumbobMat = standard('#E0A458', {
    emissive: new THREE.Color('#E0A458'),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.35,
    flatShading: true,
  });
  const plumbob = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), plumbobMat);
  plumbob.position.set(0, 3.12, 0);
  plumbob.scale.set(0.82, 1.4, 0.82);

  root.add(leftLeg, rightLeg, torso, collar, head, hair, leftArm, rightArm, beacon, plumbob);
  return {
    root,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    plumbob,
    plumbobMat,
    coatMat,
    beaconMat: beacon.material as THREE.MeshStandardMaterial,
  };
}

export function createWorld(container: HTMLElement, options: WorldOptions): WorldHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  let qualityMode: Quality = options.quality;
  let currentDprCap = qualityMode === 'high' ? 2 : 1;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = qualityMode === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'world-canvas';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2('#0B0E12', 0.0052);
  scene.fog = fog;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envCache = new Map<LightingPreset, { sky: THREE.CanvasTexture; env: THREE.WebGLRenderTarget }>();
  const skyMat = new THREE.MeshBasicMaterial({ map: null, side: THREE.BackSide, fog: false, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 20), skyMat);
  scene.add(skyDome);
  const envScene = new THREE.Scene();
  const envMat = new THREE.MeshBasicMaterial({ map: null, side: THREE.BackSide });
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), envMat);
  envScene.add(envDome);

  const camera = new THREE.PerspectiveCamera(48, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 500);

  const hemi = new THREE.HemisphereLight('#a9c0d2', '#22201c', 1.15);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight('#93a7b8', 0.32));
  const sun = new THREE.DirectionalLight('#fff0d6', 2.3);
  sun.castShadow = qualityMode === 'high';
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  sun.shadow.camera.far = 160;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#7fa6cc', 0.8);
  fill.position.set(40, 22, -30);
  scene.add(fill);

  // Circular campus island & waterfront harbor ring
  const groundMat = new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.94, metalness: 0.03 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(CAMPUS_RADIUS + 0.8, 72), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const hardscapeGeos: THREE.BufferGeometry[] = [];
  const rotFlat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);

  hardscapeGeos.push(
    colorizeGeo(
      new THREE.RingGeometry(CAMPUS_RADIUS + 0.7, CAMPUS_RADIUS + 1.4, 72),
      '#3b4652',
      new THREE.Matrix4().makeTranslation(0, 0.01, 0).multiply(rotFlat),
    ),
  );

  const waterMat = standard('#102631', { roughness: 0.22, metalness: 0.68 });
  const water = new THREE.Mesh(new THREE.RingGeometry(CAMPUS_RADIUS + 1.3, 140, 72), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.14;
  water.receiveShadow = true;
  scene.add(water);

  hardscapeGeos.push(
    colorizeGeo(
      new THREE.CircleGeometry(26, 72),
      COLORS.plaza,
      new THREE.Matrix4().makeTranslation(0, 0.02, 0).multiply(rotFlat),
    ),
    colorizeGeo(
      new THREE.RingGeometry(4.0, 4.55, 64),
      '#3b4550',
      new THREE.Matrix4().makeTranslation(0, 0.04, 0).multiply(rotFlat),
    ),
  );

  const pathMat = standard(COLORS.path, { roughness: 0.85 });
  const poolWaterMat = standard('#143545', { roughness: 0.08, metalness: 0.82, envMapIntensity: 1.5 });
  const poolWater = new THREE.Mesh(new THREE.CircleGeometry(4.0, 64), poolWaterMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.y = 0.035;
  scene.add(poolWater);

  const staticAccentGeos: THREE.BufferGeometry[] = [
    colorizeGeo(
      new THREE.RingGeometry(3.4, 3.85, 64),
      '#E0A458',
      new THREE.Matrix4().makeTranslation(0, 0.05, 0).multiply(rotFlat),
    ),
  ];

  const monumentMat = standard('#E0A458', { emissive: new THREE.Color('#E0A458'), emissiveIntensity: 0.75, roughness: 0.35, metalness: 0.4 });
  const pillarGeo = new THREE.CylinderGeometry(0.35, 0.9, 11, 6);
  const pillarNonIdx = pillarGeo.toNonIndexed();
  pillarGeo.dispose();
  pillarNonIdx.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 5.5, 0));
  const crownGeo = new THREE.TorusGeometry(2.2, 0.07, 8, 64);
  const crownNonIdx = crownGeo.toNonIndexed();
  crownGeo.dispose();
  crownNonIdx.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 11, 0).multiply(rotFlat));
  const mergedMonument = mergeGeometries([pillarNonIdx, crownNonIdx], false);
  pillarNonIdx.dispose();
  crownNonIdx.dispose();
  if (mergedMonument) {
    const monumentMesh = new THREE.Mesh(mergedMonument, monumentMat);
    monumentMesh.castShadow = true;
    scene.add(monumentMesh);
  }

  // Instanced pathway bollards with glowing caps + 2-tier courtyard trees
  const bollardPositions: [number, number][] = [];
  ZONES.forEach((zone) => {
    if (zone.reality === 'horizon') return;
    const [zx, zz] = zone.position;
    const angle = Math.atan2(zz, zx);
    const nx = -Math.sin(angle) * 1.65;
    const nz = Math.cos(angle) * 1.65;
    for (const r of [6.5, 11.2]) {
      const cx = Math.cos(angle) * r;
      const cz = Math.sin(angle) * r;
      bollardPositions.push([cx + nx, cz + nz], [cx - nx, cz - nz]);
    }
  });
  const bollardInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.17, 0.82, 8),
    standard('#3c4652', { roughness: 0.55, metalness: 0.35 }),
    bollardPositions.length,
  );
  const bollardCapInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.14, 8),
    standard('#ffd89a', { emissive: new THREE.Color('#E0A458'), emissiveIntensity: 1.25 }),
    bollardPositions.length,
  );
  const dummy = new THREE.Object3D();
  bollardPositions.forEach(([bx, bz], i) => {
    dummy.position.set(bx, 0.41, bz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bollardInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bx, 0.88, bz);
    dummy.updateMatrix();
    bollardCapInst.setMatrixAt(i, dummy.matrix);
  });
  bollardCapInst.updateMatrixWorld();
  scene.add(bollardInst, bollardCapInst);

  const treeCoords: [number, number, number][] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.19;
    const r = 26.5 + (i % 3) * 4.8;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    if (!isBlockedPoint(tx, tz, 'horizon', 2.2)) {
      treeCoords.push([tx, tz, 0.85 + (i % 3) * 0.22]);
    }
  }
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.9, 6),
    standard('#5c4a38', { roughness: 0.9 }),
    treeCoords.length,
  );
  const canopyLowerInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.5, 2.6, 8),
    standard('#2d5a4b', { roughness: 0.82 }),
    treeCoords.length,
  );
  const canopyUpperInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.05, 2.1, 8),
    standard('#3f7864', { roughness: 0.78 }),
    treeCoords.length,
  );
  treeCoords.forEach(([tx, tz, sc], i) => {
    dummy.position.set(tx, 0.95 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 2.55 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    canopyLowerInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.85 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    canopyUpperInst.setMatrixAt(i, dummy.matrix);
  });
  canopyLowerInst.castShadow = true;
  canopyLowerInst.receiveShadow = true;
  scene.add(trunkInst, canopyLowerInst, canopyUpperInst);

  // Floating ambient light motes
  const moteCount = 160;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 4 + ((i * 19) % 38);
    motePositions[i * 3] = Math.cos(a) * r;
    motePositions[i * 3 + 1] = 1.2 + ((i * 7) % 10);
    motePositions[i * 3 + 2] = Math.sin(a) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({ color: '#e6c896', size: 0.22, transparent: true, opacity: 0.52, depthWrite: false });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.visible = !options.reducedMotion && qualityMode === 'high';
  scene.add(motes);

  const zoneTextures: THREE.Texture[] = [];
  const activeRingMat = standard('#E0A458', {
    emissive: new THREE.Color('#E0A458'),
    emissiveIntensity: 1.25,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });
  const activeRingMesh = new THREE.Mesh(new THREE.RingGeometry(8.05, 8.55, 64), activeRingMat);
  activeRingMesh.rotation.x = -Math.PI / 2;
  activeRingMesh.position.y = 0.068;
  scene.add(activeRingMesh);

  const objects = new Map<ZoneId, ZoneObject>();

  ZONES.forEach((zone) => {
    const [x, z] = zone.position;
    const built = buildZone(zone.index, zone.accent);
    zoneTextures.push(...built.textures);
    built.group.position.set(x, 0, z);
    built.group.userData.zoneId = zone.id;
    built.group.traverse((child) => { child.userData.zoneId = zone.id; });
    scene.add(built.group);

    const dist = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    let path: THREE.Mesh | undefined;
    let ring: THREE.Mesh | undefined;
    let strip: THREE.Mesh | undefined;
    let stripMat: THREE.MeshStandardMaterial | undefined;

    const pathGeo = new THREE.BoxGeometry(dist - 5, 0.08, 2.6);
    const stripGeo = new THREE.BoxGeometry(dist - 6, 0.03, 0.14);
    const ringGeo = new THREE.RingGeometry(8.2, 8.5, 64);

    if (zone.reality === 'horizon') {
      path = new THREE.Mesh(pathGeo, pathMat);
      path.position.set(Math.cos(angle) * (dist / 2 + 1), 0.04, Math.sin(angle) * (dist / 2 + 1));
      path.rotation.y = -angle;
      path.receiveShadow = true;
      scene.add(path);

      stripMat = standard(zone.accent, { emissive: new THREE.Color(zone.accent), emissiveIntensity: 1.1, roughness: 0.3 });
      strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(Math.cos(angle) * (dist / 2 + 1), 0.1, Math.sin(angle) * (dist / 2 + 1));
      strip.rotation.y = -angle;
      scene.add(strip);

      ring = new THREE.Mesh(ringGeo, standard(zone.accent, { emissive: new THREE.Color(zone.accent), emissiveIntensity: 0.25, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.06, z);
      scene.add(ring);
    } else {
      hardscapeGeos.push(
        colorizeGeo(
          pathGeo,
          COLORS.path,
          new THREE.Matrix4()
            .makeTranslation(Math.cos(angle) * (dist / 2 + 1), 0.04, Math.sin(angle) * (dist / 2 + 1))
            .multiply(new THREE.Matrix4().makeRotationY(-angle)),
        ),
      );
      staticAccentGeos.push(
        colorizeGeo(
          stripGeo,
          zone.accent,
          new THREE.Matrix4()
            .makeTranslation(Math.cos(angle) * (dist / 2 + 1), 0.1, Math.sin(angle) * (dist / 2 + 1))
            .multiply(new THREE.Matrix4().makeRotationY(-angle)),
        ),
        colorizeGeo(
          ringGeo,
          zone.accent,
          new THREE.Matrix4().makeTranslation(x, 0.06, z).multiply(rotFlat),
        ),
      );
    }

    const light = new THREE.PointLight(zone.accent, 12, 24, 2);
    light.position.set(x, 7, z);
    scene.add(light);

    const marker = document.createElement('button');
    marker.className = `world-marker${zone.reality === 'horizon' ? ' world-marker--horizon' : ''}`;
    marker.type = 'button';
    marker.setAttribute('aria-label', `Open zone ${zone.index}: ${zone.title}`);
    marker.innerHTML = `<span class="world-marker__code">${zone.code}</span><span class="world-marker__name">${zone.shortTitle}</span>`;
    marker.addEventListener('click', () => { options.onSelect(zone.id); });
    container.appendChild(marker);

    objects.set(zone.id, {
      id: zone.id,
      group: built.group,
      materials: built.materials,
      ring,
      path,
      strip,
      stripMat,
      light,
      marker,
      core: built.core,
    });
  });

  if (hardscapeGeos.length) {
    const mergedHard = mergeGeometries(hardscapeGeos, false);
    hardscapeGeos.forEach((g) => g.dispose());
    if (mergedHard) {
      const hardMesh = new THREE.Mesh(
        mergedHard,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.08 }),
      );
      hardMesh.receiveShadow = true;
      scene.add(hardMesh);
    }
  }

  if (staticAccentGeos.length) {
    const mergedAccents = mergeGeometries(staticAccentGeos, false);
    staticAccentGeos.forEach((g) => g.dispose());
    if (mergedAccents) {
      const accentMesh = new THREE.Mesh(
        mergedAccents,
        new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      );
      scene.add(accentMesh);
    }
  }

  // Articulated walkable avatar & ground click-to-walk waypoint ring
  const avatar = buildAvatar(options.avatar);
  const startZone = ZONES.find((z) => z.id === options.activeZone) ?? ZONES[0];
  let avatarPos: [number, number] = zoneArrivalPoint(startZone, options.reality);
  let avatarHeading = 0;
  let avatarWalkCycle = 0;
  let avatarPath: [number, number][] = [];
  avatar.root.position.set(avatarPos[0], 0, avatarPos[1]);
  scene.add(avatar.root);

  const waypointMat = standard('#4fb8b0', { emissive: new THREE.Color('#4fb8b0'), emissiveIntensity: 1.2, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const waypointRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.9, 32), waypointMat);
  waypointRing.rotation.x = -Math.PI / 2;
  waypointRing.position.y = 0.08;
  waypointRing.visible = false;
  scene.add(waypointRing);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-10, -10);
  let hovered: ZoneId | null = null;
  let active: ZoneId = options.activeZone;
  let reduced = options.reducedMotion;
  let reality = options.reality;
  let cameraMode: CameraMode = options.cameraMode;
  let lighting: LightingPreset = options.lighting;
  let activeInput: InputSource = 'pointer';
  let nearZone: ZoneId | null = nearestZoneInReach(avatarPos, reality);
  let prevNearZone: ZoneId | null = nearZone;
  let prevGamepadInteract = false;
  let disposed = false;

  const desired = { target: new THREE.Vector3(0, 0, 0), radius: 62, theta: -0.85, phi: 0.92 };
  const current = { target: new THREE.Vector3(0, 0, 0), radius: 62, theta: -0.85, phi: 0.92 };

  function applyLighting(preset: LightingPreset) {
    lighting = preset;
    const cfg = LIGHTING_CONFIGS[preset];
    fog.color.set(cfg.fog);
    hemi.color.set(cfg.hemiSky);
    hemi.groundColor.set(cfg.hemiGround);
    hemi.intensity = cfg.hemiInt;
    sun.color.set(cfg.sunColor);
    sun.intensity = cfg.sunInt;
    sun.position.set(...cfg.sunPos);
    fill.color.set(cfg.fillColor);
    fill.intensity = cfg.fillInt;
    renderer.toneMappingExposure = cfg.exposure;

    let cached = envCache.get(preset);
    if (!cached) {
      const sky = buildSkyTexture(preset);
      envMat.map = sky;
      envMat.needsUpdate = true;
      const env = pmrem.fromScene(envScene, 0.04);
      cached = { sky, env };
      envCache.set(preset, cached);
    }
    skyMat.map = cached.sky;
    skyMat.needsUpdate = true;
    scene.environment = cached.env.texture;
  }
  applyLighting(options.lighting);

  function applyCamera() {
    if (cameraMode === 'follow') {
      desired.target.set(avatarPos[0], 1.6, avatarPos[1]);
      desired.radius = Math.min(38, Math.max(16, desired.radius));
    } else if (cameraMode === 'cinematic' && !reduced) {
      desired.target.set(0, 1.5, 0);
      desired.radius = 56;
      desired.theta += 0.0025;
      desired.phi = 0.96;
    }

    const lerpFactor = reduced ? 1 : 0.08;
    current.target.lerp(desired.target, lerpFactor);
    current.radius += (desired.radius - current.radius) * lerpFactor;
    current.theta += (desired.theta - current.theta) * lerpFactor;
    current.phi += (desired.phi - current.phi) * lerpFactor;
    const sinPhi = Math.sin(current.phi);
    camera.position.set(
      current.target.x + current.radius * sinPhi * Math.cos(current.theta),
      current.target.y + current.radius * Math.cos(current.phi),
      current.target.z + current.radius * sinPhi * Math.sin(current.theta),
    );
    camera.lookAt(current.target);
  }

  function applyZoneEmphasizing() {
    const activeZoneObj = ZONES.find((z) => z.id === active);
    if (activeZoneObj) {
      activeRingMesh.position.set(activeZoneObj.position[0], 0.068, activeZoneObj.position[1]);
      activeRingMat.color.set(activeZoneObj.accent);
      activeRingMat.emissive.set(activeZoneObj.accent);
    }
    objects.forEach((obj, key) => {
      const isActive = key === active;
      const isHovered = key === hovered;
      obj.marker.classList.toggle('is-active', isActive);
      if (obj.ring) (obj.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = isActive ? 1.15 : 0.25;
      if (obj.stripMat) obj.stripMat.emissiveIntensity = isActive ? 1.6 : isHovered ? 1.2 : 0.35;
      obj.light.intensity = isActive ? 18 : 9;
    });
  }

  function walkToZone(id: ZoneId) {
    const zone = ZONES.find((z) => z.id === id);
    if (!zone) return;
    if (reality === 'current' && zone.reality === 'horizon') return;
    const goal = zoneArrivalPoint(zone, reality);
    avatarPath = findCampusPath(avatarPos, goal, reality);
    waypointRing.position.set(goal[0], 0.08, goal[1]);
    waypointRing.visible = true;
  }

  function setActiveZone(id: ZoneId, focus = true) {
    active = id;
    const zone = ZONES.find((z) => z.id === id);
    if (!zone) return;
    if (focus) {
      if (cameraMode === 'orbit') {
        desired.target.set(zone.position[0], 2, zone.position[1]);
        desired.radius = 33;
      }
      walkToZone(id);
    }
    applyZoneEmphasizing();
  }

  function setReality(next: Reality) {
    reality = next;
    objects.forEach((obj) => {
      const zone = ZONES.find((z) => z.id === obj.id);
      if (!zone) return;
      const hidden = next === 'current' && zone.reality === 'horizon';
      obj.group.visible = !hidden;
      if (obj.ring) obj.ring.visible = !hidden;
      if (obj.path) obj.path.visible = !hidden;
      if (obj.strip) obj.strip.visible = !hidden;
      obj.light.visible = !hidden;
      obj.marker.classList.toggle('is-dimmed', hidden);
      obj.marker.disabled = hidden;
    });
  }

  function setReducedMotion(value: boolean) {
    reduced = value;
    motes.visible = !reduced && qualityMode === 'high';
  }

  function setQuality(q: Quality) {
    qualityMode = q;
    currentDprCap = q === 'high' ? 2 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
    renderer.shadowMap.enabled = q === 'high';
    sun.castShadow = q === 'high';
    motes.visible = !reduced && qualityMode === 'high';
  }

  function setCameraMode(mode: CameraMode) {
    cameraMode = mode;
    if (mode === 'follow') desired.radius = 24;
    else if (mode === 'orbit') {
      desired.target.set(0, 0, 0);
      desired.radius = 58;
    }
  }

  function setAvatarAppearance(persona: AvatarPersona, moodHex?: string, coatHex?: string) {
    const resolvedCoat = coatHex || (persona === 'omar' ? '#E0A458' : '#a897c8');
    avatar.coatMat.color.set(resolvedCoat);
    avatar.coatMat.emissive.set(resolvedCoat);
    avatar.beaconMat.color.set(resolvedCoat);
    avatar.beaconMat.emissive.set(resolvedCoat);
    if (moodHex) {
      avatar.plumbobMat.color.set(moodHex);
      avatar.plumbobMat.emissive.set(moodHex);
    }
  }

  function setAvatarPersona(persona: AvatarPersona) {
    setAvatarAppearance(persona);
  }

  function resetView() {
    desired.target.set(0, 0, 0);
    desired.radius = 62;
    desired.theta = -0.85;
    desired.phi = 0.92;
    active = 'arrival';
    avatarPath = [];
    waypointRing.visible = false;
    avatarPos = zoneArrivalPoint(ZONES[0], reality);
    avatar.root.position.set(avatarPos[0], 0, avatarPos[1]);
    applyZoneEmphasizing();
  }

  function updatePointer(event: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  let dragging = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  const activePointers = new Map<number, { x: number; y: number }>();
  let lastPinchDist = 0;
  const walkKeys = new Set<string>();

  const visibleZoneGroups = () =>
    [...objects.values()].filter((o) => o.group.visible).map((o) => o.group);

  const onPointerDown = (e: PointerEvent) => {
    activeInput = 'pointer';
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragging = false;
      return;
    }
    dragging = true;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    const wasDragging = dragging;
    dragging = false;
    if (!wasDragging || e.target !== renderer.domElement) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(visibleZoneGroups(), true);
      if (hits.length) {
        const hitId = hits[0].object.userData.zoneId as ZoneId | undefined;
        if (hitId) {
          options.onSelect(hitId);
          return;
        }
      }
      // Otherwise check ground click-to-walk via A*
      const groundHits = raycaster.intersectObjects([ground], false);
      if (groundHits.length) {
        const pt = groundHits[0].point;
        if (Math.hypot(pt.x, pt.z) <= CAMPUS_RADIUS) {
          avatarPath = findCampusPath(avatarPos, [pt.x, pt.z], reality);
          const finalPt = avatarPath[avatarPath.length - 1];
          if (finalPt) {
            waypointRing.position.set(finalPt[0], 0.08, finalPt[1]);
            waypointRing.visible = true;
          }
        }
      }
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    updatePointer(e);
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) {
        desired.radius = Math.min(95, Math.max(16, desired.radius - (dist - lastPinchDist) * 0.14));
      }
      lastPinchDist = dist;
      return;
    }
    if (dragging) {
      desired.theta -= (e.clientX - lastX) * 0.005;
      desired.phi = Math.min(1.45, Math.max(0.35, desired.phi - (e.clientY - lastY) * 0.004));
      lastX = e.clientX;
      lastY = e.clientY;
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    activeInput = 'pointer';
    desired.radius = Math.min(95, Math.max(16, desired.radius + e.deltaY * 0.045));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
      activeInput = 'keyboard';
      walkKeys.add(k);
      avatarPath = [];
      waypointRing.visible = false;
      return;
    }
    if ((k === 'e' || (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A')) && nearZone) {
      e.preventDefault();
      options.onInteractZone?.(nearZone);
      return;
    }
    if (e.key === 'ArrowLeft') desired.theta -= 0.12;
    else if (e.key === 'ArrowRight') desired.theta += 0.12;
    else if (e.key === 'ArrowUp') desired.phi = Math.max(0.35, desired.phi - 0.08);
    else if (e.key === 'ArrowDown') desired.phi = Math.min(1.45, desired.phi + 0.08);
    else if (e.key === '+' || e.key === '=') desired.radius = Math.max(16, desired.radius - 4);
    else if (e.key === '-') desired.radius = Math.min(95, desired.radius + 4);
    else return;
    activeInput = 'keyboard';
    e.preventDefault();
  };

  const onKeyUp = (e: KeyboardEvent) => {
    walkKeys.delete(e.key.toLowerCase());
  };

  const onBlur = () => {
    walkKeys.clear();
    dragging = false;
    activePointers.clear();
  };

  const onResize = () => {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  window.addEventListener('resize', onResize);
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(container);

  const projected = new THREE.Vector3();
  const frameSamples: number[] = [];
  let frame = 0;
  let lastTime = performance.now();
  let lastTelemetryAt = 0;

  function animate(now = performance.now()) {
    if (disposed) return;
    frame = requestAnimationFrame(animate);
    if (typeof document !== 'undefined' && document.hidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    const frameMs = now - lastTime;
    lastTime = now;

    if (frameMs > 0 && frameMs < 250) {
      frameSamples.push(frameMs);
      if (frameSamples.length > 60) frameSamples.shift();
    }

    // Read optional Gamepad API sticks
    let gpX = 0;
    let gpZ = 0;
    const pads = typeof navigator !== 'undefined' ? navigator.getGamepads?.() : null;
    const pad = pads?.[0];
    if (pad) {
      const lx = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
      const rx = Math.abs(pad.axes[2] ?? 0) > 0.18 ? pad.axes[2] : 0;
      const ry = Math.abs(pad.axes[3] ?? 0) > 0.18 ? pad.axes[3] : 0;
      if (lx || ly) {
        activeInput = 'gamepad';
        gpX = lx;
        gpZ = ly;
        avatarPath = [];
        waypointRing.visible = false;
      }
      if (rx || ry) {
        activeInput = 'gamepad';
        desired.theta -= rx * 2.2 * dt;
        desired.phi = Math.min(1.45, Math.max(0.35, desired.phi + ry * 1.6 * dt));
      }
      const btnPressed = Boolean(pad.buttons[0]?.pressed);
      if (btnPressed && !prevGamepadInteract && nearZone) {
        options.onInteractZone?.(nearZone);
      }
      prevGamepadInteract = btnPressed;
    }

    // Avatar locomotion (WASD / Gamepad / A* Pathfinding)
    let moveX = 0;
    let moveZ = 0;
    const fwdInput = (walkKeys.has('w') ? 1 : 0) - (walkKeys.has('s') ? 1 : 0) - gpZ;
    const strafeInput = (walkKeys.has('d') ? 1 : 0) - (walkKeys.has('a') ? 1 : 0) + gpX;

    if (Math.abs(fwdInput) > 0.01 || Math.abs(strafeInput) > 0.01) {
      const fx = -Math.cos(current.theta);
      const fz = -Math.sin(current.theta);
      const rx = -fz;
      const rz = fx;
      const vx = fx * fwdInput + rx * strafeInput;
      const vz = fz * fwdInput + rz * strafeInput;
      const len = Math.hypot(vx, vz) || 1;
      const speed = 10.5 * dt;
      moveX = (vx / len) * speed;
      moveZ = (vz / len) * speed;
      avatarPos = stepAvatar(avatarPos, moveX, moveZ, reality);
    } else if (avatarPath.length > 0) {
      const targetPt = avatarPath[0];
      const dx = targetPt[0] - avatarPos[0];
      const dz = targetPt[1] - avatarPos[1];
      const dist = Math.hypot(dx, dz);
      const stepDist = 11.2 * dt;
      if (dist <= stepDist || dist < 0.25) {
        avatarPos = targetPt;
        avatarPath.shift();
        if (avatarPath.length === 0) waypointRing.visible = false;
      } else {
        moveX = (dx / dist) * stepDist;
        moveZ = (dz / dist) * stepDist;
        avatarPos = [avatarPos[0] + moveX, avatarPos[1] + moveZ];
      }
    }

    const moving = Math.hypot(moveX, moveZ) > 0.002;
    avatar.root.position.set(avatarPos[0], 0, avatarPos[1]);
    if (moving) {
      const desiredHeading = Math.atan2(moveX, moveZ);
      avatarHeading = desiredHeading;
      avatar.root.rotation.y = avatarHeading;
      avatarWalkCycle += dt * 11;
      const swing = Math.sin(avatarWalkCycle) * 0.55;
      avatar.leftLeg.rotation.x = swing;
      avatar.rightLeg.rotation.x = -swing;
      avatar.leftArm.rotation.x = -swing * 0.7;
      avatar.rightArm.rotation.x = swing * 0.7;
      options.onStepSound?.();
    } else {
      avatar.leftLeg.rotation.x *= 0.8;
      avatar.rightLeg.rotation.x *= 0.8;
      avatar.leftArm.rotation.x *= 0.8;
      avatar.rightArm.rotation.x *= 0.8;
    }

    // Proximity arrival check
    nearZone = nearestZoneInReach(avatarPos, reality);
    if (nearZone && nearZone !== prevNearZone) {
      options.onArriveZone?.(nearZone);
    }
    prevNearZone = nearZone;

    applyCamera();

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(visibleZoneGroups(), true);
    const nextHover = hits.length ? (hits[0].object.userData.zoneId as ZoneId) : null;
    if (nextHover !== hovered) {
      hovered = nextHover;
      renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
      objects.forEach((obj, key) => {
        obj.materials.forEach((m) => { m.emissiveIntensity = key === hovered ? 0.9 : key === active ? 0.55 : 0.28; });
      });
      applyZoneEmphasizing();
    }

    if (!reduced) {
      const t = now * 0.0004;
      const pulse = 0.22 * Math.sin(now * 0.0028);
      activeRingMat.emissiveIntensity = 1.25 + pulse * 1.6;
      objects.forEach((obj, key) => {
        if (obj.core && obj.core.rotation) { obj.core.rotation.y = t; obj.core.rotation.x = t * 0.4; }
        if (key === active) {
          if (obj.ring) (obj.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.15 + pulse;
          if (obj.stripMat) obj.stripMat.emissiveIntensity = 1.6 + pulse * 1.4;
        }
      });
      if (waypointRing.visible) {
        const s = 1 + 0.16 * Math.sin(now * 0.006);
        waypointRing.scale.set(s, s, 1);
      }
      avatar.plumbob.position.y = 3.12 + 0.08 * Math.sin(now * 0.0035);
      avatar.plumbob.rotation.y = now * 0.0022;
      if (motes.visible) {
        motes.rotation.y = now * 0.00008;
      }
      poolWaterMat.emissiveIntensity = 0.06 + 0.04 * Math.sin(now * 0.002);
    }

    objects.forEach((obj) => {
      const zone = ZONES.find((z) => z.id === obj.id);
      if (!zone) return;
      projected.set(zone.position[0], zone.reality === 'horizon' ? 7.5 : 9.5, zone.position[1]).project(camera);
      const x = (projected.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-projected.y * 0.5 + 0.5) * container.clientHeight;
      const visible = projected.z < 1 && x > -60 && x < container.clientWidth + 60 && y > -40 && y < container.clientHeight + 40;
      obj.marker.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`;
      obj.marker.style.opacity = visible && (reality === 'horizon' || zone.reality !== 'horizon') ? '1' : '0';
      obj.marker.style.pointerEvents = visible && (reality === 'horizon' || zone.reality !== 'horizon') ? 'auto' : 'none';
    });

    renderer.render(scene, camera);

    // Emit telemetry at 2Hz + Adaptive DRS
    if (now - lastTelemetryAt >= 500) {
      lastTelemetryAt = now;
      const avgMs = frameSamples.length ? frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length : 16.7;
      const sorted = [...frameSamples].sort((a, b) => a - b);
      const p99Ms = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))] : avgMs;

      if (qualityMode === 'high') {
        if (avgMs > 24 && currentDprCap > 1.25) {
          currentDprCap = 1.25;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
        } else if (avgMs < 12 && currentDprCap < 2) {
          currentDprCap = 2;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
        }
      }

      options.onTelemetry?.({
        fps: Math.min(120, Math.max(1, Math.round(1000 / avgMs))),
        frameTimeMs: Number(avgMs.toFixed(1)),
        p99FrameMs: Number(p99Ms.toFixed(1)),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        pixelRatio: Number(renderer.getPixelRatio().toFixed(2)),
        cameraMode,
        lighting,
        activeInput,
        avatarPos: [Number(avatarPos[0].toFixed(1)), Number(avatarPos[1].toFixed(1))],
        avatarHeading,
        nearZone,
      });
    }
  }

  setReality(options.reality);
  setActiveZone(options.activeZone, false);
  animate();

  return {
    setActiveZone,
    setReality,
    setReducedMotion,
    setQuality,
    setCameraMode,
    setLighting: applyLighting,
    setAvatarPersona,
    setAvatarAppearance,
    walkToZone,
    resetView,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      objects.forEach((obj) => obj.marker.remove());
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
          child.geometry.dispose();
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => m.dispose());
        }
      });
      zoneTextures.forEach((t) => t.dispose());
      envCache.forEach((entry) => {
        entry.sky.dispose();
        entry.env.dispose();
      });
      envCache.clear();
      envMat.dispose();
      envDome.geometry.dispose();
      pmrem.dispose();
      groundMat.map?.dispose();
      groundMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
