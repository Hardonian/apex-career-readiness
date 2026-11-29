export interface HorizonMilestone {
  id: string;
  horizon: 'H1 · 2027' | 'H2 · 2028' | 'H3 · 2029+';
  title: string;
  derivativeSource: string;
  reality: 'horizon';
  state: 'illustrative';
  unlockGate: string;
  strategicOutcome: string;
}

export interface DerivativeBet {
  id: string;
  bet: string;
  sourceAsset: string;
  strategicMoat: string;
  unlockGate: string;
  guardrail: string;
  reality: 'horizon';
  state: 'illustrative';
}

export const HORIZON_MILESTONES: HorizonMilestone[] = [
  {
    id: 'H1-CRED',
    horizon: 'H1 · 2027',
    title: 'Portable Competency Ledger & CLR 2.0 Issuance',
    derivativeSource: 'Cred-bridge (CASE 1.1 + Open Badges 3.0 + CLR 2.0)',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'Post-G-05 calibrated HCT rubric + G-03 LTI 1.3 pass',
    strategicOutcome: 'Converts moderated co-op evaluations into signed, employer-verifiable competency records portable across universities and employers.',
  },
  {
    id: 'H1-WORK',
    horizon: 'H1 · 2027',
    title: 'Stateful Operational Work Simulations',
    derivativeSource: 'WorkWorld (orders, invoices, reconciliations, policy state)',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'Post-Phase 1 LMS cohort + G-04 workflow validation',
    strategicOutcome: 'Grades learners and AI-assisted workflows on resulting operational business state rather than conversational polish alone.',
  },
  {
    id: 'H2-SOV',
    horizon: 'H2 · 2028',
    title: 'Multilingual & Sovereign Edge Coaching',
    derivativeSource: 'EN/AR parity + low-bandwidth text/voice + regional hosting',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'G-07 data residency sign-off + G-08 bilingual parity audit',
    strategicOutcome: 'Guarantees zero-loss coaching and assessment parity in Arabic and English across mobile/low-connectivity placements.',
  },
  {
    id: 'H2-EMP',
    horizon: 'H2 · 2028',
    title: 'Employer-Verified Co-op Signal Network',
    derivativeSource: 'apex-readiness-evidence zero-PII SHA-256 receipt pattern',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'G-06 instructor & supervisor moderation sign-off',
    strategicOutcome: 'Links workplace supervisor attestations directly to faculty moderation without exposing raw confidential employer records.',
  },
  {
    id: 'H3-CONN',
    horizon: 'H3 · 2029+',
    title: 'Pluggable Publisher / LMS Readiness Layer',
    derivativeSource: 'McGraw Hill CONNECT optionality + LTI Advantage fabric',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'EV-005 CONNECT placement decision + Phase 2 G-09 exit sign-off',
    strategicOutcome: 'Packages readiness simulations as a drop-in module inside CONNECT, Blackboard, or standalone institutional portals.',
  },
  {
    id: 'H3-NAT',
    horizon: 'H3 · 2029+',
    title: 'Regional Workforce Readiness Intelligence',
    derivativeSource: 'workflow-pilot-evidence + cross-institution cohort telemetry',
    reality: 'horizon',
    state: 'illustrative',
    unlockGate: 'Multi-institution Phase 2 verified outcomes',
    strategicOutcome: 'Delivers anonymized, aggregate skill-gap and placement-conversion intelligence for universities, publishers, and ministries.',
  },
];

export const DERIVATIVE_BET_MATRIX: DerivativeBet[] = [
  {
    id: 'DB-LEDGER',
    bet: 'Evidence-Backed Micro-Credentials',
    sourceAsset: 'Cred-bridge + apex-readiness-evidence',
    strategicMoat: 'Cryptographically verifiable provenance (SHA-256 receipts + signed CLR 2.0) rather than unverified self-claims.',
    unlockGate: 'G-05',
    guardrail: 'No credential issued without calibrated rubric and faculty sign-off.',
    reality: 'horizon',
    state: 'illustrative',
  },
  {
    id: 'DB-STATEFUL',
    bet: 'Outcome-Graded Workplace Sandboxes',
    sourceAsset: 'WorkWorld + Career Life Board',
    strategicMoat: 'Combines socio-emotional equilibrium (Sims engine) with real operational denominator and dispatch verification.',
    unlockGate: 'G-04',
    guardrail: 'Illustrative rehearsal scores remain non-institutional.',
    reality: 'horizon',
    state: 'illustrative',
  },
  {
    id: 'DB-ROI',
    bet: 'Verified Faculty Time-Savings Telemetry',
    sourceAsset: 'workflow-pilot-evidence + GateBoard',
    strategicMoat: 'Measures net reviewer hours saved after moderation and rework, creating an auditable renewal business case.',
    unlockGate: 'G-06 & G-09',
    guardrail: 'Time-savings thresholds remain proposed until measured in Phase 1.',
    reality: 'horizon',
    state: 'illustrative',
  },
  {
    id: 'DB-WEDGE',
    bet: 'LMS-First Wedge to Publisher Scale',
    sourceAsset: 'apex-career-readiness + CONNECT boundary',
    strategicMoat: 'Wins initial campus trust inside existing LMS workflows before expanding into publisher-wide distribution.',
    unlockGate: 'G-03 & EV-005',
    guardrail: 'CONNECT fit stays open until LMS pilot evidence justifies placement.',
    reality: 'horizon',
    state: 'illustrative',
  },
];
