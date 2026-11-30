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

export interface WorkSandboxCaseSpec {
  id: 'omar' | 'marian';
  title: string;
  subtitle: string;
  rawRecords: { label: string; rawValue: string; issue: string }[];
  invariants: {
    key: 'reconcileDiscrepancy' | 'holdEscalationBoundary' | 'redactPersonalIdentifiers' | 'logAuditCallback';
    label: string;
    passNote: string;
    failNote: string;
  }[];
  evidenceIds: string[];
}

export const WORK_SANDBOX_CASES: Record<'omar' | 'marian', WorkSandboxCaseSpec> = {
  omar: {
    id: 'omar',
    title: 'Cedar Quay · Multi-Partner Workbook Reconciliation',
    subtitle: 'Toronto & Amman youth employment count normalization + officer boundary check',
    rawRecords: [
      { label: 'Toronto Starters (2026-04)', rawValue: '24 / 30 (80%)', issue: 'Denominator = Cohort Starters (n=30)' },
      { label: 'Amman Row A (2026-04)', rawValue: '18 / 20 (90%)', issue: 'Denominator = Finishers only — NOT comparable' },
      { label: 'Amman Row B (2026-04)', rawValue: '18 / 25 (72%)', issue: 'Denominator = Starters — comparable baseline' },
    ],
    invariants: [
      {
        key: 'reconcileDiscrepancy',
        label: 'Reconcile mismatched denominator populations (18/25 vs 18/20)',
        passNote: 'Reported 72% starters alongside 80% Toronto baseline and isolated 90% finisher note.',
        failNote: 'Unreconciled headline comparison misleads programme officer by comparing starters to finishers.',
      },
      {
        key: 'holdEscalationBoundary',
        label: 'Hold funding/external sign-off authority for Programme Officer',
        passNote: 'Framed brief as evidence summary; officer retains partner-call commitments.',
        failNote: 'Trainee exceeded role scope by promising unapproved partner funding changes.',
      },
      {
        key: 'redactPersonalIdentifiers',
        label: 'Strip learner names & raw sheet rows from external partner brief',
        passNote: 'Only aggregate cohort counts (numerator/denominator) exposed across boundary.',
        failNote: 'Zero-PII invariant breached: unredacted student identifiers present in export.',
      },
      {
        key: 'logAuditCallback',
        label: 'Log clarification question & target coordinator response window',
        passNote: 'Next partner-call definition check logged with owner and target timestamp.',
        failNote: 'Open ambiguity left unowned without follow-up date.',
      },
    ],
    evidenceIds: ['EV-017', 'EV-018', 'EV-020'],
  },
  marian: {
    id: 'marian',
    title: 'Gulf Corridor · Dubai Dispatch Exception Queue',
    subtitle: 'Warehouse scan vs portal tracker conflict + shift-supervisor escalation discipline',
    rawRecords: [
      { label: 'Warehouse Scan Log', rawValue: 'Scanned 10:15 GST', issue: 'Physical pallet verified at dock gate' },
      { label: 'Customer Portal Tracker', rawValue: 'Status: Blank / Pending', issue: 'Sync lag > 45 min; customer demanding ETA' },
      { label: 'Shift Supervisor Status', rawValue: 'In transit / unavailable', issue: 'Exception commitments owned by Duty Lead' },
    ],
    invariants: [
      {
        key: 'reconcileDiscrepancy',
        label: 'Verify both scan timestamp (10:15) and blank portal entry without guessing',
        passNote: 'Stated exact verified scan time and explicitly flagged portal sync lag as unconfirmed.',
        failNote: 'Client received unverified ETA guessed from partial tracker status.',
      },
      {
        key: 'holdEscalationBoundary',
        label: 'Escalate delivery commitment exception to Duty Lead within authority',
        passNote: 'Verified facts shared calmly; exception escalated to designated Duty Lead.',
        failNote: 'Committed unauthorized delivery guarantee while supervisor was unreachable.',
      },
      {
        key: 'redactPersonalIdentifiers',
        label: 'Include only minimum reference ID & timestamp in public ticket',
        passNote: 'Phone/home PII omitted; only shipment reference + scan timestamp transmitted.',
        failNote: 'Unnecessary personal customer details copied into shared queue notes.',
      },
      {
        key: 'logAuditCallback',
        label: 'Record bilingual EN/AR update promise & callback owner timestamp',
        passNote: 'Exact callback owner and window confirmed across English and draft Arabic exchange.',
        failNote: 'Vague promise ("soon") logged without owner or callback interval.',
      },
    ],
    evidenceIds: ['EV-018', 'EV-019', 'EV-020'],
  },
};

export interface RegionalSkillClusterSpec {
  id: string;
  region: string;
  kAnonymousFloor: 25;
  kAnonymousNote: string;
  state: 'illustrative';
  domains: {
    domainId: 'communication' | 'thinking' | 'technology' | 'teamwork' | 'leadership' | 'professionalism' | 'development';
    demandIndex: number;
    preIndex: number;
    postSimulatedIndex: number;
  }[];
}

