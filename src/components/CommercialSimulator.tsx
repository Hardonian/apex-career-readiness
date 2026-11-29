import { calculate, ASSUMPTION_NOTE, UNRESOLVED_TERMS, FORMULAS, SCENARIOS, type CommercialInputs, type ScenarioId } from '../lib/commercial';
import { currency, percent, number } from '../lib/format';

type Field = { key: keyof CommercialInputs; label: string; hint: string };

const FIELDS: Field[] = [
  { key: 'institutions', label: 'Participating institutions', hint: 'Count, not a commitment' },
  { key: 'eligiblePerInstitution', label: 'Eligible learners per institution', hint: 'Unconfirmed at HCT' },
  { key: 'adoptionRate', label: 'Adoption rate', hint: '0–1' },
  { key: 'activeRate', label: 'Active participation', hint: '0–1 of adopted' },
  { key: 'revenuePerActiveLearner', label: 'Revenue per active learner', hint: 'Annual, term unagreed' },
  { key: 'licensePerInstitution', label: 'Licence per institution', hint: 'Annual, structure unagreed' },
  { key: 'partnerRevenueShare', label: 'Partner revenue share', hint: '0–1 of gross' },
  { key: 'implementationPerInstitution', label: 'Implementation cost / institution', hint: 'One-time' },
  { key: 'supportPerActiveLearner', label: 'Support cost / active learner', hint: 'Annual' },
  { key: 'localizationCost', label: 'Localisation cost', hint: 'Fixed annual' },
  { key: 'infrastructureCost', label: 'Infrastructure cost', hint: 'Fixed annual' },
  { key: 'renewalRate', label: 'Renewal rate', hint: '0–1, assumption only' },
];

const RATE_FIELDS = new Set<keyof CommercialInputs>(['adoptionRate', 'activeRate', 'partnerRevenueShare', 'renewalRate']);

export function CommercialSimulator({
  inputs, scenario, onInputs, onScenario,
}: {
  inputs: CommercialInputs;
  scenario: ScenarioId;
  onInputs: (i: CommercialInputs) => void;
  onScenario: (s: ScenarioId) => void;
}) {
  const r = calculate(inputs);

  const results = [
    { label: 'Eligible learners', value: number(r.eligibleLearners) },
    { label: 'Active learners', value: number(r.activeLearners) },
    { label: 'Learner revenue', value: currency(r.learnerRevenue) },
    { label: 'Licence revenue', value: currency(r.licenseRevenue) },
    { label: 'Gross revenue', value: currency(r.grossRevenue) },
    { label: 'Partner revenue', value: currency(r.partnerRevenue) },
    { label: 'Net revenue', value: currency(r.netRevenue) },
    { label: 'Total cost', value: currency(r.totalCost) },
    { label: 'Contribution margin', value: currency(r.contributionMargin) },
    { label: 'Margin %', value: percent(r.marginPct) },
    { label: 'Cost / active learner', value: r.costPerActiveLearner === null ? 'n/a' : currency(r.costPerActiveLearner) },
    { label: 'Break-even institutions', value: r.breakEvenInstitutions === null ? 'not reached at these inputs' : String(r.breakEvenInstitutions) },
    { label: 'Pilot cost (1 institution)', value: currency(r.pilotCost) },
    { label: 'Year-two net at renewal', value: currency(r.yearTwoNetRevenue) },
  ];

  return (
    <section className="work-panel" id="commercial">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Functional model · every input editable</span>
          <h2>Commercial opportunity simulator</h2>
        </div>
        <div className="scenario-tabs" role="group" aria-label="Scenario">
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((s) => (
            <button key={s} className={scenario === s ? 'is-active' : ''} onClick={() => onScenario(s)}>{s}</button>
          ))}
        </div>
      </div>
      <p className="assumption-note"><strong>Assumption, not research.</strong> {ASSUMPTION_NOTE}</p>

      <div className="sim-grid">
        <div className="sim-inputs">
          <h3>Inputs</h3>
          {FIELDS.map((f) => (
            <label className="field" key={f.key}>
              <span>{f.label}<small>{f.hint}</small></span>
              {RATE_FIELDS.has(f.key) ? (
                <input
                  type="number" min="0" max="1" step="0.01"
                  value={inputs[f.key]}
                  onChange={(e) => onInputs({ ...inputs, [f.key]: Number(e.target.value) })}
                />
              ) : (
                <input
                  type="number" min="0" step="100"
                  value={inputs[f.key]}
                  onChange={(e) => onInputs({ ...inputs, [f.key]: Number(e.target.value) })}
                />
              )}
            </label>
          ))}
        </div>
        <div className="sim-results">
          <h3>Calculated output</h3>
          <div className="result-grid">
            {results.map((x) => (
              <div className="result" key={x.label}>
                <span>{x.label}</span>
                <strong className={x.label === 'Contribution margin' && r.contributionMargin < 0 ? 'negative' : ''}>{x.value}</strong>
              </div>
            ))}
          </div>
          <details className="disclosure">
            <summary>Formulas and assumptions</summary>
            <ul>{FORMULAS.map((f) => <li key={f.label}><strong>{f.label}</strong> = <code>{f.expression}</code></li>)}</ul>
          </details>
          <div className="unresolved">
            <h3>Unresolved commercial terms</h3>
            <p>These remain visibly unresolved until supplied by the parties. The model does not invent values for them.</p>
            <ul>{UNRESOLVED_TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
