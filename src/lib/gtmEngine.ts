import {
  GTM_PACKAGES,
  INFRA_ENVIRONMENTS,
  type GtmPackageId,
  type InfraEnvId,
} from '../content/infraDesignGtm';
import { calculate, type CommercialInputs } from './commercial';

export interface InfraEnvelopeEstimate {
  envId: InfraEnvId;
  activeLearners: number;
  monthlyUsd: number;
  annualUsd: number;
  perLearnerAnnualUsd: number;
  breakdown: {
    computeUsd: number;
    storageUsd: number;
    networkSecurityUsd: number;
    observabilityUsd: number;
  };
}

export function estimateInfraEnvelope(activeLearners: number, envId: InfraEnvId): InfraEnvelopeEstimate {
  const safeLearners = Math.max(0, Number.isFinite(activeLearners) ? Math.round(activeLearners) : 0);
  const env = INFRA_ENVIRONMENTS.find((e) => e.id === envId) ?? INFRA_ENVIRONMENTS[0];

  if (env.monthlyBaseUsd === 0 && env.monthlyPerLearnerUsd === 0) {
    return {
      envId: env.id,
      activeLearners: safeLearners,
      monthlyUsd: 0,
      annualUsd: 0,
      perLearnerAnnualUsd: 0,
      breakdown: { computeUsd: 0, storageUsd: 0, networkSecurityUsd: 0, observabilityUsd: 0 },
    };
  }

  const monthlyUsd = Number((env.monthlyBaseUsd + safeLearners * env.monthlyPerLearnerUsd).toFixed(2));
  const annualUsd = Math.round(monthlyUsd * 12);
  const perLearnerAnnualUsd = safeLearners > 0 ? Number((annualUsd / safeLearners).toFixed(2)) : 0;

  return {
    envId: env.id,
    activeLearners: safeLearners,
    monthlyUsd,
    annualUsd,
    perLearnerAnnualUsd,
    breakdown: {
      computeUsd: Math.round(annualUsd * 0.42),
      storageUsd: Math.round(annualUsd * 0.24),
      networkSecurityUsd: Math.round(annualUsd * 0.20),
      observabilityUsd: Math.max(0, annualUsd - Math.round(annualUsd * 0.42) - Math.round(annualUsd * 0.24) - Math.round(annualUsd * 0.20)),
    },
  };
}

export interface GtmFunnelInputs {
  targetInstitutions: number;
  discoveryRate: number;
  pilotConversionRate: number;
  expansionConversionRate: number;
  salesCycleMonths: number;
  packageId: GtmPackageId;
}

export const DEFAULT_GTM_FUNNEL: GtmFunnelInputs = {
  targetInstitutions: 18,
  discoveryRate: 0.55,
  pilotConversionRate: 0.40,
  expansionConversionRate: 0.75,
  salesCycleMonths: 5,
  packageId: 'campus-licence',
};

export interface GtmYearlyProjection {
  year: 'Y1' | 'Y2' | 'Y3';
  institutions: number;
  activeLearners: number;
  grossRevenueUsd: number;
  netRevenueUsd: number;
  totalCostUsd: number;
  contributionUsd: number;
  facultyHoursSaved: number;
}

export interface GtmRolloutProjection {
  qualifiedInstitutions: number;
  pilotInstitutions: number;
  years: GtmYearlyProjection[];
  threeYearGrossRevenueUsd: number;
  threeYearNetRevenueUsd: number;
  threeYearContributionUsd: number;
  threeYearFacultyHoursSaved: number;
  paybackMonths: number | null;
}

const clampRate = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const nonNeg = (n: number): number => (Number.isFinite(n) ? Math.max(0, n) : 0);

