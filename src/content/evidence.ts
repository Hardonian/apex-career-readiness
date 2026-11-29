import type { EvidenceRef, EvidenceState } from './types';

export const EVIDENCE: EvidenceRef[] = [
  {
    id: 'EV-001',
    claim: 'The Fieldwork campus experience is live and reachable.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/',
    detail: 'Direct HTTP fetch and browser inspection on 2026-11-28 returned the campus page with six numbered stations, presenter controls, film room and facilitator desk.',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-002',
    claim: 'The live pilot workspace reports 0 of 9 required pilot gates verified.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace header reads "0 / 9 — Readiness not established; Required pilot gates verified". Preserved as the baseline; no gate is silently promoted.',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-003',
    claim: 'The live workspace reports 0 of 21 evidence records verified, with 21 awaiting evidence or review.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace counter reads "0 / 21 Verified records" and "21 awaiting evidence or review".',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-004',
    claim: 'Delivery sequencing is LMS-first; CONNECT is evaluated separately.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace guidance: "Keep the next decision grounded in evidence. LMS delivery first. CONNECT evaluated separately."',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-005',
    claim: 'The fit of CONNECT (inside, adjacent or standalone) remains an open decision.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace states: "Keep the decision open until pilot evidence supports it."',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-006',
    claim: 'Demonstration outcomes cannot automatically satisfy pilot gates.',
    state: 'verified',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace states: "Demo outcomes cannot automatically pass these gates."',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-007',
    claim: 'Six named HCT source documents exist in the originating request.',
    state: 'blocked',
    source: 'Shared ChatGPT conversation request text (visible portion) and private vault Hardonian/apex-readiness-evidence',
    detail: '01_Pre_Job_Description.pdf, 02_Pre_Resume.pdf, 03_Post_Resume.pdf, 04_Post_Placement_Report.pdf, 05_Presenter_Cue_Card.pdf, 06_Facilitator_Run_Sheet.pdf. Tracked via SHA-256 manifest in the private vault (0 of 6 present in receipt); no content is derived here. The Fieldwork mirror recovered 2026-11-29 contains omar-* / marian-* scenario PDFs; those are not these six documents and do not satisfy these slots.',
  },
  {
    id: 'EV-008',
    claim: 'Authentic Yuta demonstration footage is referenced by the live site.',
    state: 'available-unvalidated',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/ (Film room)',
    detail: 'The film room exposes three recordings: an English narrated rehearsal, an illustrated Ahmed & Mariam archive, and presentation cutaways. Exact original files were recovered in the public Fieldwork mirror with per-file SHA-256; this app still links to the hosted experience, does not re-encode footage and does not treat a recording as validation.',
    verifiedOn: '2026-11-29',
  },
  {
    id: 'EV-009',
    claim: 'A live Yuta login was referenced in the originating request.',
    state: 'blocked',
    source: 'Shared ChatGPT conversation request text (visible portion)',
    detail: 'The request mentions live login test credentials. No credentials are present in this repository and no live API integration is implemented. Credentials must never be embedded in client-side code.',
  },
  {
    id: 'EV-010',
    claim: 'No validated competency score or improvement percentage is available.',
    state: 'blocked',
    source: 'Absence of source documents EV-007 and of any verified assessment record in the live workspace',
    detail: 'The originating request asks for a "really good score based on HCT competency Omar", but no scoring rubric or validated result was recoverable. This application therefore shows the assessment workflow and marks every score as source-required.',
  },
  {
    id: 'EV-011',
    claim: 'Commercial model inputs are assumptions, not verified market research.',
    state: 'proposed',
    source: 'Master directive section 8 and 9',
    detail: 'Institution counts, eligible populations, adoption, active participation, pricing, revenue share and costs are user-editable assumptions. The simulator displays formulas and an explicit unresolved-terms list.',
  },
  {
    id: 'EV-012',
    claim: 'LTI 1.3 Advantage, Blackboard, AGS and NRPS are relevant integration capabilities.',
    state: 'vendor-reported',
    source: 'Master directive section 11',
    detail: 'Listed as capabilities to investigate and test. No institutional test result is available; all integration items are shown as requiring HCT validation.',
  },
  {
    id: 'EV-013',
    claim: 'Historical readiness reports require original source verification.',
    state: 'blocked',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace states: "Historical reports are awaiting original source verification" and "No review yet / Save reviews to build a baseline".',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-014',
    claim: 'Production readiness has not been assessed.',
    state: 'blocked',
    source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
    detail: 'Workspace status line reads "Production readiness not assessed".',
    verifiedOn: '2026-11-28',
  },
  {
    id: 'EV-015',
    claim: 'A recoverable source mirror of the Fieldwork campus and workspace exists with per-file hashes.',
    state: 'verified',
    source: 'https://github.com/Hardonian/hct-ametros-fieldwork',
    detail: 'Mirrored 2026-11-29: live campus/workspace, three captioned recordings, the portable presentation pack and a SHA-256 manifest. Browser check: six stations, 21 film-room elements, zero failed subresources.',
    verifiedOn: '2026-11-29',
  },
  {
    id: 'EV-016',
    claim: 'Live deployment remains out of sync with the repaired source mirror.',
    state: 'blocked',
    source: 'https://github.com/Hardonian/hct-ametros-fieldwork#evidence-gaps-honest-baseline',
    detail: 'Twelve /campus/downloads/* paths plus simulator.js and world.js return 404 on the ChatGPT-hosted site. Exact copies exist in the mirror, but the live host has no reachable deploy path from these repos; republish is an external action and does not promote a gate.',
  },
];

export const evidenceById = (id: string): EvidenceRef | undefined =>
  EVIDENCE.find((e) => e.id === id);

export const STATE_LABEL: Record<EvidenceState, string> = {
  verified: 'Verified',
  'vendor-reported': 'Vendor-reported',
  'available-unvalidated': 'Available · unvalidated',
  proposed: 'Proposed',
  planned: 'Planned',
  illustrative: 'Illustrative concept',
  blocked: 'Blocked · needs evidence',
};

export const CURRENT_STATES: EvidenceState[] = [
  'verified',
  'vendor-reported',
  'available-unvalidated',
  'blocked',
];

export const isCurrent = (state: EvidenceState): boolean => CURRENT_STATES.includes(state);
