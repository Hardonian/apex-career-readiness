import type { EvidenceState } from './types';

export type InfraEnvId = 'static-live' | 'lti-staging' | 'uae-sovereign-prod';
export type InfraPlaneId = 'edge' | 'identity' | 'data-residency' | 'observability' | 'security';
export type GtmPackageId = 'pilot-pack' | 'campus-licence' | 'channel-enterprise';

export interface InfraPlaneSpec {
  id: InfraPlaneId;
  label: string;
  spec: string;
}

export interface InfraEnvironmentSpec {
  id: InfraEnvId;
  name: string;
  badge: EvidenceState;
  statusNote: string;
  rtoTarget: string;
  rpoTarget: string;
  availabilityTarget: string;
  gateDeps: string[];
  monthlyBaseUsd: number;
  monthlyPerLearnerUsd: number;
  planes: InfraPlaneSpec[];
}

export const INFRA_ENVIRONMENTS: InfraEnvironmentSpec[] = [
  {
    id: 'static-live',
    name: 'Static Rehearsal Host (GitHub Pages + Vercel)',
    badge: 'verified',
    statusNote: 'Running live on GitHub Pages & Vercel alongside the zero-404 Fieldwork Pages mirror. Zero PII, zero credentials, zero server state.',
    rtoTarget: '< 5 min CDN rollback',
    rpoTarget: 'Zero server state (Git + browser localStorage)',
    availabilityTarget: '99.9% static CDN SLA (unmeasured locally)',
    gateDeps: [],
    monthlyBaseUsd: 0,
    monthlyPerLearnerUsd: 0,
    planes: [
      { id: 'edge', label: 'Edge & Delivery', spec: 'GitHub Pages + Vercel dual CDN, immutable hashed Vite assets, companion Fieldwork Pages CDN, strict CSP & PWA manifest.' },
      { id: 'identity', label: 'Identity & Auth', spec: 'None. No learner sign-in, no passwords, and no LMS session tokens in this static host.' },
      { id: 'data-residency', label: 'Data & Residency', spec: 'Typed public JSON contract (./apex-content.json) + zero-PII SHA-256 vault receipt; browser-local storage only.' },
      { id: 'observability', label: 'Observability & Health', spec: 'Public ./health.json endpoint, GitHub Actions CI + Playwright E2E, cross-repo check-interconnect, and 2Hz WebGL HUD.' },
      { id: 'security', label: 'Security & Isolation', spec: 'Strict CSP (default-src self), vercel.json security headers, noindex/nofollow + Disallow: / crawler policy, SECURITY.md, zero npm vulns.' },
    ],
  },
  {
    id: 'lti-staging',
    name: 'LTI 1.3 Staging Sandbox (HCT Blackboard)',
    badge: 'proposed',
    statusNote: 'Target staging environment using fictional Omar/Marian accounts before any real student data is permitted.',
    rtoTarget: '< 30 min container redeploy',
    rpoTarget: '< 1 hour staging DB snapshot',
    availabilityTarget: '99.5% pilot staging target',
    gateDeps: ['G-01', 'G-02', 'G-03', 'G-04'],
    monthlyBaseUsd: 180,
    monthlyPerLearnerUsd: 0.45,
    planes: [
      { id: 'edge', label: 'Edge & Delivery', spec: 'Single-region HTTPS ingress with TLS 1.3, WebSocket audio/coaching stream proxy, and WAF rate limiting.' },
      { id: 'identity', label: 'Identity & Auth', spec: 'LTI 1.3 Advantage OIDC launch + JWKS key rotation + Blackboard course role claim mapping (fictional test users only).' },
      { id: 'data-residency', label: 'Data & Residency', spec: 'Scoped sandbox DB holding fictional transcripts, uncoached baselines, and seven-domain moderation overrides.' },
      { id: 'observability', label: 'Observability & Health', spec: 'LTI launch latency, AGS score passback receipt logs, coaching session completion reconciliation.' },
      { id: 'security', label: 'Security & Isolation', spec: 'Encrypted tenant isolation, synthetic test data only, signed launch nonce/state replay protection.' },
    ],
  },
  {
    id: 'uae-sovereign-prod',
    name: 'UAE Sovereign Production (Scale Target)',
    badge: 'planned',
    statusNote: 'Requires full closure of G-01..G-09, rubric calibration (G-05), bilingual accessibility parity (G-08), and INFOSEC sign-off.',
    rtoTarget: '< 15 min multi-AZ failover',
    rpoTarget: '< 5 min PITR encrypted backup',
    availabilityTarget: '≥ 99.5% continuation threshold',
    gateDeps: ['G-05', 'G-06', 'G-07', 'G-08', 'G-09'],
    monthlyBaseUsd: 850,
    monthlyPerLearnerUsd: 1.35,
    planes: [
      { id: 'edge', label: 'Edge & Delivery', spec: 'UAE multi-AZ regional POP, DDoS shield, strict regional egress allowlists, zero third-party browser beacons.' },
      { id: 'identity', label: 'Identity & Auth', spec: 'LTI 1.3 NRPS roster sync + AGS writeback + institutional SSO/SAML faculty moderation portal.' },
      { id: 'data-residency', label: 'Data & Residency', spec: '100% UAE sovereign region storage, customer-managed KMS keys, configurable 90-day transcript retention.' },
      { id: 'observability', label: 'Observability & Health', spec: 'Audit-trail immutable moderation logs, zero-lost-transcript reconciliation, SLA uptime reporter.' },
      { id: 'security', label: 'Security & Isolation', spec: 'SOC 2 / ISO 27001 controls, PII redaction pipeline before analytics, annual external penetration test.' },
    ],
  },
];

