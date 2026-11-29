import { EVIDENCE, isCurrent } from '../content/evidence';
import { ZONES } from '../content/zones';
import { DECISION, STRATEGIC_QUESTIONS, PATHWAYS, EXPANSION_MARKETS, INTEGRATION_LAYERS } from '../content/strategy';
import { GATE_BASELINE } from '../content/gates';
import { REPOS, ADJACENT_REPOS } from '../content/repos';
import { DO_NOT_SAY, PRESENTER_OPENING, TALKING_POINTS } from '../content/presenter';
import type { ModeId, Reality, ZoneId } from '../content/types';
import type { CommercialInputs, ScenarioId } from '../lib/commercial';
import { CommercialSimulator } from './CommercialSimulator';
import { GateBoard } from './GateBoard';
import { LearnerJourneys } from './LearnerJourneys';
import { EvidenceBadge } from './EvidenceBadge';
import { FrameworkPanel } from './FrameworkPanel';

const LIVE = 'https://hct-ametros-readiness.hardonia.chatgpt.site';

interface Props {
  mode: ModeId;
  reality: Reality;
  activeZone: ZoneId;
  inputs: CommercialInputs;
  scenario: ScenarioId;
  onInputs: (i: CommercialInputs) => void;
  onScenario: (s: ScenarioId) => void;
  onSelectZone: (z: ZoneId) => void;
  onReality: (r: Reality) => void;
}

