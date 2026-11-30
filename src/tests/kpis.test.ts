import { describe, it, expect } from 'vitest';
import { GATES, GATE_BASELINE } from '../content/gates';
import {
  KPI_TARGETS,
  DEV_MILESTONES,
  evaluateTelemetryKpis,
  type EngineTelemetry,
} from '../lib/kpis';

const BASE_TELEMETRY: EngineTelemetry = {
  fps: 60,
  frameTimeMs: 8.0,
  p99FrameMs: 11.2,
  drawCalls: 40,
  triangles: 10000,
  pixelRatio: 2,
  cameraMode: 'orbit',
  lighting: 'night',
  activeInput: 'pointer',
  avatarPos: [0, 8],
  avatarHeading: 0,
  nearZone: null,
};

describe('engine KPIs and engineering development milestones', () => {
  it('grades optimal telemetry within AAAA budgets', () => {
    const rows = evaluateTelemetryKpis(BASE_TELEMETRY);
    expect(rows).toHaveLength(4);
    expect(rows.map((r) => r.id)).toEqual(['fps', 'frame-time', 'draw-calls', 'triangles']);
    for (const row of rows) {
      expect(row.grade).toBe('optimal');
    }
    expect(KPI_TARGETS.targetFps).toBe(60);
    expect(KPI_TARGETS.frameBudgetMs).toBe(16.7);
  });

  it('flags warn grades when telemetry breaches engine budgets', () => {
    const degraded: EngineTelemetry = {
      ...BASE_TELEMETRY,
      fps: 20,
      frameTimeMs: 28.0,
      p99FrameMs: 36.4,
      drawCalls: 80,
      triangles: 30000,
    };
    const rows = evaluateTelemetryKpis(degraded);
    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(row.grade).toBe('warn');
    }
  });

  it('tracks engineering milestones M1-M13 without promoting HCT institutional pilot gates', () => {
    expect(DEV_MILESTONES.map((m) => m.id)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12', 'M13']);
    for (const milestone of DEV_MILESTONES) {
      expect(milestone.status).toBe('complete');
      expect(milestone.verification.length).toBeGreaterThan(0);
    }

    // Institutional baseline must stay unverified and unassigned
    expect(GATE_BASELINE.verified).toBe(0);
    expect(GATE_BASELINE.total).toBe(9);
    expect(GATE_BASELINE.recordsVerified).toBe(0);
    expect(GATE_BASELINE.recordsTotal).toBe(21);
    expect(GATES.filter((g) => g.status === 'verified')).toHaveLength(0);
    for (const gate of GATES) {
      expect(gate.owner).toBeNull();
    }
  });
});
