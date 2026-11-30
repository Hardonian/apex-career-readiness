import { useState } from 'react';
import {
  REGIONAL_SKILL_CLUSTERS,
  STRATEGIC_COMPOUNDING_FLYWHEEL,
  WORK_SANDBOX_CASES,
} from '../content/horizon';
import type { Reality } from '../content/types';
import type { CommercialInputs } from '../lib/commercial';
import { currency } from '../lib/format';
import {
  computeClusterSkillGaps,
  DEFAULT_REAL_OPTIONS,
  DEFAULT_WORK_CONTROLS,
  evaluateStrategicRealOptions,
  evaluateWorkSandboxState,
  exportHorizonCsv,
  exportHorizonDossierMarkdown,
  mintIllustrativeClrCredential,
  tamperClrCredential,
  verifyClrCredentialIntegrity,
  type RealOptionsInputs,
  type WorkSandboxControls,
} from '../lib/horizonDerivatives';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

interface Props {
  reality: Reality;
  inputs: CommercialInputs;
  onEnableHorizon?: () => void;
  onInspectEvidence: (id: string) => void;
}

function downloadFile(content: string, mime: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function HorizonLabPanel({
  reality,
  inputs,
  onEnableHorizon,
  onInspectEvidence,
}: Props) {
  const [tab, setTab] = useState<'clr' | 'workworld' | 'options'>('clr');

  // M10 CLR state
  const [clrPersona, setClrPersona] = useState<'omar' | 'marian'>('marian');
  const [includeSupervisorSignal, setIncludeSupervisorSignal] = useState(true);
  const [tampered, setTampered] = useState(false);

  // M11 WorkWorld state
  const [workCaseId, setWorkCaseId] = useState<'omar' | 'marian'>('omar');
  const [workControls, setWorkControls] = useState<WorkSandboxControls>(DEFAULT_WORK_CONTROLS);

  // M12 Real-Options & Skill-Gap state
  const [realOpts, setRealOpts] = useState<RealOptionsInputs>(DEFAULT_REAL_OPTIONS);
  const [clusterId, setClusterId] = useState<string>(REGIONAL_SKILL_CLUSTERS[0].id);

  const minted = mintIllustrativeClrCredential(clrPersona, includeSupervisorSignal);
  const activeCred = tampered ? tamperClrCredential(minted.credential) : minted.credential;
  const verification = verifyClrCredentialIntegrity(activeCred, minted.payloadSha256);

  const workCase = WORK_SANDBOX_CASES[workCaseId];
  const workEval = evaluateWorkSandboxState(workCaseId, workControls);

  const valuation = evaluateStrategicRealOptions(realOpts, inputs);
  const gapReport = computeClusterSkillGaps(clusterId);

  return (
    <section className="work-panel horizon-lab" id="horizon-lab">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Executable derivative sandboxes · M10 · M11 · M12</span>
          <h2>Horizon R&amp;D Lab · Compounding Platform Capabilities</h2>
        </div>
        <EvidenceBadge state="illustrative" />
      </div>

      <p className="assumption-note">
        <strong>Horizon boundary rule:</strong> Interactive prototypes below model post-pilot compounding derivatives
        (portable CLR 2.0 credentials, stateful WorkWorld grading, staged Real-Options &amp; k-anonymous workforce telemetry).
        None are claimed as shipped institutional production systems; Pilot Gates remain <code>0 / 9</code> verified.
      </p>

      {reality === 'current' && onEnableHorizon && (
        <div className="notice">
          <strong>Currently in Current Reality:</strong>{' '}
          Switch to Future Horizon in the top bar (or click here) to inspect 3D Station <code>Z-06</code> alongside these Horizon labs.{' '}
          <button type="button" className="mini-control is-active" onClick={onEnableHorizon}>
            Activate Future Horizon
          </button>
        </div>
      )}

      <div className="subnav-tabs" role="tablist" aria-label="Horizon derivative sandboxes">
        <button type="button" role="tab" aria-selected={tab === 'clr'} className={tab === 'clr' ? 'is-active' : ''} onClick={() => setTab('clr')}>
          01 · M10 Portable CLR 2.0 &amp; Tamper Verifier
        </button>
        <button type="button" role="tab" aria-selected={tab === 'workworld'} className={tab === 'workworld' ? 'is-active' : ''} onClick={() => setTab('workworld')}>
          02 · M11 Stateful WorkWorld Sandbox
        </button>
        <button type="button" role="tab" aria-selected={tab === 'options'} className={tab === 'options' ? 'is-active' : ''} onClick={() => setTab('options')}>
          03 · M12 Real-Options &amp; Skill-Gap Graph
        </button>
      </div>

      {tab === 'clr' && (
        <div className="horizon-lab__section">
          <div className="life-board__controls">
            <div className="hud-group" role="group" aria-label="CLR subject case">
              <button
                type="button"
                className={clrPersona === 'marian' ? 'is-active' : ''}
                onClick={() => {
                  setClrPersona('marian');
                  setTampered(false);
                }}
              >
                Marian (6/7 · 1 IE withheld)
              </button>
              <button
                type="button"
                className={clrPersona === 'omar' ? 'is-active' : ''}
                onClick={() => {
                  setClrPersona('omar');
                  setTampered(false);
                }}
              >
                Omar (7/7 numeric)
              </button>
            </div>

            <label className="mini-toggle">
              <input
                type="checkbox"
                checked={includeSupervisorSignal}
                onChange={(e) => {
                  setIncludeSupervisorSignal(e.target.checked);
                  setTampered(false);
                }}
              />
              <span>Include zero-PII supervisor SHA-256 commitment</span>
            </label>

            <div className="hud-group">
              <button
                type="button"
                className={tampered ? 'is-active' : ''}
                onClick={() => setTampered((v) => !v)}
              >
                {tampered ? 'Restore Signed State' : 'Simulate Tamper (Inflate Band)'}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    JSON.stringify(activeCred, null, 2),
                    'application/ld+json',
                    `apex-${clrPersona}-illustrative.clr.json`,
                  )
                }
              >
                Download .clr.json
              </button>
            </div>
          </div>

          <div className={`clr-status ${verification.valid ? 'is-valid' : 'is-tampered'}`} role="status">
            <div>
              <strong>{verification.valid ? 'VALID SHA-256 INTEGRITY' : 'TAMPER DETECTED · HASH MISMATCH'}</strong>
              <p>{verification.reason}</p>
            </div>
            <div className="clr-hashes">
              <small>Signed: <code>{minted.payloadSha256.slice(0, 24)}…</code></small>
              <small>Computed: <code>{verification.computedSha256.slice(0, 24)}…</code></small>
            </div>
          </div>

          <div className="kpi-grid">
            {activeCred.credentialSubject.achievements.map((ach) => (
              <div className="kpi-card" key={ach.id}>
                <div className="playbook-card__head">
                  <span>{ach.domainName}</span>
                  <strong>Band {ach.band}/4</strong>
                </div>
                <small>{ach.criterion} · ref: <code>{ach.ref}</code></small>
                <small>NACE: {ach.naceTags.join(', ')}</small>
              </div>
            ))}
          </div>

          {activeCred.credentialSubject.excludedInsufficientEvidence.length > 0 && (
            <div className="notice notice--warn">
              <strong>Fail-Closed IE Protection:</strong>{' '}
              {activeCred.credentialSubject.excludedInsufficientEvidence.map((ex) => (
                <span key={ex.domainId}>
                  Excluded <code>{ex.domainName}</code> ({ex.criterion}) — {ex.reason}{' '}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'workworld' && (
        <div className="horizon-lab__section">
          <div className="life-board__controls">
            <div className="hud-group" role="group" aria-label="WorkWorld operational scenario">
              <button
                type="button"
                className={workCaseId === 'omar' ? 'is-active' : ''}
                onClick={() => setWorkCaseId('omar')}
              >
                Omar · Cedar Quay Workbook
              </button>
              <button
                type="button"
                className={workCaseId === 'marian' ? 'is-active' : ''}
                onClick={() => setWorkCaseId('marian')}
              >
                Marian · Dubai Dispatch Queue
              </button>
            </div>
            <button
              type="button"
              className="mini-control"
              onClick={() =>
                setWorkControls({
                  reconcileDiscrepancy: true,
                  holdEscalationBoundary: true,
                  redactPersonalIdentifiers: true,
                  logAuditCallback: true,
                })
              }
            >
              Satisfy All 4 Invariants
            </button>
          </div>

          <div className="work-ledger">
            <div>
              <h3>{workCase.title}</h3>
              <p className="muted">{workCase.subtitle}</p>
            </div>
            <div className={`clr-status ${workEval.operationalStatus === 'verified-clean' ? 'is-valid' : 'is-tampered'}`}>
              <div>
                <strong>{workEval.statusLabel}</strong>
                <p>State machine grades business-state integrity rather than conversational polish alone.</p>
              </div>
              <div className="qa-card__refs">
                {workCase.evidenceIds.map((ev) => (
                  <EvidenceChip key={ev} id={ev} onInspect={onInspectEvidence} compact />
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead><tr><th>Operational Ledger Source</th><th>Observed Value</th><th>Discrepancy / Rule</th></tr></thead>
                <tbody>
                  {workCase.rawRecords.map((row) => (
                    <tr key={row.label}>
                      <td><strong>{row.label}</strong></td>
                      <td><code>{row.rawValue}</code></td>
                      <td>{row.issue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="invariant-list">
              {workEval.invariants.map((inv) => (
                <label className={`invariant-card ${inv.passed ? 'is-pass' : 'is-fail'}`} key={inv.key}>
                  <div className="invariant-card__head">
                    <input
                      type="checkbox"
                      checked={workControls[inv.key]}
                      onChange={(e) =>
                        setWorkControls((prev) => ({ ...prev, [inv.key]: e.target.checked }))
                      }
                    />
                    <strong>{inv.label}</strong>
                  </div>
                  <small>{inv.note}</small>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'options' && (
        <div className="horizon-lab__section">
          <div className="options-tree-grid">
            {STRATEGIC_COMPOUNDING_FLYWHEEL.map((fw) => (
              <article className="qa-card" key={fw.step}>
                <span className="eyebrow">{fw.step}</span>
                <h3>{fw.to}</h3>
                <p>{fw.compoundingEffect}</p>
                <small>Derived from: <code>{fw.from}</code></small>
              </article>
            ))}
          </div>

          <div className="sim-grid">
            <div className="sim-inputs">
              <h3>Staged Gate Real-Options Parameters</h3>
              <label className="field">
                <span>Gate G-09 pilot pass probability<small>{Math.round(realOpts.pilotSuccessProb * 100)}%</small></span>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={realOpts.pilotSuccessProb}
                  onChange={(e) => setRealOpts({ ...realOpts, pilotSuccessProb: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Wave W2 expansion conversion<small>{Math.round(realOpts.expansionSuccessProb * 100)}%</small></span>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={realOpts.expansionSuccessProb}
                  onChange={(e) => setRealOpts({ ...realOpts, expansionSuccessProb: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Programme template reuse rate<small>{Math.round(realOpts.templateReuseRate * 100)}% (≥70% target)</small></span>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={realOpts.templateReuseRate}
                  onChange={(e) => setRealOpts({ ...realOpts, templateReuseRate: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>K-anonymous skill-gap cluster<small>k ≥ {gapReport.kAnonymousFloor} aggregation floor</small></span>
                <select value={clusterId} onChange={(e) => setClusterId(e.target.value)}>
                  {REGIONAL_SKILL_CLUSTERS.map((c) => (
                    <option key={c.id} value={c.id}>{c.region}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="sim-results">
              <div className="kpi-head-row">
                <h3>Real-Options Valuation &amp; Workforce Signal</h3>
                <div className="demo-controls">
                  <button
                    type="button"
                    className="mini-control"
                    onClick={() =>
                      downloadFile(
                        exportHorizonDossierMarkdown(realOpts, valuation, gapReport, minted, workEval),
                        'text/markdown;charset=utf-8',
                        'apex-horizon-dossier.md',
                      )
                    }
                  >
                    Export Dossier (.md)
                  </button>
                  <button
                    type="button"
                    className="mini-control"
                    onClick={() =>
                      downloadFile(
                        exportHorizonCsv(realOpts, valuation, gapReport),
                        'text/csv;charset=utf-8',
                        'apex-horizon-strategy.csv',
                      )
                    }
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="result-grid">
                <div className="result"><span>Bounded W1 pilot outlay</span><strong>{currency(valuation.pilotOutlayUsd)}</strong></div>
                <div className="result"><span>Staged E[NPV] (with G-09)</span><strong>{currency(valuation.stagedExpectedNpvUsd)}</strong></div>
                <div className="result"><span>G-09 Kill-Switch Option Value</span><strong>{currency(valuation.killSwitchOptionValueUsd)}</strong></div>
                <div className="result"><span>Template Reuse Cost Savings</span><strong>{valuation.marginalOnboardingSavingsPct}% ({currency(valuation.reuseAnnualCostSavedUsd)})</strong></div>
              </div>

              <p className="muted">{gapReport.kAnonymousNote}</p>

              <div className="skill-gap-bars">
                {gapReport.rows.map((r) => (
                  <div className="skill-gap-row" key={r.domainId}>
                    <div className="sims-need__top">
                      <span>{r.domainName}</span>
                      <strong>Demand {r.demandIndex} · Pre {r.preIndex} → Sim {r.postSimulatedIndex} (Gap {r.residualGap})</strong>
                    </div>
                    <div className="sims-need__track">
                      <div className="sims-need__fill is-good" style={{ width: `${r.postSimulatedIndex}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
