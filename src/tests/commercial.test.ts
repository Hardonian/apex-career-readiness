import { describe, it, expect } from 'vitest';
import {
  calculate,
  detectScenario,
  exportCommercialCsv,
  matchesScenario,
  SCENARIOS,
  BASE_INPUTS,
  UNRESOLVED_TERMS,
  FORMULAS,
} from '../lib/commercial';

describe('commercial simulator', () => {
  it('starts from unresolved zero-value terms rather than invented market data', () => {
    const r = calculate(BASE_INPUTS);
    expect(r.grossRevenue).toBe(0);
    expect(r.contributionMargin).toBe(0);
    expect(r.costPerActiveLearner).toBeNull();
    expect(r.breakEvenInstitutions).toBeNull();
    expect(UNRESOLVED_TERMS.length).toBeGreaterThan(0);
  });

  it('computes the funnel and revenue decomposition', () => {
    const r = calculate(SCENARIOS.base);
    expect(r.eligibleLearners).toBeCloseTo(3 * 240);
    expect(r.adoptedLearners).toBeCloseTo(3 * 240 * 0.2);
    expect(r.activeLearners).toBeCloseTo(3 * 240 * 0.2 * 0.65);
    expect(r.learnerRevenue).toBeCloseTo(r.activeLearners * 60);
    expect(r.licenseRevenue).toBeCloseTo(3 * 9000);
    expect(r.grossRevenue).toBeCloseTo(r.learnerRevenue + r.licenseRevenue);
    expect(r.partnerRevenue).toBeCloseTo(r.grossRevenue * 0.25);
    expect(r.netRevenue).toBeCloseTo(r.grossRevenue - r.partnerRevenue);
  });

  it('computes costs, margin and cost per active learner', () => {
    const r = calculate(SCENARIOS.base);
    expect(r.implementationCost).toBeCloseTo(30000);
    expect(r.supportCost).toBeCloseTo(r.activeLearners * 10);
    expect(r.totalCost).toBeCloseTo(30000 + r.supportCost + 6000 + 5000);
    expect(r.contributionMargin).toBeCloseTo(r.netRevenue - r.totalCost);
    expect(r.marginPct).toBeCloseTo(r.contributionMargin / r.grossRevenue);
    expect(r.costPerActiveLearner).toBeCloseTo(r.totalCost / r.activeLearners);
  });

  it('produces a finite break-even institution count when contribution is positive', () => {
    const r = calculate(SCENARIOS.expansion);
    expect(r.breakEvenInstitutions).not.toBeNull();
    expect(r.breakEvenInstitutions!).toBeGreaterThan(0);
    expect(Number.isFinite(r.breakEvenInstitutions!)).toBe(true);
  });

  it('reports an unreachable break-even when costs exceed revenue per institution', () => {
    const r = calculate({ ...SCENARIOS.base, revenuePerActiveLearner: 0, licensePerInstitution: 0 });
    expect(r.breakEvenInstitutions).toBeNull();
  });

  it('clamps rates to the 0-1 interval', () => {
    const r = calculate({ ...SCENARIOS.base, adoptionRate: 3, activeRate: -2, partnerRevenueShare: 9 });
    expect(r.adoptedLearners).toBeCloseTo(r.eligibleLearners);
    expect(r.activeLearners).toBe(0);
    expect(r.partnerRevenue).toBeCloseTo(r.grossRevenue);
  });

  it('keeps scenario sets distinct and ordered by scale', () => {
    const c = calculate(SCENARIOS.conservative);
    const b = calculate(SCENARIOS.base);
    const e = calculate(SCENARIOS.expansion);
    expect(c.grossRevenue).toBeLessThan(b.grossRevenue);
    expect(b.grossRevenue).toBeLessThan(e.grossRevenue);
  });

  it('computes single-institution pilotCost using one institution active learners', () => {
    const r = calculate(SCENARIOS.base);
    const oneInstActive = SCENARIOS.base.eligiblePerInstitution * SCENARIOS.base.adoptionRate * SCENARIOS.base.activeRate;
    const expectedPilot =
      SCENARIOS.base.implementationPerInstitution +
      oneInstActive * SCENARIOS.base.supportPerActiveLearner +
      SCENARIOS.base.localizationCost;
    expect(r.pilotCost).toBeCloseTo(expectedPilot);
    expect(FORMULAS.some((f) => f.label.toLowerCase().includes('pilot cost'))).toBe(true);
  });

  it('clamps negative and non-finite inputs safely to zero', () => {
    const r = calculate({
      ...BASE_INPUTS,
      institutions: -5,
      eligiblePerInstitution: Number.NaN,
      adoptionRate: Number.POSITIVE_INFINITY,
      revenuePerActiveLearner: -100,
      localizationCost: -500,
    });
    expect(r.eligibleLearners).toBe(0);
    expect(r.grossRevenue).toBe(0);
    expect(r.totalCost).toBe(0);
    expect(Number.isNaN(r.contributionMargin)).toBe(false);
  });

  it('detects unresolved, preset, and custom commercial input states', () => {
    expect(matchesScenario(BASE_INPUTS, BASE_INPUTS)).toBe(true);
    expect(detectScenario(BASE_INPUTS)).toBe('unresolved');
    expect(detectScenario(SCENARIOS.base)).toBe('base');
    expect(detectScenario({ ...SCENARIOS.base, institutions: 7 })).toBe('custom');
  });

  it('computes faculty review hours saved and generates formula-safe CSV', () => {
    const r = calculate(SCENARIOS.base);
    expect(r.manualFacultyHours).toBeCloseTo((r.activeLearners * 25) / 60);
    expect(r.assistedFacultyHours).toBeCloseTo((r.activeLearners * 17.5) / 60);
    expect(r.facultyHoursSaved).toBeCloseTo(r.manualFacultyHours - r.assistedFacultyHours);

    const csv = exportCommercialCsv(SCENARIOS.base, r);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Faculty hours saved (hours)');
  });
});
