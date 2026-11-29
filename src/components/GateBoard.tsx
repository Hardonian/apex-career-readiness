import { GATES, GATE_BASELINE, gateCounts } from '../content/gates';
import { evidenceById } from '../content/evidence';
import { EvidenceBadge } from './EvidenceBadge';

export function GateBoard() {
  const counts = gateCounts(GATES);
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
      <p className="assumption-note">Demo outcomes cannot automatically pass these gates. No owner is assigned without confirmation.</p>

      <div className="gate-list">
        {GATES.map((g) => {
          const ev = evidenceById(g.evidenceRef);
          return (
            <article className="gate" key={g.id}>
              <div className="gate__head">
                <span className="gate__id">{g.id}</span>
                <h3>{g.title}</h3>
                <span className={`gate__status gate__status--${g.status}`}>{g.status.replace('-', ' ')}</span>
              </div>
              <div className="gate__body">
                <div><span className="label">Owner</span><span>{g.owner ?? 'Not assigned'}</span></div>
                <div><span className="label">Evidence</span><span>{g.evidenceRef}{ev ? ` · ${ev.state}` : ''}</span></div>
                <div><span className="label">Depends on</span><span>{g.dependencies.length ? g.dependencies.join(', ') : 'None'}</span></div>
                <div><span className="label">Last verified</span><span>{g.lastVerified}</span></div>
              </div>
              <div className="gate__detail">
                <p><span className="label">Acceptance criteria</span> {g.acceptanceCriteria}</p>
                <p><span className="label">Outstanding action</span> {g.outstandingAction}</p>
                <p><span className="label">Decision implication</span> {g.decisionImplication}</p>
              </div>
              {ev && <div className="gate__evidence"><EvidenceBadge state={ev.state} compact /> <span>{ev.claim}</span></div>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
