import { useState } from 'react';
import { GATES, GATE_BASELINE, gateCounts } from '../content/gates';
import { evidenceById } from '../content/evidence';
import {
  blockingDependencies,
  downstreamTransitive,
  exportReadinessMarkdown,
  isActionableNow,
} from '../lib/gates';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

type GateFilter = 'all' | 'actionable' | 'blocked';

export function GateBoard({ onInspectEvidence }: { onInspectEvidence: (id: string) => void }) {
  const [filter, setFilter] = useState<GateFilter>('all');
  const [copied, setCopied] = useState(false);

  const counts = gateCounts(GATES);
  const actionable = GATES.filter((g) => isActionableNow(GATES, g));
  const blockedByDeps = GATES.filter((g) => !isActionableNow(GATES, g));

  const visibleGates =
    filter === 'actionable' ? actionable : filter === 'blocked' ? blockedByDeps : GATES;

  const critical = actionable[0];
  const criticalUnlocks = critical ? downstreamTransitive(GATES, critical.id) : [];

  const handleCopyBrief = async () => {
    const md = exportReadinessMarkdown(GATES, GATE_BASELINE);
    try {
      await navigator.clipboard?.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      handleDownloadBrief();
    }
  };

  const handleDownloadBrief = () => {
    const md = exportReadinessMarkdown(GATES, GATE_BASELINE);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apex-pilot-readiness-${GATE_BASELINE.asOf}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="work-panel" id="gates">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Pilot readiness operating system</span>
          <h2>Gate board</h2>
        </div>
        <div className="count-block">
          <strong>{counts.verified} / {counts.total}</strong>
          <span>verified gates</span>
        </div>
      </div>

      <div className="baseline-strip">
        <span>Baseline verified {GATE_BASELINE.asOf}</span>
        <span>{GATE_BASELINE.recordsVerified} / {GATE_BASELINE.recordsTotal} evidence records verified</span>
        <span>Production readiness: {GATE_BASELINE.productionReadiness}</span>
        <a href={GATE_BASELINE.source} target="_blank" rel="noreferrer">Live source ↗</a>
      </div>

      {critical && (
        <div className="critical-path">
          <div>
            <span className="eyebrow">Critical path · dependency DAG</span>
            <p>
              <strong>Immediate unlock: {critical.id}</strong> ({critical.title}) — 0 unmet dependencies;
              transitively unblocks <strong>{criticalUnlocks.length}</strong> downstream gates ({criticalUnlocks.join(', ')}).
            </p>
          </div>
          <div className="critical-path__actions">
            <button type="button" className="mini-control" onClick={handleCopyBrief}>
              {copied ? 'Copied brief' : 'Copy Markdown brief'}
            </button>
            <button type="button" className="mini-control" onClick={handleDownloadBrief}>
              Download .md
            </button>
          </div>
        </div>
      )}

      <div className="gate-toolbar">
        <div className="gate-filters" role="group" aria-label="Filter pilot gates">
          <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>
            All ({GATES.length})
          </button>
          <button type="button" className={filter === 'actionable' ? 'is-active' : ''} onClick={() => setFilter('actionable')}>
            Ready to start ({actionable.length})
          </button>
          <button type="button" className={filter === 'blocked' ? 'is-active' : ''} onClick={() => setFilter('blocked')}>
            Blocked by dependencies ({blockedByDeps.length})
          </button>
        </div>
        <p className="assumption-note gate-toolbar__note">Demo outcomes cannot automatically pass these gates. No owner is assigned without confirmation.</p>
      </div>

      <div className="gate-list">
        {visibleGates.map((g) => {
          const ev = evidenceById(g.evidenceRef);
          const waitingOn = blockingDependencies(GATES, g);
          const unlocks = downstreamTransitive(GATES, g.id);
          const ready = isActionableNow(GATES, g);
          return (
            <article className={`gate${ready ? ' gate--ready' : ''}`} key={g.id}>
              <div className="gate__head">
                <span className="gate__id">{g.id}</span>
                <h3>{g.title}</h3>
                {ready && <span className="gate__ready-tag">Critical root · ready</span>}
                <span className={`gate__status gate__status--${g.status}`}>{g.status.replace('-', ' ')}</span>
              </div>
              <div className="gate__body">
                <div><span className="label">Owner</span><span>{g.owner ?? 'Not assigned'}</span></div>
                <div><span className="label">Evidence</span><span className="gate__ev-inline"><EvidenceChip id={g.evidenceRef} onInspect={onInspectEvidence} compact />{ev ? ` · ${ev.state}` : ''}</span></div>
                <div><span className="label">Waiting on</span><span>{waitingOn.length ? waitingOn.join(', ') : 'None (ready)'}</span></div>
                <div><span className="label">Unblocks</span><span>{unlocks.length ? `${unlocks.length} gate(s): ${unlocks.join(', ')}` : 'Terminal gate'}</span></div>
              </div>
              <div className="gate__detail">
                <p><span className="label">Acceptance criteria</span> {g.acceptanceCriteria}</p>
                <p><span className="label">Outstanding action</span> {g.outstandingAction}</p>
                <p><span className="label">Decision implication</span> {g.decisionImplication}</p>
              </div>
              {ev && (
                <div className="gate__evidence">
                  <EvidenceChip id={ev.id} onInspect={onInspectEvidence} compact />
                  <EvidenceBadge state={ev.state} compact />
                  <span>{ev.claim}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
