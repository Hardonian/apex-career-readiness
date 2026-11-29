import { describe, it, expect } from 'vitest';
import { GATES, GATE_BASELINE } from '../content/gates';
import {
  blockingDependencies,
  downstreamTransitive,
  exportReadinessMarkdown,
  hasCycle,
  isActionableNow,
} from '../lib/gates';

describe('pilot gate DAG analysis', () => {
  it('forms an acyclic dependency graph', () => {
    expect(hasCycle(GATES)).toBe(false);
  });

  it('identifies G-02 as the sole immediately actionable gate at baseline', () => {
    const actionable = GATES.filter((g) => isActionableNow(GATES, g));
    expect(actionable.map((g) => g.id)).toEqual(['G-02']);
  });

  it('shows G-02 transitively gates all eight remaining gates', () => {
    const unlocks = downstreamTransitive(GATES, 'G-02');
    expect(unlocks).toHaveLength(8);
    expect(unlocks).toEqual(['G-01', 'G-03', 'G-04', 'G-05', 'G-06', 'G-07', 'G-08', 'G-09']);
  });

  it('reports direct unverified prerequisites for blocked gates', () => {
    const g09 = GATES.find((g) => g.id === 'G-09')!;
    expect(blockingDependencies(GATES, g09)).toEqual(['G-01', 'G-02']);
  });

  it('renders a readiness brief preserving 0/9 verified and unassigned owners', () => {
    const md = exportReadinessMarkdown(GATES, GATE_BASELINE);
    expect(md).toContain('Verified pilot gates: 0 / 9');
    expect(md).toContain('Verified evidence records: 0 / 21');
    expect(md).toContain('Owner: Not assigned');
    expect(md).toContain('**G-02: Named delivery owners and decision rights accepted**');
  });
});