export const DESIGN_SYSTEM_SPEC = {
  rule: 'Zero external runtime font or CSS dependencies; full Light/Dark token parity and print-brief output.',
  themes: [
    { id: 'dark' as const, name: 'Dark Obsidian (Default Stage)', bg: '#0B0E12', surface: '#11161B', ink: '#E9E5DD', accent: '#E0A458', contrastRatio: '15.4:1' },
    { id: 'light' as const, name: 'Daylight Archival (Executive & Print)', bg: '#F5F2EB', surface: '#FFFFFF', ink: '#161C22', accent: '#9A5F16', contrastRatio: '14.8:1' },
  ],
  semanticStates: [
    { state: 'verified' as EvidenceState, token: '--green', meaning: 'Directly observed and cryptographically verified.' },
    { state: 'vendor-reported' as EvidenceState, token: '--blue', meaning: 'Stated by vendor or source pack; unverified in institutional test.' },
    { state: 'available-unvalidated' as EvidenceState, token: '--amber', meaning: 'Media or rehearsal artifacts recovered; not independent psychometric proof.' },
    { state: 'proposed' as EvidenceState, token: '--teal', meaning: 'Recommended next step pending explicit sponsor or gate sign-off.' },
    { state: 'planned' as EvidenceState, token: '--muted', meaning: 'Target capability on roadmap once prerequisite gates close.' },
    { state: 'illustrative' as EvidenceState, token: '--violet', meaning: 'Modelling assumption or teaching case only; never a quoted commitment.' },
    { state: 'blocked' as EvidenceState, token: '--red', meaning: 'Source file or external approval missing; fail-closed.' },
  ],
  accessibilityInvariants: [
    'WCAG 2.2 AA body and control contrast across Obsidian Dark and Archival Light themes.',
    'Full English LTR and Arabic RTL (dir="rtl") layout symmetry in Studio and Career Life Board.',
    'prefers-reduced-motion honors zero camera lerp, idle spin, or floating particles.',
    'Complete Text mode & keyboard fallback (`1–6`, `WASD`, `E`, `Esc`) + executive print stylesheet.',
  ],
  keyboardMap: [
    { key: '1–6', action: 'Jump directly between campus stations (01–06)' },
    { key: 'WASD', action: 'Walk articulated avatar across campus island with A* wall-sliding' },
    { key: 'Click Ground', action: 'Compute 8-way string-pulled A* path to clicked tile' },
    { key: 'E / Enter', action: 'Interact with nearby station and focus its Workbench mode' },
    { key: 'Esc', action: 'Close open Evidence Drawer or KPI & Milestone Modal' },
  ],
} as const;

export interface GtmWave {
  id: 'W0' | 'W1' | 'W2' | 'W3';
  phase: string;
  window: string;
  state: EvidenceState;
  gates: string[];
  objective: string;
  exitCriteria: string;
}

