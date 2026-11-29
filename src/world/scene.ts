import * as THREE from 'three';
import { ZONES } from '../content/zones';
import type { Reality, ZoneId } from '../content/types';

export type Quality = 'high' | 'low';

export interface WorldOptions {
  onSelect: (id: ZoneId) => void;
  reducedMotion: boolean;
  quality: Quality;
  reality: Reality;
  activeZone: ZoneId;
}

export interface WorldHandle {
  setActiveZone: (id: ZoneId, focus?: boolean) => void;
  setReality: (reality: Reality) => void;
  setReducedMotion: (value: boolean) => void;
  setQuality: (quality: Quality) => void;
  resetView: () => void;
  dispose: () => void;
}

type ZoneObject = {
  id: ZoneId;
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
  ring: THREE.Mesh;
  path: THREE.Mesh;
  strip: THREE.Mesh;
  stripMat: THREE.MeshStandardMaterial;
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
  highlight: '#ffffff',
};

function concreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, 0, 512, 512);
  // deterministic grain, no randomness dependency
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
  tex.repeat.set(14, 14);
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

function buildZone(zoneIndex: number, accent: string): {
  group: THREE.Group; materials: THREE.MeshStandardMaterial[]; core?: THREE.Object3D;
} {
  const group = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];
  const shell = standard(COLORS.structure);
  const dark = standard(COLORS.structureDark);
  const glow = standard(accent, { emissive: new THREE.Color(accent), emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.35 });
  const glass = standard('#5e7480', { transparent: true, opacity: 0.28, roughness: 0.18, metalness: 0.5, side: THREE.DoubleSide });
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

  return { group, materials, core };
}