function Executive({ reality, inputs, scenario, onInputs, onScenario }: Pick<Props, 'reality' | 'inputs' | 'scenario' | 'onInputs' | 'onScenario'>) {
  return (
    <>
      <section className="work-panel decision-panel">
        <div className="work-panel__head">
          <div><span className="eyebrow">Decision required</span><h2>What leadership is being asked to approve</h2></div>
          <a className="outline-link" href={GATE_BASELINE.source} target="_blank" rel="noreferrer">Read live baseline ↗</a>
        </div>
        <div className="decision-grid">
          <div className="decision-card decision-card--go">
            <span className="decision-card__tag">Proceed</span>
            <p>{DECISION.recommendation}</p>
          </div>
          <div className="decision-card decision-card--hold">
            <span className="decision-card__tag">Hold</span>
            <p>{DECISION.hold}</p>
          </div>
          <div className="decision-card decision-card--defer">
            <span className="decision-card__tag">Defer</span>
            <p>{DECISION.defer}</p>
          </div>
        </div>
        <p className="decision-basis">Basis: {DECISION.basis}</p>
      </section>

      <section className="work-panel">
        <div className="work-panel__head"><div><span className="eyebrow">Leadership questions</span><h2>Strategic fit, evidence and limits</h2></div></div>
        <div className="qa-grid">
          {STRATEGIC_QUESTIONS.map((q) => (
            <article className="qa-card" key={q.id}>
              <h3>{q.question}</h3>
              <p>{q.answer}</p>
              <div className="qa-card__refs">{q.evidenceIds.map((id) => <span key={id}>{id}</span>)}</div>
            </article>
          ))}
        </div>
      </section>

      <CommercialSimulator inputs={inputs} scenario={scenario} onInputs={onInputs} onScenario={onScenario} />

      <section className="work-panel">
        <div className="work-panel__head"><div><span className="eyebrow">Partnership and corporate development</span><h2>Pathways, kept open</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Pathway</th><th>Nature</th><th>Benefit</th><th>Dependencies</th><th>Evidence needed</th><th>Implication</th></tr></thead>
            <tbody>
              {PATHWAYS.filter((p) => reality === 'horizon' || p.nature === 'operational').map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td><span className={`nature nature--${p.nature}`}>{p.nature}</span></td>
                  <td>{p.benefit}</td><td>{p.dependencies}</td><td>{p.evidenceNeeded}</td><td>{p.implication}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="assumption-note">Investment and acquisition scenarios are exploratory strategic options, not approved corporate initiatives.</p>
      </section>
    </>
  );
}

function Demo({
  activeZone,
  reality,
  onSelectZone,
  onReality,
}: {
  activeZone: ZoneId;
  reality: Reality;
  onSelectZone: (z: ZoneId) => void;
  onReality: (r: Reality) => void;
}) {
  const availableStations = ZONES.filter((z) => reality === 'horizon' || z.reality !== 'horizon');
  const currentIdx = Math.max(0, availableStations.findIndex((z) => z.id === activeZone));
  const activeStation = availableStations[currentIdx] ?? availableStations[0];

  const stepStation = (delta: number) => {
    const nextIdx = (currentIdx + delta + availableStations.length) % availableStations.length;
    onSelectZone(availableStations[nextIdx].id);
  };

  const focusStation = (zId: ZoneId, zReality: Reality) => {
    if (zReality === 'horizon' && reality === 'current') {
      onReality('horizon');
    }
    onSelectZone(zId);
  };

  return (
    <section className="work-panel">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Presenter-led route · interactive</span>
          <h2>Six stations ({String(activeStation.index).padStart(2, '0')} · {activeStation.station})</h2>
        </div>
        <div className="demo-controls">
          <button type="button" className="mini-control" onClick={() => stepStation(-1)}>← Previous station</button>
          <button type="button" className="mini-control" onClick={() => stepStation(1)}>Next station →</button>
          <a className="outline-link" href={LIVE + '/campus/'} target="_blank" rel="noreferrer">Open live campus ↗</a>
        </div>
      </div>

      <ol className="station-route">
        {ZONES.map((z) => {
          const isActive = z.id === activeZone;
          const isHorizonStation = z.reality === 'horizon';
          return (
            <li key={z.id} className={`${isActive ? 'is-active' : ''}${isHorizonStation ? ' is-horizon' : ''}`}>
              <button type="button" className="station-route__btn" onClick={() => focusStation(z.id, z.reality)}>
                <span className="station-route__num">{String(z.index).padStart(2, '0')}</span>
                <div>
                  <div className="station-route__title">
                    <strong>{z.station}</strong>
                    {isHorizonStation && <span className="horizon-pill">Horizon</span>}
                  </div>
                  <p>{z.summary}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <details className="disclosure" open>
        <summary>Presenter cue card &amp; guardrails</summary>
        <div className="presenter-grid">
          <div>
            <h4>Opening (60 seconds)</h4>
            <p>{PRESENTER_OPENING}</p>
          </div>
          <div>
            <h4>Talking points</h4>
            <ul>{TALKING_POINTS.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </div>
          <div>
            <h4>What not to say</h4>
            <ul>{DO_NOT_SAY.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </div>
        </div>
      </details>

      <div className="demo-links">
        <a href={LIVE + '/campus/#cinema'} target="_blank" rel="noreferrer">Film room · authentic recordings ↗</a>
        <a href={LIVE + '/campus/files/Fieldwork-Presentation.zip'} target="_blank" rel="noreferrer">Portable presentation ZIP ↗</a>
        <a href={LIVE + '/workspace'} target="_blank" rel="noreferrer">Pilot readiness workspace ↗</a>
        <a href="https://github.com/Hardonian/hct-ametros-fieldwork" target="_blank" rel="noreferrer">Source mirror &amp; rehearsal pack ↗</a>
      </div>
      <div className="notice">
        <strong>Use the authentic footage.</strong> Recordings are hosted on the live site. This repository does not copy, re-encode or
        impersonate them, and it contains no demonstration passwords or access tokens.
      </div>
    </section>
  );
}

function EvidenceRegister({ reality }: { reality: Reality }) {
  const visible = EVIDENCE.filter((e) => reality === 'horizon' || isCurrent(e.state));
  return (
    <section className="work-panel">
      <div className="work-panel__head">
        <div><span className="eyebrow">Source integrity</span><h2>Evidence register</h2></div>
        <span className="count-block"><strong>{visible.length}</strong><span>records shown</span></span>
      </div>
      <div className="table-wrap">
        <table className="evidence-table">
          <thead><tr><th>ID</th><th>State</th><th>Claim</th><th>Source</th><th>Detail</th></tr></thead>
          <tbody>
            {visible.map((e) => (
              <tr key={e.id}>
                <td><code>{e.id}</code></td>
                <td><EvidenceBadge state={e.state} compact /></td>
                <td>{e.claim}</td>
                <td className="source-cell">{e.source}</td>
                <td>{e.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SourceRepositories({ reality }: { reality: Reality }) {
  return (
    <section className="work-panel">
      <div className="work-panel__head">
        <div><span className="eyebrow">Connected repositories</span><h2>Where each source of truth lives</h2></div>
      </div>
      <div className="qa-grid">
        {REPOS.map((r) => (
          <article className="qa-card" key={r.id}>
            <h3>{r.name}</h3>
            <p>{r.role}</p>
            <div className="qa-card__refs">
              <span>{r.visibility}</span>
              <span>{r.boundary}</span>
            </div>
            {r.url && <a className="outline-link" href={r.url} target="_blank" rel="noreferrer">Open repository ↗</a>}
          </article>
        ))}
      </div>
      {reality === 'horizon' && (
        <>
          <div className="work-panel__head subhead">
            <div>
              <span className="eyebrow">Future horizon only</span>
              <h2>Adjacent reference repositories (not current HCT pilot)</h2>
            </div>
          </div>
          <div className="qa-grid">
            {ADJACENT_REPOS.map((r) => (
              <article className="qa-card" key={r.id}>
                <h3>{r.name}</h3>
                <p>{r.role}</p>
                <div className="qa-card__refs">
                  <span>{r.visibility}</span>
                  <span>{r.note}</span>
                </div>
                {r.url && <a className="outline-link" href={r.url} target="_blank" rel="noreferrer">Open repository ↗</a>}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Technical({ reality }: { reality: Reality }) {
  return (
    <>
      <section className="work-panel">
        <div className="work-panel__head"><div><span className="eyebrow">Architecture</span><h2>Integration layers and boundaries</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Layer</th><th>State</th><th>What it means</th></tr></thead>
            <tbody>
              {INTEGRATION_LAYERS.filter((l) => reality === 'horizon' || l.state !== 'illustrative').map((l) => (
                <tr key={l.name}><td><strong>{l.name}</strong></td><td><span className="state-text">{l.state.replace('-', ' ')}</span></td><td>{l.note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="notice notice--warn">
          <strong>No integration is claimed as tested.</strong> LMS-first sequencing is verified as a decision; LTI 1.3 Advantage,
          Blackboard, deep linking, AGS and NRPS remain vendor-reported and require institutional validation before production approval.
        </div>
      </section>
      <FrameworkPanel />
      <GateBoard />
      <EvidenceRegister reality={reality} />
      <SourceRepositories reality={reality} />
    </>
  );
}

function Future({ reality }: { reality: Reality }) {
  const futureCaps = ZONES.flatMap((z) => z.capabilities.filter((c) => c.state === 'illustrative' || c.state === 'planned').map((c) => ({ zone: z.title, ...c })));
  return (
    <section className="work-panel horizon-panel">
      <div className="work-panel__head">
        <div><span className="eyebrow">Explicitly labelled exploration</span><h2>Future horizon</h2></div>
        <span className="horizon-tag">Not shipped capability</span>
      </div>
      <p className="assumption-note">Every item below is illustrative or planned. Future capabilities are shown in a distinct state so they cannot be mistaken for a currently functioning product.</p>
      <div className="future-grid">
        {futureCaps.map((c) => (
          <article className="future-card" key={`${c.zone}-${c.label}`}>
            <span className="future-card__zone">{c.zone}</span>
            <h3>{c.label}</h3>
            <p>{c.note}</p>
            <EvidenceBadge state={c.state} compact />
          </article>
        ))}
      </div>
      <div className="work-panel__head subhead"><div><h2>Expansion markets</h2><p className="muted">Prospective only. No confirmed relationship is asserted.</p></div></div>
      <div className="market-grid">
        {EXPANSION_MARKETS.map((m) => (
          <div className="market" key={m.name}><strong>{m.name}</strong><span className="market__status">{m.status}</span><p>{m.note}</p></div>
        ))}
      </div>
      {reality === 'current' && <div className="notice">Switch to Future horizon in the top bar to explore these alongside the current reality.</div>}
    </section>
  );
}

export function Workbench(p: Props) {
  switch (p.mode) {
    case 'executive': return <Executive {...p} />;
    case 'demo': return <Demo activeZone={p.activeZone} reality={p.reality} onSelectZone={p.onSelectZone} onReality={p.onReality} />;
    case 'explore': return <><EvidenceRegister reality={p.reality} /><GateBoard /></>;
    case 'technical': return <Technical reality={p.reality} />;
    case 'learner': return <><FrameworkPanel compact /><LearnerJourneys /></>;
    case 'future': return <Future reality={p.reality} />;
  }
}
