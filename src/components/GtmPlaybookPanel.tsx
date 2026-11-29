import { useState } from 'react';
import {
  GTM_PACKAGES,
  GTM_PERSONAS,
  GTM_RACI,
  GTM_WAVES,
  type GtmPackageId,
} from '../content/infraDesignGtm';
import type { CommercialInputs } from '../lib/commercial';
import { currency } from '../lib/format';
import {
  DEFAULT_GTM_FUNNEL,
  exportGtmBriefMarkdown,
  exportGtmCsv,
  packageToCommercialInputs,
  simulateGtmRollout,
  type GtmFunnelInputs,
} from '../lib/gtmEngine';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

interface Props {
  inputs: CommercialInputs;
  compactHorizonOnly?: boolean;
  onApplyInputs?: (next: CommercialInputs) => void;
  onInspectEvidence: (id: string) => void;
}

function triggerDownload(content: string, mime: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function GtmPlaybookPanel({
  inputs,
  compactHorizonOnly = false,
  onApplyInputs,
  onInspectEvidence,
}: Props) {
  const [tab, setTab] = useState<'waves' | 'dealdesk' | 'raci'>('waves');
  const [funnel, setFunnel] = useState<GtmFunnelInputs>(DEFAULT_GTM_FUNNEL);
  const [syncNotice, setSyncNotice] = useState('');

  const rollout = simulateGtmRollout(funnel, inputs);

  const handleSelectPackage = (pkgId: GtmPackageId) => {
    setFunnel((prev) => ({ ...prev, packageId: pkgId }));
    if (onApplyInputs) {
      const nextInputs = packageToCommercialInputs(pkgId, inputs);
      onApplyInputs(nextInputs);
      const pkgName = GTM_PACKAGES.find((p) => p.id === pkgId)?.name ?? pkgId;
      setSyncNotice(`Synced "${pkgName}" assumptions + sovereign FinOps into Commercial Simulator above.`);
    }
  };

  return (
    <section className="work-panel gtm-panel" id="gtm-playbook">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Go-to-market architecture · gated on G-01–G-09</span>
          <h2>Tri-party rollout waves, deal desk &amp; operating RACI</h2>
        </div>
        <EvidenceBadge state="proposed" />
      </div>

      <p className="assumption-note">
        <strong>Governance gate:</strong> All GTM waves, packaging presets, and 3-year projections remain illustrative planning assumptions. Live student cohorts require closure of Pilot Gates <code>G-01</code>–<code>G-09</code>.
      </p>

      {!compactHorizonOnly && (
        <div className="subnav-tabs" role="tablist" aria-label="GTM sections">
          <button type="button" role="tab" aria-selected={tab === 'waves'} className={tab === 'waves' ? 'is-active' : ''} onClick={() => setTab('waves')}>
            01 · Gate-Governed Rollout Waves (W0–W3)
          </button>
          <button type="button" role="tab" aria-selected={tab === 'dealdesk'} className={tab === 'dealdesk' ? 'is-active' : ''} onClick={() => setTab('dealdesk')}>
            02 · 3-Year Pipeline Funnel &amp; Packaging Desk
          </button>
          <button type="button" role="tab" aria-selected={tab === 'raci'} className={tab === 'raci' ? 'is-active' : ''} onClick={() => setTab('raci')}>
            03 · Tri-Party RACI &amp; Objection Playbook
          </button>
        </div>
      )}

      {(tab === 'waves' || compactHorizonOnly) && (
        <div className="wave-grid">
          {GTM_WAVES.map((w) => (
            <article className="playbook-card" key={w.id}>
              <div className="playbook-card__head">
                <strong>{w.id} · {w.window}</strong>
                <EvidenceBadge state={w.state} compact />
              </div>
              <h3>{w.phase}</h3>
              <p>{w.objective}</p>
              <small><strong>Exit:</strong> {w.exitCriteria}</small>
              <div className="qa-card__refs">
                {w.gates.map((g) => <code key={g}>{g}</code>)}
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'dealdesk' && !compactHorizonOnly && (
        <div className="gtm-dealdesk">
          <div className="intake-cards">
            {GTM_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                className={`choice-card${funnel.packageId === pkg.id ? ' is-active' : ''}`}
                onClick={() => handleSelectPackage(pkg.id)}
              >
                <div className="playbook-card__head">
                  <strong>{pkg.name}</strong>
                  <EvidenceBadge state={pkg.state} compact />
                </div>
                <span>{pkg.summary}</span>
                <small>{pkg.institutions} inst · ${pkg.revenuePerActiveLearner}/learner + ${pkg.licensePerInstitution.toLocaleString()} licence (illustrative)</small>
              </button>
            ))}
          </div>

          {syncNotice && <div className="notice">{syncNotice}</div>}

          <div className="sim-grid">
            <div className="sim-inputs">
              <h3>Pipeline Funnel Inputs</h3>
              <label className="field">
                <span>Target institutions<small>Prospective higher-ed accounts</small></span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={funnel.targetInstitutions}
                  onChange={(e) => setFunnel({ ...funnel, targetInstitutions: Math.max(1, Number(e.target.value) || 1) })}
                />
              </label>
              <label className="field">
                <span>Discovery qualify rate<small>0–1</small></span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={funnel.discoveryRate}
                  onChange={(e) => setFunnel({ ...funnel, discoveryRate: Math.min(1, Math.max(0, Number(e.target.value) || 0)) })}
                />
              </label>
              <label className="field">
                <span>Pilot conversion rate<small>0–1</small></span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={funnel.pilotConversionRate}
                  onChange={(e) => setFunnel({ ...funnel, pilotConversionRate: Math.min(1, Math.max(0, Number(e.target.value) || 0)) })}
                />
              </label>
              <label className="field">
                <span>Post-G-09 expansion rate<small>0–1</small></span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={funnel.expansionConversionRate}
                  onChange={(e) => setFunnel({ ...funnel, expansionConversionRate: Math.min(1, Math.max(0, Number(e.target.value) || 0)) })}
                />
              </label>
              <label className="field">
                <span>Sales &amp; committee cycle (months)<small>G-01..G-07 lead time</small></span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={funnel.salesCycleMonths}
                  onChange={(e) => setFunnel({ ...funnel, salesCycleMonths: Math.max(1, Number(e.target.value) || 1) })}
                />
              </label>
            </div>

            <div className="sim-results">
              <div className="kpi-head-row">
                <h3>3-Year Channel &amp; Economic Trajectory</h3>
                <div className="demo-controls">
                  <button
                    type="button"
                    className="mini-control"
                    onClick={() => triggerDownload(exportGtmCsv(funnel, inputs, rollout), 'text/csv;charset=utf-8', `apex-gtm-${funnel.packageId}.csv`)}
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    className="mini-control"
                    onClick={() => triggerDownload(exportGtmBriefMarkdown(funnel, inputs, rollout), 'text/markdown;charset=utf-8', `apex-gtm-${funnel.packageId}.md`)}
                  >
                    Export Brief (.md)
                  </button>
                </div>
              </div>

              <div className="result-grid">
                <div className="result"><span>Qualified / Pilots</span><strong>{rollout.qualifiedInstitutions} / {rollout.pilotInstitutions}</strong></div>
                <div className="result"><span>3-Yr Net Revenue</span><strong>{currency(rollout.threeYearNetRevenueUsd)}</strong></div>
                <div className="result"><span>3-Yr Contribution</span><strong>{currency(rollout.threeYearContributionUsd)}</strong></div>
                <div className="result"><span>Upfront Payback</span><strong>{rollout.paybackMonths !== null ? `${rollout.paybackMonths} mo` : 'Not reached'}</strong></div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Institutions</th>
                      <th>Active Learners</th>
                      <th>Gross</th>
                      <th>Net</th>
                      <th>Contribution</th>
                      <th>Faculty Hours Saved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rollout.years.map((y) => (
                      <tr key={y.year}>
                        <td><strong>{y.year}</strong></td>
                        <td>{y.institutions}</td>
                        <td>{y.activeLearners}</td>
                        <td>{currency(y.grossRevenueUsd)}</td>
                        <td>{currency(y.netRevenueUsd)}</td>
                        <td>{currency(y.contributionUsd)}</td>
                        <td>{y.facultyHoursSaved} h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'raci' && !compactHorizonOnly && (
        <>
          <div className="table-wrap">
            <table className="raci-table">
              <thead>
                <tr>
                  <th>Workstream</th>
                  <th>HCT</th>
                  <th>Ametros (Yuta)</th>
                  <th>McGraw Hill</th>
                  <th>Joint SecOps</th>
                  <th>Boundary Note</th>
                </tr>
              </thead>
              <tbody>
                {GTM_RACI.map((r) => (
                  <tr key={r.workstream}>
                    <td><strong>{r.workstream}</strong></td>
                    <td><code>{r.hct}</code></td>
                    <td><code>{r.ametros}</code></td>
                    <td><code>{r.mcgrawHill}</code></td>
                    <td><code>{r.jointSecOps}</code></td>
                    <td>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="qa-grid">
            {GTM_PERSONAS.map((p) => (
              <article className="qa-card" key={p.id}>
                <span className="eyebrow">{p.priority}</span>
                <h3>{p.role}</h3>
                <p><strong>Objection:</strong> “{p.objection}”</p>
                <p>{p.groundedResponse}</p>
                <div className="qa-card__refs">
                  {p.evidenceIds.map((ev) => (
                    <EvidenceChip key={ev} id={ev} onInspect={onInspectEvidence} compact />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