export function simulateGtmRollout(
  funnel: GtmFunnelInputs,
  commercial: CommercialInputs,
): GtmRolloutProjection {
  const targets = nonNeg(funnel.targetInstitutions);
  const qualifiedInstitutions = Math.max(0, Math.round(targets * clampRate(funnel.discoveryRate)));
  const pilotInstitutions = Math.max(0, Math.round(qualifiedInstitutions * clampRate(funnel.pilotConversionRate)));
  const y1Inst = Math.max(1, Math.round(commercial.institutions || 1));
  const y2Inst = Math.max(y1Inst, Math.round(y1Inst + pilotInstitutions * clampRate(funnel.expansionConversionRate)));
  const y3Inst = Math.max(y2Inst, Math.round(y2Inst + pilotInstitutions * clampRate(funnel.expansionConversionRate) * 1.25));

  const counts: ['Y1' | 'Y2' | 'Y3', number][] = [
    ['Y1', y1Inst],
    ['Y2', y2Inst],
    ['Y3', y3Inst],
  ];

  const years: GtmYearlyProjection[] = counts.map(([year, institutions]) => {
    const res = calculate({ ...commercial, institutions });
    return {
      year,
      institutions,
      activeLearners: Math.round(res.activeLearners),
      grossRevenueUsd: Math.round(res.grossRevenue),
      netRevenueUsd: Math.round(res.netRevenue),
      totalCostUsd: Math.round(res.totalCost),
      contributionUsd: Math.round(res.contributionMargin),
      facultyHoursSaved: Number(res.facultyHoursSaved.toFixed(1)),
    };
  });

  const threeYearGrossRevenueUsd = years.reduce((s, y) => s + y.grossRevenueUsd, 0);
  const threeYearNetRevenueUsd = years.reduce((s, y) => s + y.netRevenueUsd, 0);
  const threeYearContributionUsd = years.reduce((s, y) => s + y.contributionUsd, 0);
  const threeYearFacultyHoursSaved = Number(years.reduce((s, y) => s + y.facultyHoursSaved, 0).toFixed(1));

  // Payback period estimate across Y1 net recurring margin vs initial implementation + localization
  const y1 = years[0];
  const monthlyMargin = y1.netRevenueUsd > 0
    ? (y1.netRevenueUsd - (commercial.supportPerActiveLearner * y1.activeLearners + commercial.infrastructureCost)) / 12
    : 0;
  const upfrontOutlay =
    commercial.implementationPerInstitution * y1.institutions + commercial.localizationCost;
  const paybackMonths =
    monthlyMargin > 0 ? Number(Math.max(1, upfrontOutlay / monthlyMargin).toFixed(1)) : null;

  return {
    qualifiedInstitutions,
    pilotInstitutions,
    years,
    threeYearGrossRevenueUsd,
    threeYearNetRevenueUsd,
    threeYearContributionUsd,
    threeYearFacultyHoursSaved,
    paybackMonths,
  };
}

export function packageToCommercialInputs(
  packageId: GtmPackageId,
  base: CommercialInputs,
): CommercialInputs {
  const pkg = GTM_PACKAGES.find((p) => p.id === packageId) ?? GTM_PACKAGES[1];
  const infra = estimateInfraEnvelope(
    Math.round(pkg.institutions * pkg.eligiblePerInstitution * pkg.adoptionRate * pkg.activeRate),
    packageId === 'pilot-pack' ? 'lti-staging' : 'uae-sovereign-prod',
  );
  return {
    ...base,
    institutions: pkg.institutions,
    eligiblePerInstitution: pkg.eligiblePerInstitution,
    adoptionRate: pkg.adoptionRate,
    activeRate: pkg.activeRate,
    revenuePerActiveLearner: pkg.revenuePerActiveLearner,
    licensePerInstitution: pkg.licensePerInstitution,
    partnerRevenueShare: pkg.partnerRevenueShare,
    implementationPerInstitution: pkg.implementationPerInstitution,
    supportPerActiveLearner: pkg.supportPerActiveLearner,
    localizationCost: pkg.localizationCost,
    infrastructureCost: infra.annualUsd,
    renewalRate: pkg.renewalRate,
  };
}

function csvSafeCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  if (/^[\s\uFEFF]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportGtmCsv(
  funnel: GtmFunnelInputs,
  commercial: CommercialInputs,
  rollout: GtmRolloutProjection,
): string {
  const rows: unknown[][] = [
    ['Section', 'Item', 'Value', 'Notes'],
    ['Disclaimer', 'Status', 'Illustrative Planning Model Only', 'Gated on G-01..G-09 institutional approvals'],
    ['Funnel', 'Target institutions', funnel.targetInstitutions, `Discovery rate ${funnel.discoveryRate}`],
    ['Funnel', 'Qualified pipeline', rollout.qualifiedInstitutions, `Pilot conversion ${funnel.pilotConversionRate}`],
    ['Funnel', 'Pilot cohorts', rollout.pilotInstitutions, `Expansion rate ${funnel.expansionConversionRate}`],
    ['Funnel', 'Package tier', funnel.packageId, `Sales cycle ${funnel.salesCycleMonths} months`],
    ['Commercial', 'Infrastructure cost ($/yr)', commercial.infrastructureCost, 'Synced FinOps assumption'],
    ...rollout.years.map((y) => [
      `Rollout ${y.year}`,
      `${y.institutions} inst / ${y.activeLearners} learners`,
      `Net $${y.netRevenueUsd}`,
      `Contribution $${y.contributionUsd} · ${y.facultyHoursSaved}h faculty saved`,
    ]),
    ['3-Year Total', 'Net revenue ($)', rollout.threeYearNetRevenueUsd, `Gross $${rollout.threeYearGrossRevenueUsd}`],
    ['3-Year Total', 'Contribution margin ($)', rollout.threeYearContributionUsd, `Payback ${rollout.paybackMonths ?? 'not reached'} months`],
  ];
  return `\uFEFF${rows.map((r) => r.map(csvSafeCell).join(',')).join('\r\n')}\r\n`;
}

export function exportGtmBriefMarkdown(
  funnel: GtmFunnelInputs,
  commercial: CommercialInputs,
  rollout: GtmRolloutProjection,
): string {
  const lines = [
    '# Project APEX · GTM & Rollout Planning Brief (Illustrative)',
    '',
    '> **Boundary Notice:** Editable planning model only. Zero commercial terms or institutional commitments are asserted while Gates `G-01`–`G-09` remain `0 / 9` verified.',
    '',
    `- **Package preset:** \`${funnel.packageId}\``,
    `- **Pipeline funnel:** ${funnel.targetInstitutions} target → ${rollout.qualifiedInstitutions} qualified → ${rollout.pilotInstitutions} pilots (${funnel.salesCycleMonths} mo cycle)`,
    `- **Annual Infra assumption:** $${commercial.infrastructureCost.toLocaleString()}`,
    `- **Estimated upfront payback:** ${rollout.paybackMonths !== null ? `${rollout.paybackMonths} months` : 'not reached at current inputs'}`,
    '',
    '| Horizon | Institutions | Active Learners | Gross ($) | Net ($) | Contribution ($) | Faculty Hours Saved |',
    '|---|---:|---:|---:|---:|---:|---:|',
    ...rollout.years.map(
      (y) =>
        `| ${y.year} | ${y.institutions} | ${y.activeLearners} | $${y.grossRevenueUsd.toLocaleString()} | $${y.netRevenueUsd.toLocaleString()} | $${y.contributionUsd.toLocaleString()} | ${y.facultyHoursSaved} h |`,
    ),
    '',
    `**3-Year Net Revenue:** $${rollout.threeYearNetRevenueUsd.toLocaleString()} · **3-Year Contribution:** $${rollout.threeYearContributionUsd.toLocaleString()} · **3-Year Faculty Hours Saved:** ${rollout.threeYearFacultyHoursSaved} h`,
  ];
  return `${lines.join('\n')}\n`;
}
