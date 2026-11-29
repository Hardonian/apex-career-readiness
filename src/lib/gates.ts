import { GATE_BASELINE } from '../content/gates';
import type { Gate } from '../content/types';

/**
 * Return all gate IDs that transitively depend on `gateId`.
 * Uses a visited set so even malformed cyclic inputs terminate safely.
 */
export function downstreamTransitive(gates: Gate[], gateId: string): string[] {
  const reverse = new Map<string, string[]>();
  gates.forEach((g) => {
    g.dependencies.forEach((dep) => {
      const list = reverse.get(dep) ?? [];
      list.push(g.id);
      reverse.set(dep, list);
    });
  });

  const seen = new Set<string>();
  const queue = [...(reverse.get(gateId) ?? [])];
  while (queue.length > 0) {
    const next = queue.shift()!;
    if (next === gateId || seen.has(next)) continue;
    seen.add(next);
    (reverse.get(next) ?? []).forEach((child) => {
      if (!seen.has(child)) queue.push(child);
    });
  }

  return gates.filter((g) => seen.has(g.id)).map((g) => g.id);
}

/**
 * True when a gate is not yet verified and all of its direct dependencies are verified.
 */
export function isActionableNow(gates: Gate[], gate: Gate): boolean {
  if (gate.status === 'verified') return false;
  const byId = new Map(gates.map((g) => [g.id, g]));
  return gate.dependencies.every((depId) => byId.get(depId)?.status === 'verified');
}

/**
 * Return direct dependency IDs that are not yet verified.
 */
export function blockingDependencies(gates: Gate[], gate: Gate): string[] {
  const byId = new Map(gates.map((g) => [g.id, g]));
  return gate.dependencies.filter((depId) => byId.get(depId)?.status !== 'verified');
}

/**
 * Detect whether the gate dependency graph contains any cycle.
 */
export function hasCycle(gates: Gate[]): boolean {
  const byId = new Map(gates.map((g) => [g.id, g]));
  const state = new Map<string, 'visiting' | 'done'>();

  const visit = (id: string): boolean => {
    const current = state.get(id);
    if (current === 'visiting') return true;
    if (current === 'done') return false;
    state.set(id, 'visiting');
    const gate = byId.get(id);
    if (gate) {
      for (const dep of gate.dependencies) {
        if (visit(dep)) return true;
      }
    }
    state.set(id, 'done');
    return false;
  };

  return gates.some((g) => visit(g.id));
}

export function exportReadinessMarkdown(gates: Gate[], baseline = GATE_BASELINE): string {
  const verifiedCount = gates.filter((g) => g.status === 'verified').length;
  const actionable = gates.filter((g) => isActionableNow(gates, g));
  const lines: string[] = [
    '# Project APEX — Pilot Readiness Brief',
    '',
    `- Baseline date: ${baseline.asOf}`,
    `- Verified pilot gates: ${verifiedCount} / ${gates.length}`,
    `- Verified evidence records: ${baseline.recordsVerified} / ${baseline.recordsTotal}`,
    `- Production readiness: ${baseline.productionReadiness}`,
    `- Source workspace: ${baseline.source}`,
    '',
    '## Critical Path',
    '',
    ...(actionable.length > 0
      ? actionable.map((g) => {
          const unlocks = downstreamTransitive(gates, g.id);
          return `- **${g.id}: ${g.title}** — 0 unmet dependencies; transitively unblocks ${unlocks.length} gate(s) (${unlocks.join(', ') || 'none'}).`;
        })
      : ['- All unverified gates currently have unmet dependencies.']),
    '',
    '## Gate Register',
    '',
    ...gates.map((g) => {
      const waitingOn = blockingDependencies(gates, g);
      const unlocks = downstreamTransitive(gates, g.id);
      return [
        `### ${g.id} · ${g.title}`,
        `- Status: \`${g.status}\` | Owner: ${g.owner ?? 'Not assigned'} | Evidence: ${g.evidenceRef}`,
        `- Waiting on: ${waitingOn.length ? waitingOn.join(', ') : 'None (actionable now)'}`,
        `- Transitively unblocks: ${unlocks.length ? unlocks.join(', ') : 'None'}`,
        `- Acceptance criteria: ${g.acceptanceCriteria}`,
        `- Outstanding action: ${g.outstandingAction}`,
        '',
      ].join('\n');
    }),
  ];
  return lines.join('\n');
}
