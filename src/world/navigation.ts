import { ZONES } from '../content/zones';
import type { Reality, Zone, ZoneId } from '../content/types';

export const CAMPUS_RADIUS = 44;
export const MONUMENT_COLLIDER = { x: 0, z: 0, r: 4.5 } as const;

export interface BoxCollider {
  id: ZoneId;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
}

export function visibleZonesForReality(reality: Reality): Zone[] {
  return ZONES.filter((z) => reality === 'horizon' || z.reality !== 'horizon');
}

export function getZoneColliders(reality: Reality): BoxCollider[] {
  return visibleZonesForReality(reality).map((z) => ({
    id: z.id,
    x: z.position[0],
    z: z.position[1],
    halfW: 7.0,
    halfD: 6.0,
  }));
}

export function isBlockedPoint(x: number, z: number, reality: Reality, pad = 0.65): boolean {
  if (Math.hypot(x, z) > CAMPUS_RADIUS - pad) return true;
  if (Math.hypot(x - MONUMENT_COLLIDER.x, z - MONUMENT_COLLIDER.z) < MONUMENT_COLLIDER.r + pad) return true;

  for (const box of getZoneColliders(reality)) {
    if (Math.abs(x - box.x) < box.halfW + pad && Math.abs(z - box.z) < box.halfD + pad) {
      return true;
    }
  }
  return false;
}

export function zoneArrivalPoint(zone: Zone, reality: Reality = 'horizon'): [number, number] {
  const [zx, zz] = zone.position;
  const dist = Math.hypot(zx, zz) || 1;
  const ux = -zx / dist;
  const uz = -zz / dist;
  for (let offset = 9.2; offset <= dist - 5.2; offset += 0.6) {
    const px = zx + ux * offset;
    const pz = zz + uz * offset;
    if (!isBlockedPoint(px, pz, reality, 0.7)) {
      return [Number(px.toFixed(2)), Number(pz.toFixed(2))];
    }
  }
  return [Number((zx + ux * 9.5).toFixed(2)), Number((zz + uz * 9.5).toFixed(2))];
}

export function stepAvatar(
  pos: [number, number],
  dx: number,
  dz: number,
  reality: Reality,
): [number, number] {
  let [x, z] = pos;
  if (!isBlockedPoint(x + dx, z, reality)) x += dx;
  if (!isBlockedPoint(x, z + dz, reality)) z += dz;
  return [x, z];
}

export function hasLineOfSight(
  a: [number, number],
  b: [number, number],
  reality: Reality,
  pad = 0.65,
): boolean {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(1, Math.ceil(dist / 0.45));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = a[0] + (b[0] - a[0]) * t;
    const pz = a[1] + (b[1] - a[1]) * t;
    if (isBlockedPoint(px, pz, reality, pad)) return false;
  }
  return true;
}

function snapToWalkable(point: [number, number], reality: Reality): [number, number] {
  const rx = Math.max(-CAMPUS_RADIUS + 1, Math.min(CAMPUS_RADIUS - 1, Math.round(point[0])));
  const rz = Math.max(-CAMPUS_RADIUS + 1, Math.min(CAMPUS_RADIUS - 1, Math.round(point[1])));
  if (!isBlockedPoint(rx, rz, reality)) return [rx, rz];

  for (let r = 1; r <= 12; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = rx + dx;
        const nz = rz + dz;
        if (!isBlockedPoint(nx, nz, reality)) return [nx, nz];
      }
    }
  }
  return [0, -8];
}

/**
 * Deterministic 8-way octile A* pathfinder on a 1m campus grid with line-of-sight smoothing.
 */
export function findCampusPath(
  start: [number, number],
  goal: [number, number],
  reality: Reality,
): [number, number][] {
  const safeGoal = isBlockedPoint(goal[0], goal[1], reality)
    ? snapToWalkable(goal, reality)
    : goal;

  if (hasLineOfSight(start, safeGoal, reality)) {
    return [safeGoal];
  }

  const sNode = snapToWalkable(start, reality);
  const gNode = snapToWalkable(safeGoal, reality);
  const key = (x: number, z: number) => `${x},${z}`;
  const octile = (ax: number, az: number, bx: number, bz: number) => {
    const dx = Math.abs(ax - bx);
    const dz = Math.abs(az - bz);
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  };

  const open: { x: number; z: number; g: number; f: number }[] = [
    { x: sNode[0], z: sNode[1], g: 0, f: octile(sNode[0], sNode[1], gNode[0], gNode[1]) },
  ];
  const gScore = new Map<string, number>([[key(sNode[0], sNode[1]), 0]]);
  const parent = new Map<string, [number, number] | null>([[key(sNode[0], sNode[1]), null]]);
  const closed = new Set<string>();

  const dirs: [number, number, number][] = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
  ];

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    const cKey = key(cur.x, cur.z);
    if (closed.has(cKey)) continue;
    closed.add(cKey);

    if (cur.x === gNode[0] && cur.z === gNode[1]) {
      const raw: [number, number][] = [];
      let p: [number, number] | null = [cur.x, cur.z];
      while (p) {
        raw.push(p);
        p = parent.get(key(p[0], p[1])) ?? null;
      }
      raw.reverse();
      if (raw.length > 0) raw[raw.length - 1] = safeGoal;

      // String-pull waypoints via line-of-sight
      const smoothed: [number, number][] = [];
      let anchor: [number, number] = start;
      let i = 0;
      while (i < raw.length) {
        let furthest = i;
        for (let j = raw.length - 1; j > i; j--) {
          if (hasLineOfSight(anchor, raw[j], reality)) {
            furthest = j;
            break;
          }
        }
        smoothed.push(raw[furthest]);
        anchor = raw[furthest];
        i = furthest + 1;
      }
      return smoothed;
    }

    for (const [dx, dz, cost] of dirs) {
      const nx = cur.x + dx;
      const nz = cur.z + dz;
      const nKey = key(nx, nz);
      if (closed.has(nKey)) continue;
      if (isBlockedPoint(nx, nz, reality)) continue;
      if (dx !== 0 && dz !== 0) {
        if (isBlockedPoint(cur.x + dx, cur.z, reality) || isBlockedPoint(cur.x, cur.z + dz, reality)) continue;
      }
      const tentativeG = cur.g + cost;
      const prevG = gScore.get(nKey);
      if (prevG === undefined || tentativeG < prevG) {
        gScore.set(nKey, tentativeG);
        parent.set(nKey, [cur.x, cur.z]);
        open.push({
          x: nx,
          z: nz,
          g: tentativeG,
          f: tentativeG + octile(nx, nz, gNode[0], gNode[1]),
        });
      }
    }
  }

  return [safeGoal];
}

export function nearestZoneInReach(
  pos: [number, number],
  reality: Reality,
  reach = 5.5,
): ZoneId | null {
  let bestId: ZoneId | null = null;
  let bestDist = reach;
  for (const zone of visibleZonesForReality(reality)) {
    const pad = zoneArrivalPoint(zone, reality);
    const d = Math.hypot(pos[0] - pad[0], pos[1] - pad[1]);
    if (d <= bestDist) {
      bestDist = d;
      bestId = zone.id;
    }
  }
  return bestId;
}