export const GTM_WAVES: GtmWave[] = [
  {
    id: 'W0',
    phase: 'Faculty Rehearsal & Gate Closure',
    window: 'Weeks 0–4',
    state: 'proposed',
    gates: ['G-01', 'G-02', 'G-03', 'G-04', 'G-07'],
    objective: 'Run faculty-only bilingual studio rehearsal, secure Blackboard staging launch, ingest DOC-01..DOC-06 into private vault.',
    exitCriteria: 'Named G-01/G-02 owners, clean fictional LTI launch, approved UAE data scope.',
  },
  {
    id: 'W1',
    phase: 'Bounded Single-Cohort HCT Pilot',
    window: 'Weeks 5–16',
    state: 'proposed',
    gates: ['G-05', 'G-06', 'G-08', 'G-09'],
    objective: 'Deliver 4-stage placement rehearsal on one HCT cohort with 30-transcript blinded calibration and faculty time study.',
    exitCriteria: '≥85% paired completion, ≥85% faculty rubric agreement, ≥30% review time reduction, dated G-09 decision.',
  },
  {
    id: 'W2',
    phase: 'Multi-Campus Institutional Expansion',
    window: 'Year 1 Post-G-09',
    state: 'planned',
    gates: ['G-09'],
    objective: 'Expand validated rubric templates across business, logistics, and allied health co-op programmes with ≥70% template reuse.',
    exitCriteria: 'Signed annual institutional licence and sovereign UAE production cutover.',
  },
  {
    id: 'W3',
    phase: 'McGraw Hill Regional & Channel Scale',
    window: 'Year 2+ Horizon',
    state: 'illustrative',
    gates: ['G-09'],
    objective: 'Optional channel scaling across GCC, Canadian, US, and Australian higher-ed networks; evaluate CONNECT adjacency separately.',
    exitCriteria: 'Audited pilot efficacy packet + negotiated channel revenue-share agreement.',
  },
];

export interface GtmRaciRow {
  workstream: string;
  hct: 'R' | 'A' | 'C' | 'I';
  ametros: 'R' | 'A' | 'C' | 'I';
  mcgrawHill: 'R' | 'A' | 'C' | 'I';
  jointSecOps: 'R' | 'A' | 'C' | 'I';
  note: string;
}

export const GTM_RACI: GtmRaciRow[] = [
  { workstream: 'Cohort charter, rubric authority & student grades', hct: 'A', ametros: 'I', mcgrawHill: 'C', jointSecOps: 'I', note: 'HCT faculty retain 100% grading & calibration authority (G-05).' },
  { workstream: 'Coaching simulation, AI persona & EN/AR studio runtime', hct: 'C', ametros: 'R', mcgrawHill: 'I', jointSecOps: 'C', note: 'Ametros maintains adaptive rehearsal engine and transcript provenance.' },
  { workstream: 'Blackboard LTI 1.3 staging & SSO integration', hct: 'R', ametros: 'R', mcgrawHill: 'I', jointSecOps: 'A', note: 'Tested strictly with fictional learner accounts prior to G-03 closure.' },
  { workstream: 'Commercial packaging, channel motion & G-09 review', hct: 'C', ametros: 'C', mcgrawHill: 'A', jointSecOps: 'I', note: 'McGraw Hill leads multi-institution commercial structuring after pilot proof.' },
  { workstream: 'Privacy, UAE residency & penetration sign-off (G-07)', hct: 'A', ametros: 'R', mcgrawHill: 'C', jointSecOps: 'R', note: 'Fail-closed zero-PII separation until joint security sign-off.' },
  { workstream: 'Employer co-op alignment & NACE/VALUE/QFE mapping', hct: 'A', ametros: 'C', mcgrawHill: 'R', jointSecOps: 'I', note: 'Advisory crosswalk only; no automatic score equivalence.' },
];

export interface GtmPersonaPlaybook {
  id: string;
  role: string;
  priority: string;
  objection: string;
  groundedResponse: string;
  evidenceIds: string[];
}

