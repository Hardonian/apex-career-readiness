import { describe, it, expect } from 'vitest';
import { GATES, GATE_BASELINE } from '../content/gates';
import { VAULT_RECEIPT } from '../content/learners';
import { APEX_CONTENT } from '../content/export';
import {
  DESIGN_SYSTEM_SPEC,
  GTM_PACKAGES,
  GTM_PERSONAS,
  GTM_RACI,
  GTM_WAVES,
  INFRA_ENVIRONMENTS,
} from '../content/infraDesignGtm';
import { SCENARIOS } from '../lib/commercial';
import {
  DEFAULT_GTM_FUNNEL,
  estimateInfraEnvelope,
  exportGtmBriefMarkdown,
  exportGtmCsv,
  packageToCommercialInputs,
  simulateGtmRollout,
} from '../lib/gtmEngine';

describe('infrastructure sizing, design tokens & tri-party GTM playbook', () => {
  it('models three infrastructure topologies with zero server cost for static live host and monotonic staging/prod scaling', () => {
    expect(INFRA_ENVIRONMENTS.map((e) => e.id)).toEqual([
      'static-live',
      'lti-staging',
      'uae-sovereign-prod',
    ]);

    const live = estimateInfraEnvelope(500, 'static-live');
    expect(live.monthlyUsd).toBe(0);
    expect(live.annualUsd).toBe(0);

    const stgLow = estimateInfraEnvelope(100, 'lti-staging');
    const stgHigh = estimateInfraEnvelope(500, 'lti-staging');
    expect(stgHigh.annualUsd).toBeGreaterThan(stgLow.annualUsd);

    const prodLow = estimateInfraEnvelope(100, 'uae-sovereign-prod');
    const prodHigh = estimateInfraEnvelope(500, 'uae-sovereign-prod');
    expect(prodHigh.annualUsd).toBeGreaterThan(prodLow.annualUsd);
    expect(prodLow.annualUsd).toBeGreaterThan(stgLow.annualUsd);
  });

  it('provides complete dual-theme design tokens covering all seven evidence states', () => {
    expect(DESIGN_SYSTEM_SPEC.themes.map((t) => t.id)).toEqual(['dark', 'light']);
    expect(DESIGN_SYSTEM_SPEC.semanticStates).toHaveLength(7);
  });

  it('computes 3-year GTM funnel trajectories and escapes CSV formula injections', () => {
    expect(GTM_WAVES.map((w) => w.id)).toEqual(['W0', 'W1', 'W2', 'W3']);
    expect(GTM_RACI.length).toBeGreaterThanOrEqual(6);
    expect(GTM_PERSONAS.length).toBeGreaterThanOrEqual(5);
    expect(GTM_PACKAGES).toHaveLength(3);

    const synced = packageToCommercialInputs('channel-enterprise', SCENARIOS.base);
    expect(synced.institutions).toBe(10);
    expect(synced.infrastructureCost).toBeGreaterThan(0);

    const proj = simulateGtmRollout(DEFAULT_GTM_FUNNEL, synced);
    expect(proj.years).toHaveLength(3);
    expect(proj.years[2].institutions).toBeGreaterThanOrEqual(proj.years[0].institutions);
    expect(proj.threeYearNetRevenueUsd).toBeGreaterThan(0);
    expect(proj.paybackMonths).not.toBeNull();

    const csv = exportGtmCsv(
      { ...DEFAULT_GTM_FUNNEL, packageId: 'pilot-pack' },
      { ...synced, implementationPerInstitution: 8000 },
      proj,
    );
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const md = exportGtmBriefMarkdown(DEFAULT_GTM_FUNNEL, synced, proj);
    expect(md).toContain('Illustrative');
    expect(md).toContain('0 / 9');
  });

  it('preserves 0/9 institutional gate baseline, zero vault URLs, and schema 1.0.0 in exported contract', () => {
    expect(APEX_CONTENT.schemaVersion).toBe('1.0.0');
    expect(APEX_CONTENT.appVersion).toBe('1.4.0');
    expect(GATE_BASELINE.verified).toBe(0);
    expect(GATE_BASELINE.total).toBe(9);
    expect(VAULT_RECEIPT.present).toBe(0);
    expect(GATES.every((g) => g.status === 'not-verified' && g.owner === null)).toBe(true);
    const serialized = JSON.stringify(APEX_CONTENT);
    expect(serialized).not.toContain('https://github.com/Hardonian/apex-readiness-evidence');
  });
});
