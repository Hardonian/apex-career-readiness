import {
  BASE_INPUTS,
  FORMULAS,
  SCENARIOS,
  ASSUMPTION_NOTE,
  UNRESOLVED_TERMS,
  calculate,
  detectScenario,
  exportCommercialCsv,
  type CommercialInputs,
  type ScenarioId,
} from '../lib/commercial';
import { currency, percent, number } from '../lib/format';

type Field = {
  key: keyof CommercialInputs;
  label: string;
  hint: string;
  step: number;
  max?: number;
};

const FIELDS: Field[] = [
  { key: 'institutions', label: 'Participating institutions', hint: 'Count, not a commitment', step: 1 },
  { key: 'eligiblePerInstitution', label: 'Eligible learners per institution', hint: 'Unconfirmed at HCT', step: 10 },
  { key: 'adoptionRate', label: 'Adoption rate', hint: '0–1', step: 0.01, max: 1 },
  { key: 'activeRate', label: 'Active participation', hint: '0–1 of adopted', step: 0.01, max: 1 },
  { key: 'revenuePerActiveLearner', label: 'Revenue per active learner', hint: 'Annual, term unagreed', step: 1 },
  { key: 'licensePerInstitution', label: 'Licence per institution', hint: 'Annual, structure unagreed', step: 500 },
  { key: 'partnerRevenueShare', label: 'Partner revenue share', hint: '0–1 of gross', step: 0.01, max: 1 },
  { key: 'implementationPerInstitution', label: 'Implementation cost / institution', hint: 'One-time', step: 500 },
  { key: 'supportPerActiveLearner', label: 'Support cost / active learner', hint: 'Annual', step: 1 },
  { key: 'localizationCost', label: 'Localisation cost', hint: 'Fixed annual', step: 500 },
  { key: 'infrastructureCost', label: 'Infrastructure cost', hint: 'Fixed annual', step: 500 },
  { key: 'renewalRate', label: 'Renewal rate', hint: '0–1, assumption only', step: 0.01, max: 1 },
  { key: 'manualReviewMinutes', label: 'Manual faculty review (min)', hint: 'Baseline minutes / learner', step: 0.5 },
  { key: 'assistedReviewMinutes', label: 'Assisted faculty review (min)', hint: 'Pilot target minutes / learner', step: 0.5 },
];

export function CommercialSimulator({
  inputs, onInputs, onScenario,
}: {
  inputs: CommercialInputs;
  scenario: ScenarioId;
  onInputs: (i: CommercialInputs) => void;
  onScenario: (s: ScenarioId) => void;
}) {
  const r = calculate(inputs);
  const activePreset = detectScenario(inputs);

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
    { label: 'Manual faculty review', value: `${number(r.manualFacultyHours)} h` },
    { label: 'Assisted faculty review', value: `${number(r.assistedFacultyHours)} h` },
    { label: 'Faculty time delta', value: `${r.facultyHoursSaved >= 0 ? '' : '-'}${number(Math.abs(r.facultyHoursSaved))} h saved` },
  ];

  const handleDownloadCsv = () => {
    const csv = exportCommercialCsv(inputs, r);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-commercial-${activePreset}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleFieldChange = (key: keyof CommercialInputs, rawValue: string) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    const safe = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    onInputs({ ...inputs, [key]: safe });
  };

  return (
    <section className="work-panel" id="commercial">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Functional model · every input editable</span>
          <h2>Commercial opportunity simulator</h2>
        </div>
        <div className="sim-presets">
          {activePreset === 'custom' && <span className="custom-tag">Custom inputs</span>}
          <div className="scenario-tabs" role="group" aria-label="Scenario">
            <button
              type="button"
              className={activePreset === 'unresolved' ? 'is-active' : ''}
              onClick={() => onInputs({ ...BASE_INPUTS })}
              title="Reset to unresolved zero baseline"
            >
              unresolved (0)
            </button>
            {(Object.keys(SCENARIOS) as ScenarioId[]).map((s) => (
              <button type="button" key={s} className={activePreset === s ? 'is-active' : ''} onClick={() => onScenario(s)}>{s}</button>
            ))}
          </div>
          <button type="button" className="mini-control" onClick={handleDownloadCsv}>Download CSV</button>
        </div>
      </div>
      <p className="assumption-note"><strong>Assumption, not research.</strong> {ASSUMPTION_NOTE}</p>

      <div className="sim-grid">
        <div className="sim-inputs">
          <h3>Inputs</h3>
          {FIELDS.map((f) => (
            <label className="field" key={f.key}>
              <span>{f.label}<small>{f.hint}</small></span>
              <input
                type="number"
                min="0"
                max={f.max}
                step={f.step}
                value={inputs[f.key]}
                onChange={(e) => handleFieldChange(f.key, e.target.value)}
              />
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
