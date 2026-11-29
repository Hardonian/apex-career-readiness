import type { EvidenceState, Reality } from './types';

export type PillarName = 'Technical' | 'Strategy' | 'Content' | 'Design' | 'Infra' | 'GTM';

export interface PillarMilestone {
  id: string;
  pillar: PillarName;
  title: string;
  status: 'complete' | 'blocked-external';
  state: EvidenceState;
  ownerRole: string;
  evidenceIds: string[];
  detail: string;
}

export interface GtmPhase {
  id: string;
  phase: string;
  title: string;
  reality: Reality;
  state: 'proposed';
  gateDependency: string;
  focus: string;
  exitSignal: string;
}

export interface StakeholderRow {
  id: string;
  audience: string;
  valueProp: string;
  proofRequired: string;
  guardrail: string;
}

export const PILLAR_MILESTONES: PillarMilestone[] = [
  {
    id: 'PM-TECH',
    pillar: 'Technical',
    title: 'Interactive APEX runtime, A* navigation, Rehearsal Studio & zero-PII vault sync',
    status: 'complete',
    state: 'verified',
    ownerRole: 'Engineering Lead (Hardonian)',
    evidenceIds: ['EV-001', 'EV-015'],
    detail: 'React + TypeScript + Three.js engine, 6 modes, 62 unit tests, canonical JSON contract export, and strict allowlisted vault receipt sync are complete; institutional LMS staging (G-03) and Yuta API credentials (EV-009) remain external.',
  },
  {
    id: 'PM-STRAT',
    pillar: 'Strategy',
    title: 'LMS-first sequencing, CONNECT optionality & executive decision framing',
    status: 'complete',
    state: 'verified',
    ownerRole: 'Executive Sponsor / Strategy Lead',
    evidenceIds: ['EV-004', 'EV-005', 'EV-006'],
    detail: 'Proceed/Hold/Defer decision frame, commercial assumption simulator, and 7 corporate-development pathways are verified in-app; signed cohort charter (G-01) and named decision owners (G-02) remain external.',
  },
  {
    id: 'PM-CONT',
    pillar: 'Content',
    title: 'Single typed content layer, bilingual Omar/Marian packs & framework crosswalk',
    status: 'complete',
    state: 'verified',
    ownerRole: 'Curriculum & Content Lead',
    evidenceIds: ['EV-017', 'EV-019', 'EV-020'],
    detail: 'All content modules live in src/content/ with NACE/AAC&U/HCT crosswalks and EN/AR rehearsal packs; authoritative HCT institutional PDFs DOC-01–DOC-06 (EV-007) and calibrated rubric (G-05) remain external.',
  },
  {
    id: 'PM-DES',
    pillar: 'Design',
    title: '3D PMREM sky/facade campus, Serpentine Career Life Map & WCAG/RTL parity',
    status: 'complete',
    state: 'verified',
    ownerRole: 'Product & Spatial Design Lead',
    evidenceIds: ['EV-001', 'EV-008'],
    detail: 'Upgraded 3D campus (sky dome, PMREM reflections, lit facades, reflecting pool, Plumbob), serpentine 5-level Life Map, Sims Equilibrium HUD, reduced-motion, low-graphics, and text fallback are shipped.',
  },
  {
    id: 'PM-INFRA',
    pillar: 'Infra',
    title: '3-repo CI pipelines, Pages/Vercel deploys & SHA-256 manifest verification',
    status: 'complete',
    state: 'verified',
    ownerRole: 'Platform & Release Engineering',
    evidenceIds: ['EV-015', 'EV-016'],
    detail: 'CI, npm audit, TypeScript, Vitest, Python unittest, and cross-repo check-interconnect.py run cleanly across all 3 repos; live ChatGPT.site /campus/downloads/* republish (EV-016) is external.',
  },
  {
    id: 'PM-GTM',
    pillar: 'GTM',
    title: '4-phase GTM launch playbook, stakeholder positioning & continuation criteria',
    status: 'blocked-external',
    state: 'proposed',
    ownerRole: 'McGraw Hill Regional + HCT Pilot Lead (unconfirmed)',
    evidenceIds: ['EV-002', 'EV-011'],
    detail: 'Phased rollout, stakeholder proof matrix, and continuation thresholds are defined in-app and in docs/GTM_PLAYBOOK.md; live commercial launch stays blocked until G-01–G-09 close.',
  },
];

