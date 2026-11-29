import { useState } from 'react';
import { DESIGN_SYSTEM_SPEC, INFRA_ENVIRONMENTS, type InfraEnvId } from '../content/infraDesignGtm';
import { estimateInfraEnvelope } from '../lib/gtmEngine';
import { currency } from '../lib/format';
import { EvidenceBadge } from './EvidenceBadge';

interface Props {
  theme: 'dark' | 'light';
  initialLearners: number;
  onToggleTheme: () => void;
  onApplyInfraCost?: (annualUsd: number) => void;
}

export function InfraBlueprintPanel({
  theme,
  initialLearners,
  onToggleTheme,
  onApplyInfraCost,
}: Props) {
  const [selectedEnv, setSelectedEnv] = useState<InfraEnvId>('lti-staging');
  const [cohortLearners, setCohortLearners] = useState<number>(
    Math.max(50, Math.min(5000, Math.round(initialLearners || 250))),
  );
  const [appliedNote, setAppliedNote] = useState('');

  const env = INFRA_ENVIRONMENTS.find((e) => e.id === selectedEnv) ?? INFRA_ENVIRONMENTS[0];
  const finops = estimateInfraEnvelope(cohortLearners, selectedEnv);

  const handleApplyToModel = () => {
    onApplyInfraCost?.(finops.annualUsd);
    setAppliedNote(`Applied ${currency(finops.annualUsd)}/yr (${env.name}) to Commercial Simulator inputs.`);
  };

  return (
    <>
      <section className="work-panel infra-panel" id="infra-blueprint">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">Infrastructure architecture · 3 topologies · FinOps sizing</span>
            <h2>Hosting, identity, UAE residency &amp; edge security</h2>
          </div>
          <EvidenceBadge state={env.badge} />
        </div>

        <p className="assumption-note">
          <strong>Boundary rule:</strong> The current GitHub Pages host runs zero server state and zero PII.
          Staging and UAE sovereign production topologies activate only after their named pilot gates close.
        </p>

        <div className="subnav-tabs" role="tablist" aria-label="Infrastructure environment">
          {INFRA_ENVIRONMENTS.map((e) => (
            <button
              key={e.id}
              type="button"
              role="tab"
              aria-selected={selectedEnv === e.id}
              className={selectedEnv === e.id ? 'is-active' : ''}
              onClick={() => {
                setSelectedEnv(e.id);
                setAppliedNote('');
              }}
            >
              {e.name}
            </button>
          ))}
        </div>

        <div className="infra-slo-strip">
          <div className="kpi-card">
            <span>Availability target</span>
            <strong>{env.availabilityTarget}</strong>
          </div>
          <div className="kpi-card">
            <span>Recovery time (RTO)</span>
            <strong>{env.rtoTarget}</strong>
          </div>
          <div className="kpi-card">
            <span>Recovery point (RPO)</span>
            <strong>{env.rpoTarget}</strong>
          </div>
          <div className="kpi-card">
            <span>Prerequisite gates</span>
            <strong>{env.gateDeps.length ? env.gateDeps.join(', ') : 'None (Static Live)'}</strong>
          </div>
        </div>

        <p className="muted">{env.statusNote}</p>

        <div className="plane-grid">
          {env.planes.map((plane) => (
            <article className="qa-card" key={plane.id}>
              <span className="eyebrow">{plane.id}</span>
              <h3>{plane.label}</h3>
              <p>{plane.spec}</p>
            </article>
          ))}
        </div>

        <div className="finops-bar">
          <div className="finops-bar__head">
            <div>
              <span className="eyebrow">Interactive Cloud FinOps Envelope ({env.badge})</span>
              <h3>Cohort capacity estimator · {cohortLearners} active learners</h3>
            </div>
            {onApplyInfraCost && (
              <button type="button" className="mini-control is-active" onClick={handleApplyToModel}>
                Apply {currency(finops.annualUsd)}/yr to Commercial Model →
              </button>
            )}
          </div>

          <div className="finops-controls">
            <label className="field-block">
              <span>Simulated active learners ({cohortLearners})</span>
              <input
                type="range"
                min={50}
                max={5000}
                step={25}
                value={cohortLearners}
                onChange={(e) => {
                  setCohortLearners(Number(e.target.value));
                  setAppliedNote('');
                }}
              />
            </label>
            <div className="result-grid">
              <div className="result"><span>Monthly estimate</span><strong>{currency(finops.monthlyUsd)}</strong></div>
              <div className="result"><span>Annualised total</span><strong>{currency(finops.annualUsd)}</strong></div>
              <div className="result"><span>Annual / learner</span><strong>{currency(finops.perLearnerAnnualUsd)}</strong></div>
              <div className="result"><span>Compute / DB / Sec / Obs</span><strong>{currency(finops.breakdown.computeUsd)} / {currency(finops.breakdown.storageUsd)} / {currency(finops.breakdown.networkSecurityUsd)} / {currency(finops.breakdown.observabilityUsd)}</strong></div>
            </div>
          </div>

          {appliedNote && <div className="notice">{appliedNote}</div>}

          <div className="demo-links">
            <a href="./health.json" target="_blank" rel="noreferrer">Health receipt JSON ↗</a>
            <a href="./apex-content.json" target="_blank" rel="noreferrer">Public content contract JSON ↗</a>
            <a href="./manifest.webmanifest" target="_blank" rel="noreferrer">PWA webmanifest ↗</a>
          </div>
        </div>
      </section>

      <section className="work-panel design-panel" id="design-system">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">Design system &amp; accessibility governance</span>
            <h2>Dual-theme tokens, seven semantic states &amp; print parity</h2>
          </div>
          <button type="button" className="mini-control is-active" onClick={onToggleTheme}>
            Switch to {theme === 'dark' ? 'Daylight Archival (Light)' : 'Dark Obsidian'}
          </button>
        </div>

        <p className="muted">{DESIGN_SYSTEM_SPEC.rule}</p>

        <div className="token-theme-grid">
          {DESIGN_SYSTEM_SPEC.themes.map((t) => (
            <div key={t.id} className={`qa-card${theme === t.id ? ' is-current-theme' : ''}`}>
              <div className="playbook-card__head">
                <strong>{t.name}</strong>
                <span>Contrast {t.contrastRatio}</span>
              </div>
              <div className="swatch-row">
                <span className="swatch-dot" style={{ backgroundColor: t.bg }} title={`bg ${t.bg}`} />
                <span className="swatch-dot" style={{ backgroundColor: t.surface }} title={`surface ${t.surface}`} />
                <span className="swatch-dot" style={{ backgroundColor: t.ink }} title={`ink ${t.ink}`} />
                <span className="swatch-dot" style={{ backgroundColor: t.accent }} title={`accent ${t.accent}`} />
              </div>
              <small><code>{t.bg}</code> · <code>{t.surface}</code> · <code>{t.accent}</code></small>
            </div>
          ))}
        </div>

        <div className="token-swatch-grid">
          {DESIGN_SYSTEM_SPEC.semanticStates.map((s) => (
            <div className="kpi-card" key={s.state}>
              <div className="playbook-card__head">
                <EvidenceBadge state={s.state} compact />
                <code>{s.token}</code>
              </div>
              <small>{s.meaning}</small>
            </div>
          ))}
        </div>

        <div className="qa-grid">
          <article className="qa-card">
            <h3>Accessibility &amp; Print Invariants</h3>
            <ul>
              {DESIGN_SYSTEM_SPEC.accessibilityInvariants.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article className="qa-card">
            <h3>Full Keyboard Operation Map</h3>
            <ul>
              {DESIGN_SYSTEM_SPEC.keyboardMap.map((k) => (
                <li key={k.key}><code>{k.key}</code> — {k.action}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </>
  );
}
