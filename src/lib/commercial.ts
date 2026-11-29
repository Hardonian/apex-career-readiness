export interface CommercialInputs {
  institutions: number;
  eligiblePerInstitution: number;
  adoptionRate: number;
  activeRate: number;
  revenuePerActiveLearner: number;
  licensePerInstitution: number;
  partnerRevenueShare: number;
  implementationPerInstitution: number;
  supportPerActiveLearner: number;
  localizationCost: number;
  infrastructureCost: number;
  renewalRate: number;
  manualReviewMinutes: number;
  assistedReviewMinutes: number;
}

export interface CommercialResult {
  eligibleLearners: number;
  adoptedLearners: number;
  activeLearners: number;
  learnerRevenue: number;
  licenseRevenue: number;
  grossRevenue: number;
  partnerRevenue: number;
  netRevenue: number;
  implementationCost: number;
  supportCost: number;
  totalCost: number;
  contributionMargin: number;
  marginPct: number;
  pilotCost: number;
  costPerActiveLearner: number | null;
  breakEvenInstitutions: number | null;
  yearTwoNetRevenue: number;
  manualFacultyHours: number;
  assistedFacultyHours: number;
  facultyHoursSaved: number;
}

const clampRate = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const nonNeg = (n: number): number => (Number.isFinite(n) ? Math.max(0, n) : 0);

export function calculate(input: CommercialInputs): CommercialResult {
  const institutions = nonNeg(input.institutions);
  const eligiblePerInstitution = nonNeg(input.eligiblePerInstitution);
  const adoption = clampRate(input.adoptionRate);
  const active = clampRate(input.activeRate);
  const revenuePerActiveLearner = nonNeg(input.revenuePerActiveLearner);
  const licensePerInstitution = nonNeg(input.licensePerInstitution);
  const share = clampRate(input.partnerRevenueShare);
  const implementationPerInstitution = nonNeg(input.implementationPerInstitution);
  const supportPerActiveLearner = nonNeg(input.supportPerActiveLearner);
  const localizationCost = nonNeg(input.localizationCost);
  const infrastructureCost = nonNeg(input.infrastructureCost);
  const renewal = clampRate(input.renewalRate);
  const manualReviewMinutes = nonNeg(input.manualReviewMinutes);
  const assistedReviewMinutes = nonNeg(input.assistedReviewMinutes);

  const eligibleLearners = institutions * eligiblePerInstitution;
  const adoptedLearners = eligibleLearners * adoption;
  const activeLearners = adoptedLearners * active;

  const learnerRevenue = activeLearners * revenuePerActiveLearner;
  const licenseRevenue = institutions * licensePerInstitution;
  const grossRevenue = learnerRevenue + licenseRevenue;
  const partnerRevenue = grossRevenue * share;
  const netRevenue = grossRevenue - partnerRevenue;

  const implementationCost = institutions * implementationPerInstitution;
  const supportCost = activeLearners * supportPerActiveLearner;
  const totalCost = implementationCost + supportCost + localizationCost + infrastructureCost;

  const contributionMargin = netRevenue - totalCost;
  const marginPct = grossRevenue > 0 ? contributionMargin / grossRevenue : 0;

  const singleInstitutionActive = eligiblePerInstitution * adoption * active;
  const pilotCost = implementationPerInstitution + singleInstitutionActive * supportPerActiveLearner + localizationCost;
  const costPerActiveLearner = activeLearners > 0 ? totalCost / activeLearners : null;

  const perInstitutionNet =
    eligiblePerInstitution * adoption * active * revenuePerActiveLearner * (1 - share) +
    licensePerInstitution * (1 - share);
  const perInstitutionCost =
    eligiblePerInstitution * adoption * active * supportPerActiveLearner +
    implementationPerInstitution;
  const contributionPerInstitution = perInstitutionNet - perInstitutionCost;
  const fixedCost = localizationCost + infrastructureCost;
  const breakEvenInstitutions =
    contributionPerInstitution > 0 ? Math.ceil(fixedCost / contributionPerInstitution) : null;

  const manualFacultyHours = (activeLearners * manualReviewMinutes) / 60;
  const assistedFacultyHours = (activeLearners * assistedReviewMinutes) / 60;
  const facultyHoursSaved = manualFacultyHours - assistedFacultyHours;

  return {
    eligibleLearners,
    adoptedLearners,
    activeLearners,
    learnerRevenue,
    licenseRevenue,
    grossRevenue,
    partnerRevenue,
    netRevenue,
    implementationCost,
    supportCost,
    totalCost,
    contributionMargin,
    marginPct,
    pilotCost,
    costPerActiveLearner,
    breakEvenInstitutions,
    yearTwoNetRevenue: netRevenue * renewal,
    manualFacultyHours,
    assistedFacultyHours,
    facultyHoursSaved,
  };
}

export const ASSUMPTION_NOTE =
  'All inputs are editable assumptions, not verified market research. No commercial term in the source materials is confirmed.';

export const UNRESOLVED_TERMS = [
  'Confirmed eligible learner population at HCT',
  'Agreed revenue per active learner',
  'Platform licence structure and fee',
  'Partner revenue share',
  'Implementation, support, localisation and infrastructure costs',
  'Renewal behaviour and expansion assumptions',
];

export const BASE_INPUTS: CommercialInputs = {
  institutions: 1,
  eligiblePerInstitution: 0,
  adoptionRate: 0,
  activeRate: 0,
  revenuePerActiveLearner: 0,
  licensePerInstitution: 0,
  partnerRevenueShare: 0,
  implementationPerInstitution: 0,
  supportPerActiveLearner: 0,
  localizationCost: 0,
  infrastructureCost: 0,
  renewalRate: 0,
  manualReviewMinutes: 0,
  assistedReviewMinutes: 0,
};

