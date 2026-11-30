import { lazy, Suspense } from 'react';
import { EVIDENCE, isCurrent } from '../content/evidence';
import { ZONES } from '../content/zones';
import { MODES } from '../content/modes';
import { DECISION, STRATEGIC_QUESTIONS, PATHWAYS, EXPANSION_MARKETS, INTEGRATION_LAYERS } from '../content/strategy';
import { GATE_BASELINE } from '../content/gates';
import {
  ADJACENT_REPOS,
  DOCUMENT_CROSSWALK,
  PERSONA_CROSSWALK,
  REPOS,
  TECHNICAL_READINESS_SURFACES,
} from '../content/repos';
import { DO_NOT_SAY, PRESENTER_OPENING, TALKING_POINTS } from '../content/presenter';
import { FIELDWORK_PAGES_URLS, FILM_ROOM_MEDIA } from '../content/media';
import { CONTINUATION_CRITERIA, PILOT_MILESTONES, TIMED_RUN_SHEET } from '../content/pilotPlaybook';
import { GTM_PHASES, PILLAR_MILESTONES, STAKEHOLDER_MATRIX } from '../content/gtm';
import { HORIZON_MILESTONES, DERIVATIVE_BET_MATRIX } from '../content/horizon';
import type { ModeId, Reality, ZoneId } from '../content/types';
import { calculate, type CommercialInputs, type ScenarioId } from '../lib/commercial';
import type { AvatarPersona, BoardHudSummary } from '../lib/kpis';
import { CommercialSimulator } from './CommercialSimulator';
import { DecisionNoteBuilder } from './DecisionNoteBuilder';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

const GateBoard = lazy(() => import('./GateBoard').then((m) => ({ default: m.GateBoard })));
const LearnerJourneys = lazy(() => import('./LearnerJourneys').then((m) => ({ default: m.LearnerJourneys })));
const FrameworkPanel = lazy(() => import('./FrameworkPanel').then((m) => ({ default: m.FrameworkPanel })));
const GtmPlaybookPanel = lazy(() => import('./GtmPlaybookPanel').then((m) => ({ default: m.GtmPlaybookPanel })));
const InfraBlueprintPanel = lazy(() => import('./InfraBlueprintPanel').then((m) => ({ default: m.InfraBlueprintPanel })));
const HorizonLabPanel = lazy(() => import('./HorizonLabPanel').then((m) => ({ default: m.HorizonLabPanel })));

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
  onSelectMode: (m: ModeId) => void;
  onInspectEvidence: (id: string) => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  persona?: AvatarPersona;
  openBoardToken?: number;
  onPersonaChange?: (p: AvatarPersona) => void;
  onSyncHud?: (summary: BoardHudSummary) => void;
  onChoiceSound?: () => void;
  onLevelUpSound?: () => void;
}