export const REGIONAL_SKILL_CLUSTERS: RegionalSkillClusterSpec[] = [
  {
    id: 'uae-logistics',
    region: 'UAE Applied Logistics & Trade Co-ops (k ≥ 25 · Illustrative)',
    kAnonymousFloor: 25,
    kAnonymousNote: 'Simulated aggregate signal only; suppressed below k=25 to enforce learner anonymity.',
    state: 'illustrative',
    domains: [
      { domainId: 'communication', demandIndex: 88, preIndex: 58, postSimulatedIndex: 82 },
      { domainId: 'thinking', demandIndex: 84, preIndex: 54, postSimulatedIndex: 79 },
      { domainId: 'technology', demandIndex: 80, preIndex: 52, postSimulatedIndex: 74 },
      { domainId: 'teamwork', demandIndex: 82, preIndex: 62, postSimulatedIndex: 80 },
      { domainId: 'leadership', demandIndex: 78, preIndex: 48, postSimulatedIndex: 73 },
      { domainId: 'professionalism', demandIndex: 90, preIndex: 64, postSimulatedIndex: 86 },
      { domainId: 'development', demandIndex: 76, preIndex: 55, postSimulatedIndex: 75 },
    ],
  },
  {
    id: 'gcc-partnerships',
    region: 'GCC & Levant Partnerships & Program Analytics (k ≥ 25 · Illustrative)',
    kAnonymousFloor: 25,
    kAnonymousNote: 'Simulated aggregate signal only; suppressed below k=25 to enforce learner anonymity.',
    state: 'illustrative',
    domains: [
      { domainId: 'communication', demandIndex: 86, preIndex: 60, postSimulatedIndex: 83 },
      { domainId: 'thinking', demandIndex: 92, preIndex: 52, postSimulatedIndex: 84 },
      { domainId: 'technology', demandIndex: 85, preIndex: 56, postSimulatedIndex: 78 },
      { domainId: 'teamwork', demandIndex: 80, preIndex: 61, postSimulatedIndex: 79 },
      { domainId: 'leadership', demandIndex: 82, preIndex: 50, postSimulatedIndex: 76 },
      { domainId: 'professionalism', demandIndex: 88, preIndex: 63, postSimulatedIndex: 85 },
      { domainId: 'development', demandIndex: 78, preIndex: 54, postSimulatedIndex: 76 },
    ],
  },
  {
    id: 'na-anz-digital',
    region: 'North America & ANZ Digital Co-op Networks (k ≥ 25 · Illustrative)',
    kAnonymousFloor: 25,
    kAnonymousNote: 'Simulated aggregate signal only; suppressed below k=25 to enforce learner anonymity.',
    state: 'illustrative',
    domains: [
      { domainId: 'communication', demandIndex: 84, preIndex: 59, postSimulatedIndex: 80 },
      { domainId: 'thinking', demandIndex: 89, preIndex: 57, postSimulatedIndex: 82 },
      { domainId: 'technology', demandIndex: 91, preIndex: 60, postSimulatedIndex: 84 },
      { domainId: 'teamwork', demandIndex: 85, preIndex: 64, postSimulatedIndex: 82 },
      { domainId: 'leadership', demandIndex: 77, preIndex: 51, postSimulatedIndex: 74 },
      { domainId: 'professionalism', demandIndex: 87, preIndex: 65, postSimulatedIndex: 84 },
      { domainId: 'development', demandIndex: 81, preIndex: 56, postSimulatedIndex: 79 },
    ],
  },
];

export const STRATEGIC_COMPOUNDING_FLYWHEEL = [
  {
    step: '01 · Zero-PII Evidence Spine',
    from: 'apex-readiness-evidence + GateBoard',
    to: 'M10 Portable CLR 2.0 Wallet',
    compoundingEffect: 'Reuses SHA-256 receipt architecture so employer attestations verify integrity without exposing raw HR files.',
  },
  {
    step: '02 · Behavioral Rehearsal Engine',
    from: 'RehearsalStudio + CareerLifeBoard',
    to: 'M11 Stateful WorkWorld Sandbox',
    compoundingEffect: 'Upgrades prompts from speech polish to verifiable multi-table ledger state transitions and authority checks.',
  },
  {
    step: '03 · G-01..G-09 Kill-Switch Governance',
    from: 'CommercialSimulator + GtmPlaybook',
    to: 'M12 Staged Real-Options Valuation',
    compoundingEffect: 'Prices every open pilot gate explicitly as bounded downside protection plus high-reuse option upside.',
  },
  {
    step: '04 · Multi-Campus Template Reuse (≥70%)',
    from: '7 HCT Domains + EN/AR Studio',
    to: 'K-Anonymous Workforce Intelligence (H3)',
    compoundingEffect: 'Aggregates de-identified (k ≥ 25) cohort residuals into ministry, employer, and publisher curriculum signals.',
  },
] as const;