export const GTM_PHASES: GtmPhase[] = [
  {
    id: 'GTM-0',
    phase: 'Phase 0 · Rehearsal & Charter',
    title: 'Faculty rehearsal & Blackboard staging validation',
    reality: 'current',
    state: 'proposed',
    gateDependency: 'G-01, G-02, G-03, G-07',
    focus: 'Run offline/online faculty rehearsals using Omar & Marian kits while confirming named HCT/Ametros owners, privacy sign-off, and LTI 1.3 staging access.',
    exitSignal: 'Signed cohort charter, confirmed owners, and recorded Blackboard LTI staging test.',
  },
  {
    id: 'GTM-1',
    phase: 'Phase 1 · Controlled HCT Pilot',
    title: 'Single-cohort 16-week LMS-first pilot & 30-transcript calibration',
    reality: 'current',
    state: 'proposed',
    gateDependency: 'G-04, G-05, G-06, G-08',
    focus: 'Embed coaching inside the LMS first (keeping CONNECT separate), lock uncoached pre-placement baselines, calibrate 3 blinded assessors, and validate EN/AR parity.',
    exitSignal: 'Calibrated HCT rubric, verified moderation records, and measured time-savings vs manual review.',
  },
  {
    id: 'GTM-2',
    phase: 'Phase 2 · Evidence-Gated Expansion',
    title: 'Multi-programme HCT scale & CONNECT fit decision',
    reality: 'current',
    state: 'proposed',
    gateDependency: 'G-09 + EV-005',
    focus: 'Use Phase 1 operational evidence and agreed unit economics to decide whether CONNECT sits inside, adjacent, or standalone before broadening cohorts.',
    exitSignal: 'Written continuation decision, finalized commercial terms, and ≥70% template reuse verified.',
  },
  {
    id: 'GTM-3',
    phase: 'Phase 3 · Regional Horizon Rollout',
    title: 'GCC / international partner expansion & credential portability',
    reality: 'horizon',
    state: 'proposed',
    gateDependency: 'Post-Phase 2 verified outcomes',
    focus: 'Extend validated workplace scenarios and interoperable competency records across regional university and employer networks.',
    exitSignal: 'Independent institutional validation and multi-tenant commercial agreements.',
  },
];

export const STAKEHOLDER_MATRIX: StakeholderRow[] = [
  {
    id: 'SH-HCT-LEAD',
    audience: 'HCT Academic Leadership',
    valueProp: 'Evidence-first employability pilot that embeds in existing LMS workflows without premature platform lock-in.',
    proofRequired: 'Closed Gates G-01, G-02, G-07 and documented Phase 1 paired completion & faculty review time.',
    guardrail: 'No outcome improvement claim before rubric calibration (G-05).',
  },
  {
    id: 'SH-HCT-IT',
    audience: 'HCT IT & LMS Administration',
    valueProp: 'LTI 1.3 Advantage / Blackboard integration boundary with zero client-side credentials and strict privacy controls.',
    proofRequired: 'Recorded staging launch, AGS/NRPS grade-return test (G-03), and hosting/retention approval (G-07).',
    guardrail: 'Vendor-reported LTI capabilities must pass HCT staging first.',
  },
  {
    id: 'SH-FACULTY',
    audience: 'Faculty Assessors & Supervisors',
    valueProp: 'Locks uncoached learner baselines, surfaces denominator/evidence checks, and preserves full faculty override authority.',
    proofRequired: '30-transcript blinded calibration (G-05) and tested instructor moderation workflow (G-06).',
    guardrail: 'Automated suggestions never replace faculty assessment decisions.',
  },
  {
    id: 'SH-MGH',
    audience: 'McGraw Hill Regional & Product',
    valueProp: 'Modular career-readiness wedge evaluated on LMS-first evidence while keeping CONNECT placement decision-ready.',
    proofRequired: 'Editable commercial assumption model converted to signed pilot pricing/exit terms (G-09).',
    guardrail: 'Commercial simulator figures remain explicit assumptions, not quotes.',
  },
  {
    id: 'SH-AMETROS',
    audience: 'Ametros Learning (Yuta)',
    valueProp: 'Showcases adaptive conversational coaching alongside transparent verification boundaries and bilingual EN/AR support.',
    proofRequired: 'Provisioned Yuta sandbox accounts (EV-009), authentic recordings (EV-008), and language parity check (G-08).',
    guardrail: 'Demonstration videos remain available-unvalidated, never gate proof.',
  },
];