function Executive({
  reality,
  inputs,
  scenario,
  onInputs,
  onScenario,
  onInspectEvidence,
}: Pick<Props, 'reality' | 'inputs' | 'scenario' | 'onInputs' | 'onScenario' | 'onInspectEvidence'>) {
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
              <div className="qa-card__refs">{q.evidenceIds.map((id) => <EvidenceChip key={id} id={id} onInspect={onInspectEvidence} compact />)}</div>
            </article>
          ))}
        </div>
      </section>

      <CommercialSimulator inputs={inputs} scenario={scenario} onInputs={onInputs} onScenario={onScenario} />

      <Suspense fallback={<div className="notice">Loading GTM playbook &amp; deal desk…</div>}>
        <GtmPlaybookPanel inputs={inputs} onApplyInputs={onInputs} onInspectEvidence={onInspectEvidence} />
      </Suspense>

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

      <section className="work-panel">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">Proposed bounded pilot cadence</span>
            <h2>16-week cycle &amp; continuation criteria</h2>
          </div>
          <EvidenceBadge state="proposed" />
        </div>
        <p className="assumption-note">
          Weeks begin only after a signed cohort charter and tested Blackboard staging launch (Gates G-01–G-03). All targets below are proposed evaluation thresholds, not committed baselines.
        </p>
        <ol className="playbook-grid">
          {PILOT_MILESTONES.map((m) => (
            <li key={m.weeks} className="playbook-card">
              <div className="playbook-card__head">
                <strong>{m.weeks}</strong>
                <EvidenceBadge state={m.state} compact />
              </div>
              <h3>{m.title}</h3>
              <span className="playbook-card__owner">{m.owners}</span>
              <p>{m.detail}</p>
            </li>
          ))}
        </ol>
        <div className="work-panel__head subhead">
          <div><h3>Proposed continuation criteria (Gate G-09 evaluation)</h3></div>
        </div>
        <div className="criteria-grid">
          {CONTINUATION_CRITERIA.map((c) => (
            <div className="criteria-card" key={c.metric}>
              <strong>{c.metric}</strong>
              <p>{c.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="work-panel">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">Technical · Strategy · Content · Design · Infra · GTM</span>
            <h2>Six-pillar milestone &amp; GTM launch readiness</h2>
          </div>
          <span className="count-block">
            <strong>{PILLAR_MILESTONES.filter((m) => m.status === 'complete').length} / {PILLAR_MILESTONES.length}</strong>
            <span>pillars delivered</span>
          </span>
        </div>
        <div className="qa-grid">
          {PILLAR_MILESTONES.map((m) => (
            <article className="qa-card" key={m.id}>
              <div className="playbook-card__head">
                <strong>{m.pillar}</strong>
                <EvidenceBadge state={m.state} compact />
              </div>
              <h3>{m.title}</h3>
              <span className="playbook-card__owner">{m.ownerRole} · {m.status === 'complete' ? 'Delivered' : 'External gate'}</span>
              <p>{m.detail}</p>
              <div className="qa-card__refs">{m.evidenceIds.map((id) => <EvidenceChip key={id} id={id} onInspect={onInspectEvidence} compact />)}</div>
            </article>
          ))}
        </div>

        <div className="work-panel__head subhead">
          <div><h3>GTM phased rollout (LMS-first; CONNECT evaluated separately)</h3></div>
        </div>
        <ol className="playbook-grid">
          {GTM_PHASES.filter((p) => reality === 'horizon' || p.reality !== 'horizon').map((p) => (
            <li key={p.id} className="playbook-card">
              <div className="playbook-card__head">
                <strong>{p.phase}</strong>
                <EvidenceBadge state={p.state} compact />
              </div>
              <h3>{p.title}</h3>
              <span className="playbook-card__owner">Gates: {p.gateDependency}</span>
              <p>{p.focus}</p>
              <p className="assumption-note">Exit signal: {p.exitSignal}</p>
            </li>
          ))}
        </ol>

        <div className="work-panel__head subhead">
          <div><h3>Stakeholder proof &amp; guardrail matrix</h3></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Audience</th><th>Value proposition</th><th>Proof required</th><th>Guardrail</th></tr></thead>
            <tbody>
              {STAKEHOLDER_MATRIX.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.audience}</strong></td>
                  <td>{s.valueProp}</td>
                  <td>{s.proofRequired}</td>
                  <td>{s.guardrail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <DecisionNoteBuilder />
    </>
  );
}

function Demo({
  activeZone,
  reality,
  onSelectZone,
  onReality,
  onInspectEvidence,
}: {
  activeZone: ZoneId;
  reality: Reality;
  onSelectZone: (z: ZoneId) => void;
  onReality: (r: Reality) => void;
  onInspectEvidence: (id: string) => void;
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
          <a className="outline-link" href={FIELDWORK_PAGES_URLS.campus} target="_blank" rel="noreferrer">Open Fieldwork mirror ↗</a>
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

      <details className="disclosure">
        <summary>Timed 7-minute presenter run sheet (8 beats)</summary>
        <ol className="runsheet">
          {TIMED_RUN_SHEET.map((beat) => (
            <li key={beat.time}>
              <span className="runsheet__time">{beat.time}</span>
              <div>
                <strong>{beat.name}</strong>
                <p className="muted">{beat.action}</p>
                <blockquote>“{beat.say}”</blockquote>
              </div>
            </li>
          ))}
        </ol>
      </details>

      <div className="work-panel__head subhead">
        <div>
          <span className="eyebrow">Film room recordings &amp; transcripts · EV-008</span>
          <h3>Authentic demonstration media</h3>
        </div>
      </div>
      <div className="media-grid">
        {FILM_ROOM_MEDIA.map((m) => (
          <article className="media-card" key={m.id}>
            <div className="media-card__top">
              <EvidenceChip id={m.evidenceId} onInspect={onInspectEvidence} compact />
              <EvidenceBadge state={m.state} compact />
            </div>
            <h4>{m.title}</h4>
            <p>{m.role}</p>
            <div className="media-card__files">
              <code>{m.video}</code>
              <code>{m.captions}</code>
              {m.chapters && <code>{m.chapters}</code>}
              <code>sha256:{m.sha256Prefix}…</code>
            </div>
            <div className="media-card__links">
              <a href={m.liveUrl} target="_blank" rel="noreferrer">Watch in Film Room ↗</a>
              <a href={m.mirrorCinemaUrl} target="_blank" rel="noreferrer">Mirror Film Room ↗</a>
              <a href={m.mirrorTranscriptUrl} target="_blank" rel="noreferrer">Raw transcript ({m.transcript}) ↗</a>
              <a href={m.transcriptUrl} target="_blank" rel="noreferrer">GitHub blob ↗</a>
            </div>
          </article>
        ))}
      </div>

      <div className="demo-links">
        <a href={LIVE + '/campus/#cinema'} target="_blank" rel="noreferrer">Film room · authentic recordings ↗</a>
        <a href={FIELDWORK_PAGES_URLS.portable} target="_blank" rel="noreferrer">Portable pack (Pages) ↗</a>
        <a href={FIELDWORK_PAGES_URLS.workspaceSnapshot} target="_blank" rel="noreferrer">Workspace snapshot ↗</a>
        <a href={FIELDWORK_PAGES_URLS.goLiveRunbookUrl} target="_blank" rel="noreferrer">Go-Live Runbook ↗</a>
        <a href="https://github.com/Hardonian/hct-ametros-fieldwork" target="_blank" rel="noreferrer">Source mirror repo ↗</a>
      </div>
      <div className="notice">
        <strong>Use the authentic footage.</strong> Recordings are hosted on the live site. This repository does not copy, re-encode or
        impersonate them, and it contains no demonstration passwords or access tokens.
      </div>
    </section>
  );
}

function EvidenceRegister({ reality, onInspectEvidence }: { reality: Reality; onInspectEvidence: (id: string) => void }) {
  const visible = EVIDENCE.filter((e) => reality === 'horizon' || isCurrent(e.state));
  return (
    <section className="work-panel">
      <div className="work-panel__head">
        <div><span className="eyebrow">Source integrity · click any ID for provenance</span><h2>Evidence register</h2></div>
        <span className="count-block"><strong>{visible.length}</strong><span>records shown</span></span>
      </div>
      <div className="table-wrap">
        <table className="evidence-table">
          <thead><tr><th>ID</th><th>State</th><th>Claim</th><th>Source</th><th>Detail</th></tr></thead>
          <tbody>
            {visible.map((e) => (
              <tr key={e.id}>
                <td><EvidenceChip id={e.id} onInspect={onInspectEvidence} compact /></td>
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
            <div className="link-row">
              {r.url && <a className="outline-link" href={r.url} target="_blank" rel="noreferrer">Open repository ↗</a>}
              {r.liveUrl && <a className="outline-link" href={r.liveUrl} target="_blank" rel="noreferrer">Live host ↗</a>}
              {r.pagesUrl && <a className="outline-link" href={r.pagesUrl} target="_blank" rel="noreferrer">GitHub Pages ↗</a>}
            </div>
          </article>
        ))}
      </div>

      <div className="work-panel__head subhead">
        <div>
          <span className="eyebrow">Fieldwork ecosystem parity · ECOSYSTEM.json &amp; GO_LIVE_READINESS.md</span>
          <h3>Technical go-live surfaces, identity separation &amp; vault crosswalk</h3>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Surface</th><th>Status</th><th>Endpoint / Command</th><th>Notes</th></tr></thead>
          <tbody>
            {TECHNICAL_READINESS_SURFACES.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.surface}</strong></td>
                <td>{s.status}</td>
                <td>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer">{s.endpointOrCommand} ↗</a>
                  ) : (
                    <code>{s.endpointOrCommand}</code>
                  )}
                </td>
                <td>{s.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="work-panel__head subhead">
        <div>
          <h3>Authoritative vault slots (DOC-01–DOC-06) vs. fictional Fieldwork exhibits</h3>
          <p className="muted">Fictional Omar and Marian rehearsal PDFs illustrate workflow only and never satisfy institutional vault slots.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Vault slot</th><th>Required file</th><th>Rehearsal exhibits</th><th>Boundary</th><th>Related gates</th></tr></thead>
          <tbody>
            {DOCUMENT_CROSSWALK.map((d) => (
              <tr key={d.vaultDocId}>
                <td><strong>{d.vaultDocId}</strong></td>
                <td><code>{d.vaultFile}</code></td>
                <td>{d.rehearsalFiles.map((f) => <code key={f}>{f.split('/').pop()} </code>)}</td>
                <td>{d.rehearsalFictionalOnly && !d.satisfiesVaultSlot ? 'Fictional only · never satisfies vault' : 'Restricted'}</td>
                <td>{d.relatedGates.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="qa-grid">
        {PERSONA_CROSSWALK.map((p) => (
          <article className="qa-card" key={p.id}>
            <div className="playbook-card__head">
              <strong>{p.displayName}</strong>
              <span className="horizon-pill">{p.kind}</span>
            </div>
            <p>{p.origin}</p>
            <small className="muted">{p.note}</small>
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

function Technical({
  reality,
  inputs,
  theme = 'dark',
  onToggleTheme,
  onInputs,
  onInspectEvidence,
}: {
  reality: Reality;
  inputs: CommercialInputs;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  onInputs: (i: CommercialInputs) => void;
  onInspectEvidence: (id: string) => void;
}) {
  const initialLearners = calculate(inputs).activeLearners;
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
      <Suspense fallback={<div className="notice">Loading infrastructure blueprint &amp; FinOps estimator…</div>}>
        <InfraBlueprintPanel
          theme={theme}
          initialLearners={initialLearners}
          onToggleTheme={() => onToggleTheme?.()}
          onApplyInfraCost={(annualUsd) => onInputs({ ...inputs, infrastructureCost: annualUsd })}
        />
      </Suspense>
      <Suspense fallback={<div className="notice">Loading framework crosswalk…</div>}>
        <FrameworkPanel onInspectEvidence={onInspectEvidence} />
      </Suspense>
      <Suspense fallback={<div className="notice">Loading pilot gate board…</div>}>
        <GateBoard onInspectEvidence={onInspectEvidence} />
      </Suspense>
      <EvidenceRegister reality={reality} onInspectEvidence={onInspectEvidence} />
      <SourceRepositories reality={reality} />
    </>
  );
}

function Future({
  reality,
  inputs,
  onReality,
  onInspectEvidence,
}: {
  reality: Reality;
  inputs: CommercialInputs;
  onReality: (r: Reality) => void;
  onInspectEvidence: (id: string) => void;
}) {
  const futureCaps = ZONES.flatMap((z) => z.capabilities.filter((c) => c.state === 'illustrative' || c.state === 'planned').map((c) => ({ zone: z.title, ...c })));
  return (
    <>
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

        <div className="work-panel__head subhead">
          <div>
            <span className="eyebrow">Long-term strategic compounding</span>
            <h2>H1 → H3 Horizon &amp; Derivative Milestones</h2>
          </div>
          <span className="horizon-tag">Illustrative roadmap</span>
        </div>
        <div className="future-grid">
          {HORIZON_MILESTONES.map((h) => (
            <article className="future-card" key={h.id}>
              <span className="future-card__zone">{h.horizon} · {h.unlockGate}</span>
              <h3>{h.title}</h3>
              <p>{h.strategicOutcome}</p>
              <small className="muted">Derivative of: {h.derivativeSource}</small>
              <EvidenceBadge state={h.state} compact />
            </article>
          ))}
        </div>

        <div className="work-panel__head subhead">
          <div>
            <h2>Derivative Bet Matrix</h2>
            <p className="muted">How existing Hardonian capabilities compound post-pilot without overclaiming current readiness.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Derivative bet</th><th>Source asset</th><th>Strategic moat</th><th>Unlock gate</th><th>Guardrail</th></tr></thead>
            <tbody>
              {DERIVATIVE_BET_MATRIX.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.bet}</strong></td>
                  <td>{b.sourceAsset}</td>
                  <td>{b.strategicMoat}</td>
                  <td><code>{b.unlockGate}</code></td>
                  <td>{b.guardrail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {reality === 'current' && <div className="notice">Switch to Future horizon in the top bar to explore these alongside the current reality.</div>}
      </section>
      <Suspense fallback={<div className="notice">Loading Horizon derivative R&amp;D sandboxes…</div>}>
        <HorizonLabPanel
          reality={reality}
          inputs={inputs}
          onEnableHorizon={() => onReality('horizon')}
          onInspectEvidence={onInspectEvidence}
        />
      </Suspense>
      {reality === 'horizon' && (
        <Suspense fallback={<div className="notice">Loading GTM rollout horizon…</div>}>
          <GtmPlaybookPanel inputs={inputs} compactHorizonOnly onInspectEvidence={onInspectEvidence} />
        </Suspense>
      )}
    </>
  );
}

export function Workbench(p: Props) {
  const modeIndex = MODES.findIndex((m) => m.id === p.mode);
  const prevMode = modeIndex > 0 ? MODES[modeIndex - 1] : null;
  const nextMode = modeIndex >= 0 && modeIndex < MODES.length - 1 ? MODES[modeIndex + 1] : null;

  const body = (() => {
    switch (p.mode) {
      case 'executive': return <Executive {...p} />;
      case 'demo': return <Demo activeZone={p.activeZone} reality={p.reality} onSelectZone={p.onSelectZone} onReality={p.onReality} onInspectEvidence={p.onInspectEvidence} />;
      case 'explore':
        return (
          <>
            <EvidenceRegister reality={p.reality} onInspectEvidence={p.onInspectEvidence} />
            <Suspense fallback={<div className="notice">Loading pilot gate board…</div>}>
              <GateBoard onInspectEvidence={p.onInspectEvidence} />
            </Suspense>
          </>
        );
      case 'technical':
        return (
          <Technical
            reality={p.reality}
            inputs={p.inputs}
            theme={p.theme}
            onToggleTheme={p.onToggleTheme}
            onInputs={p.onInputs}
            onInspectEvidence={p.onInspectEvidence}
          />
        );
      case 'learner':
        return (
          <Suspense fallback={<div className="notice">Loading learner journeys &amp; studio…</div>}>
            <FrameworkPanel compact onInspectEvidence={p.onInspectEvidence} />
            <LearnerJourneys
              reality={p.reality}
              persona={p.persona}
              openBoardToken={p.openBoardToken}
              onPersonaChange={p.onPersonaChange}
              onSyncHud={p.onSyncHud}
              onWalkZone={p.onSelectZone}
              onChoiceSound={p.onChoiceSound}
              onLevelUpSound={p.onLevelUpSound}
              onInspectEvidence={p.onInspectEvidence}
            />
          </Suspense>
        );
      case 'future': return <Future reality={p.reality} inputs={p.inputs} onReality={p.onReality} onInspectEvidence={p.onInspectEvidence} />;
    }
  })();

  return (
    <>
      {body}
      <nav className="flow-footer" aria-label="Walkthrough continuity">
        <div>
          {prevMode && (
            <button type="button" className="mini-control" onClick={() => p.onSelectMode(prevMode.id)}>
              ← {prevMode.code} · {prevMode.label}
            </button>
          )}
        </div>
        <span className="flow-footer__pos">Mode {MODES[modeIndex]?.code ?? '01'} of {MODES.length} · {MODES[modeIndex]?.label}</span>
        <div>
          {nextMode && (
            <button type="button" className="mini-control is-active" onClick={() => p.onSelectMode(nextMode.id)}>
              Continue: {nextMode.code} · {nextMode.label} →
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
