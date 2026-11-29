import { describe, it, expect } from 'vitest';
import {
  FRAMEWORKS, NACE_COMPETENCIES, VALUE_RUBRICS, VALUE_COUNT_NOTE, CROSSWALK,
  UNMAPPED_NACE, LEVEL_NOTE, FRAMEWORK_GUARD, FRAMEWORK_EVIDENCE_IDS,
} from '../content/frameworks';
import { evidenceById } from '../content/evidence';
import { GATE_BASELINE, gateCounts, GATES } from '../content/gates';

describe('recognised competency frameworks', () => {
  it('records three primary-sourced frameworks with access dates and licences', () => {
    expect(FRAMEWORKS).toHaveLength(3);
    FRAMEWORKS.forEach((f) => {
      expect(f.state).toBe('verified');
      expect(f.sourceUrl).toMatch(/^https:\/\//);
      expect(f.accessedOn).toBe('2026-11-29');
      expect(f.licence.length).toBeGreaterThan(20);
      expect(f.adoption.length).toBeGreaterThan(20);
    });
  });

  it('keeps the eight NACE competencies with the under-review flag on equity and inclusion', () => {
    expect(NACE_COMPETENCIES).toHaveLength(8);
    expect(NACE_COMPETENCIES.find((c) => c.name === 'Equity + Inclusion')?.underReview).toBe(true);
    expect(NACE_COMPETENCIES.every((c) => c.summary.length > 20)).toBe(true);
  });

  it('records the published VALUE rubric names and the count discrepancy', () => {
    expect(VALUE_RUBRICS).toHaveLength(17);
    expect(VALUE_RUBRICS).toContain('Quantitative Literacy 2.0');
    expect(VALUE_COUNT_NOTE).toMatch(/16/);
    expect(VALUE_COUNT_NOTE).toMatch(/17/);
  });

  it('crosswalks all seven illustrative domains without inventing a score conversion', () => {
    expect(CROSSWALK).toHaveLength(7);
    CROSSWALK.forEach((c) => {
      expect(c.nace.length).toBeGreaterThan(0);
      expect(c.value.length).toBeGreaterThan(0);
      expect(c.note.length).toBeGreaterThan(10);
    });
    expect(UNMAPPED_NACE.competency).toBe('N4 Equity + Inclusion');
    expect(LEVEL_NOTE.guard).toMatch(/No score conversion/);
  });

  it('states that framework alignment does not close the calibration gate', () => {
    expect(FRAMEWORK_GUARD).toMatch(/G-05/);
    expect(GATE_BASELINE.verified).toBe(0);
    expect(gateCounts(GATES).verified).toBe(0);
    GATES.forEach((g) => expect(g.owner).toBeNull());
  });

  it('binds the framework facts to verified evidence with official source domains', () => {
    expect(FRAMEWORK_EVIDENCE_IDS).toHaveLength(3);
    const ev = FRAMEWORK_EVIDENCE_IDS.map((id) => evidenceById(id));
    ev.forEach((e) => {
      expect(e?.state, e?.id).toBe('verified');
      expect(e?.source).toMatch(/^https:\/\//);
    });
    expect(ev[0]?.source).toContain('naceweb.org');
    expect(ev[1]?.source).toContain('aacu.org');
    expect(ev[2]?.source).toContain('uaelegislation.gov.ae');
  });
});
