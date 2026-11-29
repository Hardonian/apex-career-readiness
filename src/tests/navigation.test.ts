import { describe, it, expect } from 'vitest';
import { ZONES } from '../content/zones';
import {
  CAMPUS_RADIUS,
  MONUMENT_COLLIDER,
  visibleZonesForReality,
  isBlockedPoint,
  zoneArrivalPoint,
  stepAvatar,
  hasLineOfSight,
  findCampusPath,
  nearestZoneInReach,
} from '../world/navigation';

describe('campus spatial navigation & A* pathfinding', () => {
  it('filters visible zones accurately between current and horizon realities', () => {
    const current = visibleZonesForReality('current');
    const horizon = visibleZonesForReality('horizon');
    expect(current).toHaveLength(5);
    expect(current.some((z) => z.id === 'future')).toBe(false);
    expect(horizon).toHaveLength(6);
    expect(horizon.some((z) => z.id === 'future')).toBe(true);
  });

  it('places every zone arrival point on walkable ground outside obstacles', () => {
    for (const zone of ZONES) {
      const arrival = zoneArrivalPoint(zone, 'horizon');
      expect(isBlockedPoint(arrival[0], arrival[1], 'horizon')).toBe(false);
      expect(Math.hypot(arrival[0], arrival[1])).toBeLessThan(CAMPUS_RADIUS);
    }
  });

  it('clamps movement inside the campus perimeter and slides around obstacles', () => {
    let cur: [number, number] = [CAMPUS_RADIUS - 2, 0];
    for (let i = 0; i < 20; i++) {
      cur = stepAvatar(cur, 0.35, 0, 'horizon');
    }
    expect(Math.hypot(cur[0], cur[1])).toBeLessThan(CAMPUS_RADIUS);
    expect(isBlockedPoint(cur[0], cur[1], 'horizon')).toBe(false);

    // Push straight into the central monument along X with a slight Z component -> should slide cleanly
    const start: [number, number] = [MONUMENT_COLLIDER.r + 0.7, 0.3];
    const stepped = stepAvatar(start, -0.8, 0.4, 'horizon');
    expect(isBlockedPoint(stepped[0], stepped[1], 'horizon')).toBe(false);
  });

  it('computes obstacle-free string-pulled A* routes between every visible zone pair well within frame budget', () => {
    const t0 = performance.now();
    const zones = visibleZonesForReality('horizon');

    for (let i = 0; i < zones.length; i++) {
      for (let j = 0; j < zones.length; j++) {
        if (i === j) continue;
        const start = zoneArrivalPoint(zones[i], 'horizon');
        const goal = zoneArrivalPoint(zones[j], 'horizon');
        const path = findCampusPath(start, goal, 'horizon');
        expect(path.length).toBeGreaterThanOrEqual(1);
        const last = path[path.length - 1];
        expect(Math.hypot(last[0] - goal[0], last[1] - goal[1])).toBeLessThan(1.5);

        let prev = start;
        for (const wp of path) {
          expect(isBlockedPoint(wp[0], wp[1], 'horizon')).toBe(false);
          expect(hasLineOfSight(prev, wp, 'horizon')).toBe(true);
          prev = wp;
        }
      }
    }

    const elapsedMs = performance.now() - t0;
    // All 30 zone pairs combined stay well below 150ms (< 5ms avg/path) even on cold JIT runners
    expect(elapsedMs).toBeLessThan(150);
  });

  it('detects the nearest zone within interaction reach and respects reality visibility', () => {
    const futureZone = ZONES.find((z) => z.id === 'future')!;
    const futureArrival = zoneArrivalPoint(futureZone, 'horizon');
    expect(nearestZoneInReach(futureArrival, 'horizon')).toBe('future');
    expect(nearestZoneInReach(futureArrival, 'current')).toBeNull();

    expect(nearestZoneInReach([0, 9.5], 'current')).toBeNull();
  });
});