export type ScenarioId = 'conservative' | 'base' | 'expansion';

/**
 * Scenario sets are illustrative parameter sets supplied for modelling only.
 * They are NOT market data, not quotes, and not institutional commitments.
 */
export const SCENARIOS: Record<ScenarioId, CommercialInputs> = {
  conservative: {
    institutions: 1, eligiblePerInstitution: 120, adoptionRate: 0.10, activeRate: 0.50,
    revenuePerActiveLearner: 40, licensePerInstitution: 5000, partnerRevenueShare: 0.20,
    implementationPerInstitution: 8000, supportPerActiveLearner: 8,
    localizationCost: 3000, infrastructureCost: 2000, renewalRate: 0.40,
    manualReviewMinutes: 25, assistedReviewMinutes: 17.5,
  },
  base: {
    institutions: 3, eligiblePerInstitution: 240, adoptionRate: 0.20, activeRate: 0.65,
    revenuePerActiveLearner: 60, licensePerInstitution: 9000, partnerRevenueShare: 0.25,
    implementationPerInstitution: 10000, supportPerActiveLearner: 10,
    localizationCost: 6000, infrastructureCost: 5000, renewalRate: 0.65,
    manualReviewMinutes: 25, assistedReviewMinutes: 17.5,
  },
  expansion: {
    institutions: 10, eligiblePerInstitution: 400, adoptionRate: 0.35, activeRate: 0.75,
    revenuePerActiveLearner: 80, licensePerInstitution: 14000, partnerRevenueShare: 0.30,
    implementationPerInstitution: 12000, supportPerActiveLearner: 12,
    localizationCost: 15000, infrastructureCost: 12000, renewalRate: 0.80,
    manualReviewMinutes: 25, assistedReviewMinutes: 17.5,
  },
};

export function matchesScenario(inputs: CommercialInputs, target: CommercialInputs): boolean {
  return (Object.keys(target) as (keyof CommercialInputs)[]).every((k) => inputs[k] === target[k]);
}

export function detectScenario(inputs: CommercialInputs): ScenarioId | 'unresolved' | 'custom' {
  if (matchesScenario(inputs, BASE_INPUTS)) return 'unresolved';
  for (const id of Object.keys(SCENARIOS) as ScenarioId[]) {
    if (matchesScenario(inputs, SCENARIOS[id])) return id;
  }
  return 'custom';
}

export const FORMULAS: { label: string; expression: string }[] = [
  { label: 'Eligible learners', expression: 'institutions × eligible_per_institution' },
  { label: 'Adopted learners', expression: 'eligible × adoption_rate' },
  { label: 'Active learners', expression: 'adopted × active_rate' },
  { label: 'Learner revenue', expression: 'active × revenue_per_active_learner' },
  { label: 'Licence revenue', expression: 'institutions × licence_per_institution' },
  { label: 'Gross revenue', expression: 'learner_revenue + licence_revenue' },
  { label: 'Partner revenue', expression: 'gross_revenue × partner_revenue_share' },
  { label: 'Net revenue', expression: 'gross_revenue − partner_revenue' },
  { label: 'Total cost', expression: 'implementation + support + localisation + infrastructure' },
  { label: 'Contribution margin', expression: 'net_revenue − total_cost' },
  { label: 'Cost per active learner', expression: 'total_cost ÷ active_learners' },
  { label: 'Pilot cost (1 institution)', expression: 'implementation_per_institution + (eligible_per_institution × adoption_rate × active_rate × support_per_active_learner) + localisation' },
  { label: 'Break-even institutions', expression: 'fixed_cost ÷ (net_revenue_per_institution − cost_per_institution), rounded up' },
  { label: 'Faculty review hours saved', expression: 'active_learners × (manual_review_min − assisted_review_min) ÷ 60' },
];

export function exportCommercialCsv(inputs: CommercialInputs, result: CommercialResult): string {
  const quote = (v: unknown) => {
    let s = v == null ? '' : String(v);
    if (/^[\s\uFEFF]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows: unknown[][] = [
    ['Section', 'Metric', 'Value', 'Note'],
    ['Disclaimer', 'Assumption status', 'Editable model only', ASSUMPTION_NOTE],
    ...Object.entries(inputs).map(([k, v]) => ['Input', k, v, 'User-editable assumption']),
    ['Output', 'Eligible learners', result.eligibleLearners, ''],
    ['Output', 'Adopted learners', result.adoptedLearners, ''],
    ['Output', 'Active learners', result.activeLearners, ''],
    ['Output', 'Gross revenue ($)', result.grossRevenue.toFixed(2), ''],
    ['Output', 'Net revenue ($)', result.netRevenue.toFixed(2), ''],
    ['Output', 'Total cost ($)', result.totalCost.toFixed(2), ''],
    ['Output', 'Contribution margin ($)', result.contributionMargin.toFixed(2), ''],
    ['Output', 'Pilot cost 1 institution ($)', result.pilotCost.toFixed(2), ''],
    ['Output', 'Break-even institutions', result.breakEvenInstitutions ?? 'not reached', ''],
    ['Output', 'Manual faculty review (hours)', result.manualFacultyHours.toFixed(1), ''],
    ['Output', 'Assisted faculty review (hours)', result.assistedFacultyHours.toFixed(1), ''],
    ['Output', 'Faculty hours saved (hours)', result.facultyHoursSaved.toFixed(1), ''],
  ];
  return '\uFEFF' + rows.map((r) => r.map(quote).join(',')).join('\r\n') + '\r\n';
}
