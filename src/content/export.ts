/**
 * Machine-readable content contract. Every presentation surface — this Vite app,
 * a future Next.js build, or a presenter script — must read from this single
 * source rather than copying claims. Run `npm run export:content`.
 */
import { EVIDENCE, STATE_LABEL, CURRENT_STATES } from './evidence';
import { ZONES } from './zones';
import { MODES } from './modes';
import { GATES, GATE_BASELINE } from './gates';
import {
  DOCUMENTS, JOURNEYS, ILLUSTRATIVE_ASSESSMENT, DEMO_COUNTS, RECOVERED_DOCUMENTS, VAULT_RECEIPT,
} from './learners';
import {
  FRAMEWORKS, NACE_COMPETENCIES, VALUE_RUBRICS, CROSSWALK, UNMAPPED_NACE, LEVEL_NOTE,
} from './frameworks';
import { STRATEGIC_QUESTIONS, DECISION, PATHWAYS, EXPANSION_MARKETS, INTEGRATION_LAYERS } from './strategy';
import {
  ADJACENT_REPOS,
  DOCUMENT_CROSSWALK,
  PERSONA_CROSSWALK,
  REPOS,
  TECHNICAL_READINESS_SURFACES,
} from './repos';
import { FIELDWORK_PAGES_URLS, FILM_ROOM_MEDIA } from './media';
import { PILOT_MILESTONES, CONTINUATION_CRITERIA, TIMED_RUN_SHEET, DECISION_OUTCOMES } from './pilotPlaybook';
import { PILLAR_MILESTONES, GTM_PHASES, STAKEHOLDER_MATRIX } from './gtm';
import {
  DERIVATIVE_BET_MATRIX,
  HORIZON_MILESTONES,
  REGIONAL_SKILL_CLUSTERS,
  STRATEGIC_COMPOUNDING_FLYWHEEL,
  WORK_SANDBOX_CASES,
} from './horizon';
import { PRESENTER_OPENING, TALKING_POINTS, DO_NOT_SAY } from './presenter';
import { ROLE_PACKS } from './rolePacks';
import {
  STUDIO_RUBRIC_LABEL, STUDIO_STAGES, STAGE_LABELS, STUDIO_TASKS, HCT_DOMAINS,
  RUBRIC_ANCHORS, STUDIO_PERSONAS,
} from './rehearsalStudio';
import {
  BOARD_LEVELS, CAREER_TRACKS, LIFE_BOARD_PERSONAS, READINESS_DIMENSIONS, SCHEDULE_RHYTHMS,
} from './lifeBoard';
import {
  DESIGN_SYSTEM_SPEC, GTM_PACKAGES, GTM_PERSONAS, GTM_RACI, GTM_WAVES, INFRA_ENVIRONMENTS,
} from './infraDesignGtm';
import vaultVerification from './vaultVerification.json';

export const APEX_CONTENT = {
  schemaVersion: '1.0.0',
  appVersion: '1.5.0',
  sourceRepository: 'Hardonian/apex-career-readiness',
  generatedBy: 'scripts/export-content.mjs',
  rule: 'Single source of truth. A Next.js or any other build must consume this, not duplicate claims.',
  evidence: EVIDENCE,
  evidenceLabels: STATE_LABEL,
  currentEvidenceStates: CURRENT_STATES,
  zones: ZONES,
  modes: MODES,
  gates: GATES,
  gateBaseline: GATE_BASELINE,
  frameworks: {
    list: FRAMEWORKS,
    naceCompetencies: NACE_COMPETENCIES,
    valueRubrics: VALUE_RUBRICS,
    crosswalk: CROSSWALK,
    unmappedNace: UNMAPPED_NACE,
    levelNote: LEVEL_NOTE,
  },
  learners: {
    documents: DOCUMENTS,
    recoveredDocuments: RECOVERED_DOCUMENTS,
    journeys: JOURNEYS,
    illustrativeAssessment: ILLUSTRATIVE_ASSESSMENT,
    demoCounts: DEMO_COUNTS,
    vaultReceipt: VAULT_RECEIPT,
  },
  strategy: {
    questions: STRATEGIC_QUESTIONS,
    decision: DECISION,
    pathways: PATHWAYS,
    expansionMarkets: EXPANSION_MARKETS,
    integrationLayers: INTEGRATION_LAYERS,
  },
  repositories: {
    linked: REPOS,
    adjacent: ADJACENT_REPOS,
    ecosystem: {
      fieldworkPagesUrls: FIELDWORK_PAGES_URLS,
      technicalSurfaces: TECHNICAL_READINESS_SURFACES,
      documentCrosswalk: DOCUMENT_CROSSWALK,
      personaCrosswalk: PERSONA_CROSSWALK,
    },
  },
  media: { filmRoom: FILM_ROOM_MEDIA },
  pilotPlaybook: {
    milestones: PILOT_MILESTONES,
    continuationCriteria: CONTINUATION_CRITERIA,
    timedRunSheet: TIMED_RUN_SHEET,
    decisionOutcomes: DECISION_OUTCOMES,
  },
  gtm: {
    milestones: PILLAR_MILESTONES,
    phases: GTM_PHASES,
    stakeholders: STAKEHOLDER_MATRIX,
    waves: GTM_WAVES,
    raci: GTM_RACI,
    personas: GTM_PERSONAS,
    packages: GTM_PACKAGES,
  },
  horizon: {
    milestones: HORIZON_MILESTONES,
    derivativeBets: DERIVATIVE_BET_MATRIX,
    workSandboxCases: WORK_SANDBOX_CASES,
    regionalSkillClusters: REGIONAL_SKILL_CLUSTERS,
    flywheel: STRATEGIC_COMPOUNDING_FLYWHEEL,
  },
  infrastructure: { environments: INFRA_ENVIRONMENTS },
  designSystem: DESIGN_SYSTEM_SPEC,
  lifeBoard: {
    personas: LIFE_BOARD_PERSONAS,
    tracks: CAREER_TRACKS,
    rhythms: SCHEDULE_RHYTHMS,
    dimensions: READINESS_DIMENSIONS,
    levels: BOARD_LEVELS,
  },
  presenter: { opening: PRESENTER_OPENING, talkingPoints: TALKING_POINTS, doNotSay: DO_NOT_SAY },
  rolePacks: ROLE_PACKS,
  studio: {
    rubricLabel: STUDIO_RUBRIC_LABEL,
    stages: STUDIO_STAGES,
    stageLabels: STAGE_LABELS,
    tasks: STUDIO_TASKS,
    domains: HCT_DOMAINS,
    rubricAnchors: RUBRIC_ANCHORS,
    personas: STUDIO_PERSONAS,
  },
  vaultVerification,
  redactions: [
    'Private vault URL is null in public data.',
    'No credentials, learner documents or live API configuration are exported.',
    'Gate states are not promoted by a demonstration or by framework alignment.',
  ],
} as const;

export default APEX_CONTENT;