export const GTM_PERSONAS: GtmPersonaPlaybook[] = [
  {
    id: 'provost',
    role: 'Provost / VP Academic',
    priority: 'Academic integrity & psychometric validity',
    objection: 'Will an AI tool assign grades or bypass faculty rubric standards?',
    groundedResponse: 'No. Faculty retain full rubric authority, every criterion admits Insufficient Evidence (IE), and G-05 stays open until 30-transcript blinded calibration succeeds.',
    evidenceIds: ['EV-004', 'EV-017', 'EV-020'],
  },
  {
    id: 'coop-director',
    role: 'Director of Co-op & Employability',
    priority: 'Paired Pre/Post growth & bilingual learner equity',
    objection: 'How do we ensure Arabic-preferring and commuter students get equal value?',
    groundedResponse: 'Both English and Arabic RTL flows run identically in Rehearsal Studio and Career Life Board, gated by explicit G-08 accessibility parity before live launch.',
    evidenceIds: ['EV-008', 'EV-018', 'EV-019'],
  },
  {
    id: 'cio',
    role: 'CIO / CISO & Blackboard Lead',
    priority: 'LTI reliability, data residency & PII boundaries',
    objection: 'Can this expose learner resumes or require custom server secrets today?',
    groundedResponse: 'Current public host is 100% static with zero student PII; staging (G-03) and UAE sovereign storage + security approval (G-07) gate any student rollout.',
    evidenceIds: ['EV-002', 'EV-005', 'EV-015'],
  },
  {
    id: 'cfo',
    role: 'CFO & Procurement Lead',
    priority: 'Transparent pilot cost, unit economics & exit criteria',
    objection: 'Are we locked into multi-year fees before proving faculty time savings?',
    groundedResponse: 'Wave W1 tests a time-boxed 16-week cohort with explicit G-09 continuation criteria (≥30% review time reduction) and zero commercial lock-in.',
    evidenceIds: ['EV-006', 'EV-011', 'EV-012'],
  },
  {
    id: 'mgh-channel',
    role: 'McGraw Hill Channel Commercial Lead',
    priority: 'Repeatable institutional GTM without CONNECT overclaim',
    objection: 'Does Wave W1 require bundling into CONNECT on day one?',
    groundedResponse: 'No. LMS-first Blackboard sequencing isolates adoption risk cleanly; CONNECT placement is deferred until validated pilot proof justifies Wave W2/W3.',
    evidenceIds: ['EV-011', 'EV-012', 'EV-016'],
  },
];

export interface GtmPackagePreset {
  id: GtmPackageId;
  name: string;
  state: EvidenceState;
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
  renewalRate: number;
  summary: string;
}

export const GTM_PACKAGES: GtmPackagePreset[] = [
  {
    id: 'pilot-pack',
    name: 'Wave W1 Bounded Pilot Pack',
    state: 'illustrative',
    institutions: 1,
    eligiblePerInstitution: 150,
    adoptionRate: 0.40,
    activeRate: 0.85,
    revenuePerActiveLearner: 45,
    licensePerInstitution: 6000,
    partnerRevenueShare: 0.20,
    implementationPerInstitution: 8000,
    supportPerActiveLearner: 9,
    localizationCost: 4000,
    renewalRate: 0.50,
    summary: 'Single-institution 16-week cohort charter + staging LTI + 30-transcript calibration support.',
  },
  {
    id: 'campus-licence',
    name: 'Wave W2 Multi-Campus Licence',
    state: 'illustrative',
    institutions: 3,
    eligiblePerInstitution: 260,
    adoptionRate: 0.28,
    activeRate: 0.72,
    revenuePerActiveLearner: 60,
    licensePerInstitution: 9500,
    partnerRevenueShare: 0.25,
    implementationPerInstitution: 9500,
    supportPerActiveLearner: 10,
    localizationCost: 6000,
    renewalRate: 0.70,
    summary: 'Standard institutional site licence with bilingual studio, Career Life Board, and faculty moderation analytics.',
  },
  {
    id: 'channel-enterprise',
    name: 'Wave W3 Regional Channel Enterprise',
    state: 'illustrative',
    institutions: 10,
    eligiblePerInstitution: 420,
    adoptionRate: 0.35,
    activeRate: 0.75,
    revenuePerActiveLearner: 75,
    licensePerInstitution: 14000,
    partnerRevenueShare: 0.30,
    implementationPerInstitution: 11000,
    supportPerActiveLearner: 11,
    localizationCost: 14000,
    renewalRate: 0.82,
    summary: 'Multi-institution distributor model across GCC / NA / ANZ once G-09 pilot continuation is ratified.',
  },
];
