import { describe, it, expect } from 'vitest';
import contract from '../../public/apex-content.json';

const payload = contract as unknown as Record<string, any>;

describe('public content contract', () => {
  it('exports a versioned single source of truth', () => {
    expect(payload.schemaVersion).toBe('1.0.0');
    expect(payload.sourceRepository).toBe('Hardonian/apex-career-readiness');
    expect(payload.rule).toMatch(/single source of truth/i);
  });

  it('keeps the gate baseline and evidence register intact', () => {
    expect(payload.gateBaseline.verified).toBe(0);
    expect(payload.gateBaseline.total).toBe(9);
    expect(payload.gates).toHaveLength(9);
    expect(payload.gates.every((g: { owner: string | null }) => g.owner === null)).toBe(true);
    expect(payload.evidence.length).toBeGreaterThanOrEqual(22);
  });

  it('exports recognised frameworks without a score conversion', () => {
    expect(payload.frameworks.list).toHaveLength(3);
    expect(payload.frameworks.naceCompetencies).toHaveLength(8);
    expect(payload.frameworks.crosswalk).toHaveLength(7);
    expect(payload.frameworks.levelNote.guard).toMatch(/No score conversion/);
  });

  it('never exposes the private vault URL or credentials', () => {
    const text = JSON.stringify(payload);
    expect(text).not.toContain('https://github.com/Hardonian/apex-readiness-evidence');
    expect(payload.repositories.linked.find((r: { id: string }) => r.id === 'vault')?.url).toBeNull();
    expect(text).not.toMatch(/ghp_|sk-[A-Za-z0-9]{20,}/);
  });
});
