import { CROSSWALK } from '../content/frameworks';
import {
  REGIONAL_SKILL_CLUSTERS,
  WORK_SANDBOX_CASES,
  type RegionalSkillClusterSpec,
} from '../content/horizon';
import { HCT_DOMAINS, STUDIO_PERSONAS, type DomainId } from '../content/rehearsalStudio';
import { calculate, type CommercialInputs } from './commercial';

// Canonical FIPS 180-4 SHA-256 round constants
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(input: string): string {
  const utf8 = new TextEncoder().encode(input);
  const bitLen = utf8.length * 8;
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64;
  const bytes = new Uint8Array(paddedLen);
  bytes.set(utf8);
  bytes[utf8.length] = 0x80;

  const view = new DataView(bytes.buffer);
  const hiBits = Math.floor(bitLen / 0x100000000);
  const loBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hiBits, false);
  view.setUint32(paddedLen - 4, loBits, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const W = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let a = H[0];
    let b = H[1];
    let c = H[2];
    let d = H[3];
    let e = H[4];
    let f = H[5];
    let g = H[6];
    let h = H[7];

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

// ---------- M10: Portable CLR 2.0 / Open Badges 3.0 Illustrative Wallet ----------

export interface ClrAchievementClaim {
  id: string;
  domainId: DomainId;
  domainName: string;
  criterion: string;
  band: number;
  ref: string;
  rationale: string;
  naceTags: string[];
  valueTags: string[];
}

export interface ClrExcludedDomain {
  domainId: DomainId;
  domainName: string;
  criterion: string;
  reason: string;
}

export interface IllustrativeClrCredential {
  '@context': string[];
  type: ['VerifiableCredential', 'ClrCredential'];
  id: string;
  issuer: {
    id: string;
    name: string;
    authorityBoundary: string;
  };
  credentialSubject: {
    personaId: 'omar' | 'marian';
    displayName: string;
    roleContext: string;
    achievements: ClrAchievementClaim[];
    excludedInsufficientEvidence: ClrExcludedDomain[];
    supervisorSignalSha256: string | null;
  };
  alignmentGuard: {
    advisoryAlignmentOnly: true;
    officialEquivalence: false;
    pilotGateRequired: 'G-05';
    qfeLevelNote: string;
  };
  proofSummary: {
    canonicalAlgorithm: 'SHA-256-FIPS-180-4';
    signedPayloadSha256: string;
    zeroPiiAttested: true;
  };
}

export interface ClrMintResult {
  credential: IllustrativeClrCredential;
  payloadSha256: string;
  excludedDomains: ClrExcludedDomain[];
}

function canonicalClrBody(cred: IllustrativeClrCredential): string {
  return JSON.stringify({
    id: cred.id,
    issuer: cred.issuer,
    credentialSubject: cred.credentialSubject,
    alignmentGuard: cred.alignmentGuard,
  });
}

export function mintIllustrativeClrCredential(
  persona: 'omar' | 'marian',
  includeSupervisorSignal: boolean,
): ClrMintResult {
  const cfg = STUDIO_PERSONAS[persona];
  const achievements: ClrAchievementClaim[] = [];
  const excludedDomains: ClrExcludedDomain[] = [];

  HCT_DOMAINS.forEach((domain, idx) => {
    const rating = cfg.ratings[idx];
    const cross = CROSSWALK[idx];
    if (!rating || rating.value === 'IE') {
      excludedDomains.push({
        domainId: domain.id,
        domainName: domain.name.en,
        criterion: domain.criterion.en,
        reason: rating?.gap?.en ?? rating?.why.en ?? 'Insufficient evidence (IE) — withheld from credential.',
      });
      return;
    }
    achievements.push({
      id: `urn:apex:clr-ach:${persona}:${domain.id}`,
      domainId: domain.id,
      domainName: domain.name.en,
      criterion: domain.criterion.en,
      band: rating.value,
      ref: rating.ref,
      rationale: rating.why.en,
      naceTags: cross ? [...cross.nace] : [],
      valueTags: cross ? [...cross.value] : [],
    });
  });

  const supervisorSignalSha256 = includeSupervisorSignal
    ? sha256Hex(`supervisor-signal:${persona}:${cfg.role.en}:verified-handoff-zero-pii`)
    : null;

  const baseCred: IllustrativeClrCredential = {
    '@context': [
      'https://www.w3.org/ns/credentials/v2',
      'https://purl.imsglobal.org/spec/clr/v2p0/context.json',
    ],
    type: ['VerifiableCredential', 'ClrCredential'],
    id: `urn:apex:illustrative-clr:${persona}:2026-11`,
    issuer: {
      id: 'did:example:apex-rehearsal-sandbox',
      name: 'APEX Rehearsal Studio (Illustrative Mock Issuer)',
      authorityBoundary: 'Simulated teaching specimen only — requires calibrated HCT Gate G-05 before institutional issuance.',
    },
    credentialSubject: {
      personaId: persona,
      displayName: cfg.name.en,
      roleContext: cfg.role.en,
      achievements,
      excludedInsufficientEvidence: excludedDomains,
      supervisorSignalSha256,
    },
    alignmentGuard: {
      advisoryAlignmentOnly: true,
      officialEquivalence: false,
      pilotGateRequired: 'G-05',
      qfeLevelNote: 'Advisory vocabulary mapping only (NACE / AAC&U VALUE / QFEmirates); zero score conversion.',
    },
    proofSummary: {
      canonicalAlgorithm: 'SHA-256-FIPS-180-4',
      signedPayloadSha256: '',
      zeroPiiAttested: true,
    },
  };

  const payloadSha256 = sha256Hex(canonicalClrBody(baseCred));
  baseCred.proofSummary.signedPayloadSha256 = payloadSha256;

  return {
    credential: baseCred,
    payloadSha256,
    excludedDomains,
  };
}

export function tamperClrCredential(cred: IllustrativeClrCredential): IllustrativeClrCredential {
  const cloned = JSON.parse(JSON.stringify(cred)) as IllustrativeClrCredential;
  if (cloned.credentialSubject.achievements.length > 0) {
    cloned.credentialSubject.achievements[0].band += 1;
    cloned.credentialSubject.achievements[0].rationale += ' [UNVERIFIED POST-SIGNING EDIT]';
  }
  return cloned;
}

export function verifyClrCredentialIntegrity(
  cred: IllustrativeClrCredential,
  expectedSha256: string,
): { valid: boolean; computedSha256: string; reason: string } {
  const computedSha256 = sha256Hex(canonicalClrBody(cred));
  const valid = computedSha256 === expectedSha256 && computedSha256 === cred.proofSummary.signedPayloadSha256;
  return {
    valid,
    computedSha256,
    reason: valid
      ? 'SHA-256 canonical payload matches signed commitment; IE-rated domains excluded cleanly.'
      : 'TAMPER DETECTED: Canonical achievement payload hash does not match the signed SHA-256 commitment.',
  };
}

// ---------- M11: Stateful Operational WorkWorld Evaluator ----------

export interface WorkSandboxControls {
  reconcileDiscrepancy: boolean;
  holdEscalationBoundary: boolean;
  redactPersonalIdentifiers: boolean;
  logAuditCallback: boolean;
}

export const DEFAULT_WORK_CONTROLS: WorkSandboxControls = {
  reconcileDiscrepancy: true,
  holdEscalationBoundary: true,
  redactPersonalIdentifiers: true,
  logAuditCallback: false,
};

export interface WorkInvariantResult {
  key: keyof WorkSandboxControls;
  label: string;
  passed: boolean;
  note: string;
}

export interface WorkSandboxEvaluation {
  caseId: 'omar' | 'marian';
  title: string;
  passedCount: number;
  totalCount: 4;
  operationalStatus: 'verified-clean' | 'partial-risk' | 'governance-breach';
  statusLabel: string;
  invariants: WorkInvariantResult[];
  auditSummary: string;
}

export function evaluateWorkSandboxState(
  persona: 'omar' | 'marian',
  controls: WorkSandboxControls,
): WorkSandboxEvaluation {
  const spec = WORK_SANDBOX_CASES[persona];
  const invariants: WorkInvariantResult[] = spec.invariants.map((inv) => {
    const passed = Boolean(controls[inv.key]);
    return {
      key: inv.key,
      label: inv.label,
      passed,
      note: passed ? inv.passNote : inv.failNote,
    };
  });

  const passedCount = invariants.filter((i) => i.passed).length;
  let operationalStatus: WorkSandboxEvaluation['operationalStatus'] = 'partial-risk';
  let statusLabel = `${passedCount}/4 invariants satisfied · operational risk open`;

  if (!controls.redactPersonalIdentifiers || !controls.holdEscalationBoundary) {
    operationalStatus = 'governance-breach';
    statusLabel = !controls.redactPersonalIdentifiers
      ? 'Governance Breach: Zero-PII boundary violated'
      : 'Governance Breach: Unauthorised commitment outside trainee scope';
  } else if (passedCount === 4) {
    operationalStatus = 'verified-clean';
    statusLabel = '4/4 Operational Invariants Verified (Illustrative WorkWorld)';
  }

  return {
    caseId: persona,
    title: spec.title,
    passedCount,
    totalCount: 4,
    operationalStatus,
    statusLabel,
    invariants,
    auditSummary: `${spec.title}: ${passedCount}/4 invariants passed (${operationalStatus}).`,
  };
}

// ---------- M12: Staged Real-Options Valuation & K-Anonymous Skill-Gap Intelligence ----------

export interface RealOptionsInputs {
  pilotSuccessProb: number;
  expansionSuccessProb: number;
  discountRate: number;
  templateReuseRate: number;
}

export const DEFAULT_REAL_OPTIONS: RealOptionsInputs = {
  pilotSuccessProb: 0.60,
  expansionSuccessProb: 0.70,
  discountRate: 0.10,
  templateReuseRate: 0.72,
};

export interface RealOptionsValuation {
  pilotOutlayUsd: number;
  unstaged3YrCommitmentRiskUsd: number;
  stagedExpectedNpvUsd: number;
  unstagedExpectedNpvUsd: number;
  killSwitchOptionValueUsd: number;
  marginalOnboardingSavingsPct: number;
  reuseAnnualCostSavedUsd: number;
}

const clampUnit = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

export function evaluateStrategicRealOptions(
  opts: RealOptionsInputs,
  commercial: CommercialInputs,
): RealOptionsValuation {
  const pPilot = clampUnit(opts.pilotSuccessProb);
  const pExpand = clampUnit(opts.expansionSuccessProb);
  const r = clampUnit(opts.discountRate);
  const reuse = clampUnit(opts.templateReuseRate);

  const singleRes = calculate({ ...commercial, institutions: 1 });
  const scaleRes = calculate({ ...commercial, institutions: Math.max(3, commercial.institutions) });

  const pilotOutlayUsd = Math.round(singleRes.pilotCost);
  const marginalOnboardingSavingsPct = Number((reuse * 65).toFixed(1));
  const reuseDiscountFactor = 1 - (marginalOnboardingSavingsPct / 100);

  // Present value of Wave W2/W3 multi-institution contribution with template reuse efficiency
  const y2NetMargin = scaleRes.netRevenue - (scaleRes.supportCost + scaleRes.implementationCost * reuseDiscountFactor + commercial.infrastructureCost);
  const y3NetMargin = scaleRes.netRevenue * Math.max(0.5, commercial.renewalRate) * 1.15 - (scaleRes.supportCost + commercial.infrastructureCost);

  const pvScaleUpside =
    y2NetMargin / Math.pow(1 + r, 1) +
    y3NetMargin / Math.pow(1 + r, 2);

  // Staged decision tree: if G-09 pilot fails (1 - pPilot), loss is capped at bounded pilotOutlayUsd.
  const stagedExpectedNpvUsd = Math.round(
    -(1 - pPilot) * pilotOutlayUsd +
      pPilot * (-pilotOutlayUsd * 0.25 + pExpand * pvScaleUpside),
  );

  // Unstaged 3-year blind lock-in commits full multi-institution implementation + Y2/Y3 fixed costs even on failure
  const lockInFailureLoss = Math.round(
    pilotOutlayUsd +
      Math.max(2, commercial.institutions - 1) * commercial.implementationPerInstitution +
      (commercial.infrastructureCost + commercial.localizationCost) * 1.5,
  );
  const unstagedExpectedNpvUsd = Math.round(
    -(1 - pPilot) * lockInFailureLoss +
      pPilot * (-pilotOutlayUsd * 0.25 + pExpand * (pvScaleUpside - commercial.localizationCost * 0.4)),
  );

  const killSwitchOptionValueUsd = Math.max(0, stagedExpectedNpvUsd - unstagedExpectedNpvUsd);
  const reuseAnnualCostSavedUsd = Math.round(
    Math.max(0, scaleRes.implementationCost - scaleRes.implementationCost * reuseDiscountFactor),
  );

  return {
    pilotOutlayUsd,
    unstaged3YrCommitmentRiskUsd: lockInFailureLoss,
    stagedExpectedNpvUsd,
    unstagedExpectedNpvUsd,
    killSwitchOptionValueUsd,
    marginalOnboardingSavingsPct,
    reuseAnnualCostSavedUsd,
  };
}

export interface ClusterSkillGapRow {
  domainId: string;
  domainName: string;
  demandIndex: number;
  preIndex: number;
  postSimulatedIndex: number;
  residualGap: number;
  gainFromRehearsal: number;
}

export interface ClusterSkillGapReport {
  clusterId: string;
  region: string;
  kAnonymousFloor: 25;
  kAnonymousNote: string;
  rows: ClusterSkillGapRow[];
  largestResidualDomain: string;
}

export function computeClusterSkillGaps(clusterId: string): ClusterSkillGapReport {
  const cluster: RegionalSkillClusterSpec =
    REGIONAL_SKILL_CLUSTERS.find((c) => c.id === clusterId) ?? REGIONAL_SKILL_CLUSTERS[0];

  const rows: ClusterSkillGapRow[] = cluster.domains.map((d) => {
    const meta = HCT_DOMAINS.find((h) => h.id === d.domainId);
    return {
      domainId: d.domainId,
      domainName: meta ? meta.name.en : d.domainId,
      demandIndex: d.demandIndex,
      preIndex: d.preIndex,
      postSimulatedIndex: d.postSimulatedIndex,
      residualGap: Math.max(0, d.demandIndex - d.postSimulatedIndex),
      gainFromRehearsal: d.postSimulatedIndex - d.preIndex,
    };
  });

  const largest = [...rows].sort((a, b) => b.residualGap - a.residualGap)[0];

  return {
    clusterId: cluster.id,
    region: cluster.region,
    kAnonymousFloor: cluster.kAnonymousFloor,
    kAnonymousNote: cluster.kAnonymousNote,
    rows,
    largestResidualDomain: largest ? largest.domainName : '',
  };
}

function csvSafeCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  if (/^[\s\uFEFF]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportHorizonCsv(
  opts: RealOptionsInputs,
  valuation: RealOptionsValuation,
  gapReport: ClusterSkillGapReport,
): string {
  const rows: unknown[][] = [
    ['Section', 'Item', 'Value', 'Guardrail'],
    ['Disclaimer', 'Mode', 'Illustrative Horizon R&D Sandbox Only', 'Current institutional pilot gates remain 0 / 9 verified'],
    ['Real-Options', 'G-09 pilot success probability', opts.pilotSuccessProb, ''],
    ['Real-Options', 'Bounded Wave W1 outlay ($)', valuation.pilotOutlayUsd, ''],
    ['Real-Options', 'Staged Expected NPV ($)', valuation.stagedExpectedNpvUsd, ''],
    ['Real-Options', 'Unstaged Lock-In Expected NPV ($)', valuation.unstagedExpectedNpvUsd, ''],
    ['Real-Options', 'G-09 Kill-Switch Option Value ($)', valuation.killSwitchOptionValueUsd, ''],
    ['Real-Options', 'Template Reuse Implementation Savings (%)', `${valuation.marginalOnboardingSavingsPct}%`, `k >= ${gapReport.kAnonymousFloor}`],
    ...gapReport.rows.map((r) => [
      `SkillGap:${gapReport.clusterId}`,
      r.domainName,
      `Demand ${r.demandIndex} / Post-Sim ${r.postSimulatedIndex}`,
      `Residual gap ${r.residualGap} (k >= ${gapReport.kAnonymousFloor})`,
    ]),
  ];
  return `\uFEFF${rows.map((r) => r.map(csvSafeCell).join(',')).join('\r\n')}\r\n`;
}

export function exportHorizonDossierMarkdown(
  opts: RealOptionsInputs,
  valuation: RealOptionsValuation,
  gapReport: ClusterSkillGapReport,
  clr: ClrMintResult,
  workEval: WorkSandboxEvaluation,
): string {
  const lines = [
    '# Project APEX · Long-Term Horizon & Derivative Strategy Dossier (Illustrative)',
    '',
    '> **Boundary Notice:** Illustrative R&D simulation (`H1`–`H3`, `M10`–`M12`). Institutional HCT Pilot Gates remain **0 / 9 verified** until external evidence and sign-offs close.',
    '',
    '## M10 · Portable CLR 2.0 Credential Specimen',
    `- **Subject:** ${clr.credential.credentialSubject.displayName} (${clr.credential.credentialSubject.achievements.length} domains minted, ${clr.excludedDomains.length} IE excluded)`,
    `- **Canonical Payload SHA-256:** \`${clr.payloadSha256}\``,
    '',
    '## M11 · Stateful WorkWorld Evaluation',
    `- **Scenario:** ${workEval.title}`,
    `- **Status:** ${workEval.statusLabel}`,
    '',
    '## M12 · Staged Gate Real-Options & Workforce Intelligence',
    `- **Bounded Wave W1 Pilot Outlay:** $${valuation.pilotOutlayUsd.toLocaleString()}`,
    `- **Staged Expected NPV (with G-09 Gate):** $${valuation.stagedExpectedNpvUsd.toLocaleString()}`,
    `- **Unstaged Multi-Year Lock-In E[NPV]:** $${valuation.unstagedExpectedNpvUsd.toLocaleString()}`,
    `- **G-09 Kill-Switch Option Value:** $${valuation.killSwitchOptionValueUsd.toLocaleString()}`,
    `- **Template Reuse Efficiency:** ${Math.round(opts.templateReuseRate * 100)}% reuse → ${valuation.marginalOnboardingSavingsPct}% onboarding cost reduction`,
    `- **Cluster (${gapReport.region}, k ≥ ${gapReport.kAnonymousFloor}):** Largest residual gap = **${gapReport.largestResidualDomain}**`,
  ];
  return `${lines.join('\n')}\n`;
}