export function createWorld(container: HTMLElement, options: WorldOptions): WorldHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.quality === 'high' ? 2 : 1));
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = options.quality === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'world-canvas';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0B0E12', 0.007);

  const camera = new THREE.PerspectiveCamera(48, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 500);

  const hemi = new THREE.HemisphereLight('#a9c0d2', '#22201c', 1.15);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight('#93a7b8', 0.32));
  const sun = new THREE.DirectionalLight('#fff0d6', 2.3);
  sun.position.set(-32, 52, 24);
  sun.castShadow = options.quality === 'high';
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  sun.shadow.camera.far = 160;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#7fa6cc', 0.8);
  fill.position.set(40, 22, -30);
  scene.add(fill);

  const groundMat = new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.95, metalness: 0.02 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const plaza = new THREE.Mesh(new THREE.CircleGeometry(26, 72), standard(COLORS.plaza, { roughness: 0.9 }));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.02;
  plaza.receiveShadow = true;
  scene.add(plaza);

  const pathMat = standard(COLORS.path, { roughness: 0.85 });
  const ringCentral = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.0, 64), standard('#E0A458', { emissive: new THREE.Color('#E0A458'), emissiveIntensity: 0.4 }));
  ringCentral.rotation.x = -Math.PI / 2;
  ringCentral.position.y = 0.05;
  scene.add(ringCentral);
  const monumentMat = standard('#E0A458', { emissive: new THREE.Color('#E0A458'), emissiveIntensity: 0.75, roughness: 0.35, metalness: 0.4 });
  const monument = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.9, 11, 6), monumentMat);
  monument.position.y = 5.5;
  monument.castShadow = true;
  scene.add(monument);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.07, 8, 64), monumentMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 11;
  scene.add(crown);

  const objects = new Map<ZoneId, ZoneObject>();

  ZONES.forEach((zone) => {
    const [x, z] = zone.position;
    const built = buildZone(zone.index, zone.accent);
    built.group.position.set(x, 0, z);
    built.group.userData.zoneId = zone.id;
    built.group.traverse((child) => { child.userData.zoneId = zone.id; });
    scene.add(built.group);

    const dist = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    const path = new THREE.Mesh(new THREE.BoxGeometry(dist - 5, 0.08, 2.6), pathMat);
    path.position.set(Math.cos(angle) * (dist / 2 + 1), 0.04, Math.sin(angle) * (dist / 2 + 1));
    path.rotation.y = -angle;
    path.receiveShadow = true;
    scene.add(path);

    const stripMat = standard(zone.accent, { emissive: new THREE.Color(zone.accent), emissiveIntensity: 1.1, roughness: 0.3 });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(dist - 6, 0.03, 0.14), stripMat);
    strip.position.set(Math.cos(angle) * (dist / 2 + 1), 0.1, Math.sin(angle) * (dist / 2 + 1));
    strip.rotation.y = -angle;
    scene.add(strip);

    const ring = new THREE.Mesh(new THREE.RingGeometry(8.2, 8.5, 64), standard(zone.accent, { emissive: new THREE.Color(zone.accent), emissiveIntensity: 0.25, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.06, z);
    scene.add(ring);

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

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-10, -10);
  let hovered: ZoneId | null = null;
  let active: ZoneId = options.activeZone;
  let reduced = options.reducedMotion;
  let reality = options.reality;
  let disposed = false;

  const desired = { target: new THREE.Vector3(0, 0, 0), radius: 62, theta: -0.85, phi: 0.92 };
  const current = { target: new THREE.Vector3(0, 0, 0), radius: 62, theta: -0.85, phi: 0.92 };

  function applyCamera() {
    current.target.lerp(desired.target, reduced ? 1 : 0.07);
    current.radius += (desired.radius - current.radius) * (reduced ? 1 : 0.07);
    current.theta += (desired.theta - current.theta) * (reduced ? 1 : 0.07);
    current.phi += (desired.phi - current.phi) * (reduced ? 1 : 0.07);
    const sinPhi = Math.sin(current.phi);
    camera.position.set(
      current.target.x + current.radius * sinPhi * Math.cos(current.theta),
      current.target.y + current.radius * Math.cos(current.phi),
      current.target.z + current.radius * sinPhi * Math.sin(current.theta),
    );
    camera.lookAt(current.target);
  }

  function applyZoneEmphasizing() {
    objects.forEach((obj, key) => {
      const isActive = key === active;
      const isHovered = key === hovered;
      obj.marker.classList.toggle('is-active', isActive);
      (obj.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = isActive ? 1.15 : 0.25;
      obj.stripMat.emissiveIntensity = isActive ? 1.6 : isHovered ? 1.2 : 0.35;
      obj.light.intensity = isActive ? 18 : 9;
    });
  }

  function setActiveZone(id: ZoneId, focus = true) {
    active = id;
    const zone = ZONES.find((z) => z.id === id);
    if (!zone) return;
    if (focus) {
      desired.target.set(zone.position[0], 2, zone.position[1]);
      desired.radius = 33;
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
      obj.ring.visible = !hidden;
      obj.path.visible = !hidden;
      obj.strip.visible = !hidden;
      obj.light.visible = !hidden;
      obj.marker.classList.toggle('is-dimmed', hidden);
      obj.marker.disabled = hidden;
    });
  }

  function setReducedMotion(value: boolean) { reduced = value; }

  function setQuality(quality: Quality) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1));
    renderer.shadowMap.enabled = quality === 'high';
    sun.castShadow = quality === 'high';
  }

  function resetView() {
    desired.target.set(0, 0, 0);
    desired.radius = 62;
    desired.theta = -0.85;
    desired.phi = 0.92;
    active = 'arrival';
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

  const visibleZoneGroups = () =>
    [...objects.values()].filter((o) => o.group.visible).map((o) => o.group);

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    const wasDragging = dragging;
    dragging = false;
    if (!wasDragging || e.target !== renderer.domElement) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(visibleZoneGroups(), true);
      if (hits.length) {
        const hitId = hits[0].object.userData.zoneId as ZoneId | undefined;
        if (hitId) options.onSelect(hitId);
      }
    }
  };
  const onPointerMove = (e: PointerEvent) => {
    updatePointer(e);
    if (dragging) {
      desired.theta -= (e.clientX - lastX) * 0.005;
      desired.phi = Math.min(1.45, Math.max(0.35, desired.phi - (e.clientY - lastY) * 0.004));
      lastX = e.clientX; lastY = e.clientY;
    }
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    desired.radius = Math.min(95, Math.max(20, desired.radius + e.deltaY * 0.045));
  };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') desired.theta -= 0.12;
    else if (e.key === 'ArrowRight') desired.theta += 0.12;
    else if (e.key === 'ArrowUp') desired.phi = Math.max(0.35, desired.phi - 0.08);
    else if (e.key === 'ArrowDown') desired.phi = Math.min(1.45, desired.phi + 0.08);
    else if (e.key === '+' || e.key === '=') desired.radius = Math.max(20, desired.radius - 4);
    else if (e.key === '-') desired.radius = Math.min(95, desired.radius + 4);
    else return;
    e.preventDefault();
  };
  const onResize = () => {
    const w = container.clientWidth; const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(container);

  const projected = new THREE.Vector3();
  let frame = 0;

  function animate() {
    if (disposed) return;
    frame = requestAnimationFrame(animate);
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
      const now = performance.now();
      const t = now * 0.0004;
      const pulse = 0.22 * Math.sin(now * 0.0028);
      objects.forEach((obj, key) => {
        if (obj.core && obj.core.rotation) { obj.core.rotation.y = t; obj.core.rotation.x = t * 0.4; }
        if (key === active) {
          (obj.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.15 + pulse;
          obj.stripMat.emissiveIntensity = 1.6 + pulse * 1.4;
        }
      });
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
  }

  setReality(options.reality);
  setActiveZone(options.activeZone, false);
  animate();

  return {
    setActiveZone,
    setReality,
    setReducedMotion: setReducedMotion,
    setQuality,
    resetView,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      objects.forEach((obj) => obj.marker.remove());
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => m.dispose());
        }
      });
      groundMat.map?.dispose();
      groundMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
