import type { DocumentSlot, LearnerJourney, VaultDocStatus } from './types';
import vaultVerification from './vaultVerification.json';

interface DocumentMeta {
  id: string;
  file: string;
  label: string;
  use: string;
}

const DOCUMENT_META: DocumentMeta[] = [
  { id: 'DOC-01', file: '01_Pre_Job_Description.pdf', label: 'Pre · job description', use: 'Defines the target role and competency demand.' },
  { id: 'DOC-02', file: '02_Pre_Resume.pdf', label: 'Pre · resume', use: 'Baseline learner document before coaching.' },
  { id: 'DOC-03', file: '03_Post_Resume.pdf', label: 'Post · resume', use: 'Revised document for documented comparison.' },
  { id: 'DOC-04', file: '04_Post_Placement_Report.pdf', label: 'Post · placement report', use: 'Documented outcome of the placement process.' },
  { id: 'DOC-05', file: '05_Presenter_Cue_Card.pdf', label: 'Presenter cue card', use: 'Authorised presenter talking points.' },
  { id: 'DOC-06', file: '06_Facilitator_Run_Sheet.pdf', label: 'Facilitator run sheet', use: 'Session procedure and facilitation controls.' },
];

export const VAULT_RECEIPT = {
  repo: 'Hardonian/apex-readiness-evidence',
  verifiedAt: vaultVerification.verified_at,
  present: vaultVerification.present,
  required: vaultVerification.required,
  unexpectedFiles: vaultVerification.unexpected_files,
  note: vaultVerification.note,
} as const;

export const DOCUMENTS: DocumentSlot[] = DOCUMENT_META.map((meta) => {
  const entry = vaultVerification.documents.find((d) => d.id === meta.id);
  const vaultStatus = (entry?.status ?? 'missing') as VaultDocStatus;
  return {
    id: meta.id,
    file: meta.file,
    label: meta.label,
    status: vaultStatus === 'present' ? 'available' : 'required',
    vaultStatus,
    sha256: entry?.sha256 ?? null,
    bytes: entry?.bytes ?? null,
    hashLocked: Boolean(entry?.hash_locked),
    use: meta.use,
  };
});

export const JOURNEYS: LearnerJourney[] = [
  {
    id: 'omar',
    name: 'Omar',
    context: 'English-speaking co-op preparation demonstration. The reference recording is the narrated rehearsal in the live film room.',
    language: 'English',
    source: 'Live film room + six named vault slots (unverified in private vault; fictional omar-* rehearsal exhibits recovered separately in Fieldwork mirror).',
    stages: [
      {
        id: 'o1', step: 1, title: 'Role input', state: 'blocked',
        description: 'Open the target job description and identify the role requirements. The workflow is observable; the source document is not available here.',
        evidenceIds: ['EV-007'], documents: ['01_Pre_Job_Description.pdf'],
      },
      {
        id: 'o2', step: 2, title: 'Baseline resume', state: 'blocked',
        description: 'Review the initial resume against the role. No gap is asserted without the document.',
        evidenceIds: ['EV-007'], documents: ['02_Pre_Resume.pdf'],
      },
      {
        id: 'o3', step: 3, title: 'Coaching rehearsal', state: 'available-unvalidated',
        description: 'The narrated rehearsal demonstrates adaptive conversational coaching. It is demonstration material, not independent validation.',
        evidenceIds: ['EV-008', 'EV-009'], documents: ['06_Facilitator_Run_Sheet.pdf'],
      },
      {
        id: 'o4', step: 4, title: 'Revised resume', state: 'blocked',
        description: 'Compare the revised document with the baseline. Differences are shown as a workflow, not as a measured improvement.',
        evidenceIds: ['EV-007'], documents: ['03_Post_Resume.pdf'],
      },
      {
        id: 'o5', step: 5, title: 'Placement outcome', state: 'blocked',
        description: 'Inspect the documented placement report when the original is supplied.',
        evidenceIds: ['EV-007', 'EV-010'], documents: ['04_Post_Placement_Report.pdf'],
      },
      {
        id: 'o6', step: 6, title: 'Assessment', state: 'blocked',
        description: 'A validated score requires the HCT rubric and a calibration result. Neither is available; no percentage is displayed.',
        evidenceIds: ['EV-010'], documents: [],
      },
    ],
  },
  {
    id: 'mariam',
    name: 'Mariam',
    context: 'Illustrated archive journey referenced in the live film room alongside Ahmed (archive.mp4, mirrored in hct-ametros-fieldwork). Distinct from Marian Mansour, the fictional Dubai logistics rehearsal learner in the offline portable pack. Structured here as a workflow only; no claim is made about documented outcomes.',
    language: 'Source language to be confirmed',
    source: 'Live film room & Fieldwork mirror listing "Ahmed & Mariam · Illustrated archive" (rehearsal pack separately adapts Marian Mansour).',
    stages: [
      {
        id: 'm1', step: 1, title: 'Context and role', state: 'available-unvalidated',
        description: 'Archive recording (archive.mp4, captions and transcript) recovered in the Fieldwork mirror establishes context; remains demonstration material, not independent validation.',
        evidenceIds: ['EV-008'], documents: [],
      },
      {
        id: 'm2', step: 2, title: 'Preparation', state: 'blocked',
        description: 'Preparation materials require source confirmation; no documents are assumed.',
        evidenceIds: ['EV-007'], documents: [],
      },
      {
        id: 'm3', step: 3, title: 'Coaching interaction', state: 'available-unvalidated',
        description: 'Illustrated archive is demonstration material. Language parity remains an open gate.',
        evidenceIds: ['EV-008'], documents: [],
      },
      {
        id: 'm4', step: 4, title: 'Language parity check', state: 'blocked',
        description: 'Gate G-08 requires documented accessibility and language support testing.',
        evidenceIds: ['EV-008'], documents: [],
      },
      {
        id: 'm5', step: 5, title: 'Outcome evidence', state: 'blocked',
        description: 'No validated outcome is available. The journey stops at evidence request rather than inventing a result.',
        evidenceIds: ['EV-010'], documents: [],
      },
    ],
  },
  {
    id: 'marian',
    name: 'Marian Mansour',
    context: 'The newly adapted learner in the shipped pack, working a Dubai logistics case. Distinct from Mariam, the avatar guide in the Ahmed archive.',
    language: 'English, with a draft Arabic text exchange',
    source: 'Hardonian/hct-ametros-fieldwork (ECOSYSTEM.json personaCrosswalk & START_HERE.txt): marian document set.',
    stages: [
      {
        id: 'ma1', step: 1, title: 'Role and inputs', state: 'verified',
        description: 'marian-01-role.pdf and marian-02-pre-resume.pdf were recovered from the shipped pack.',
        evidenceIds: ['EV-018', 'EV-019'], documents: ['marian-01-role.pdf', 'marian-02-pre-resume.pdf'],
      },
      {
        id: 'ma2', step: 2, title: 'Workplace challenge', state: 'available-unvalidated',
        description: 'The presenter guide describes a delivery where the warehouse record and shipment tracker disagree and the supervisor is unavailable.',
        evidenceIds: ['EV-018'], documents: ['scott-demo-guide.pdf'],
      },
      {
        id: 'ma3', step: 3, title: 'Language access', state: 'blocked',
        description: 'A draft Arabic prompt and response are supplied. The source states a bilingual reviewer and HCT staging tests are still needed for official parity; gate G-08 stays open.',
        evidenceIds: ['EV-019'], documents: [],
      },
      {
        id: 'ma4', step: 4, title: 'Revised resume and report', state: 'verified',
        description: 'marian-03-post-resume.pdf and marian-04-placement-report.pdf were recovered.',
        evidenceIds: ['EV-018'], documents: ['marian-03-post-resume.pdf', 'marian-04-placement-report.pdf'],
      },
      {
        id: 'ma5', step: 5, title: 'Outcome evidence', state: 'blocked',
        description: 'No platform-issued score or independent supervisor record exists for this learner. The journey stops at the evidence request.',
        evidenceIds: ['EV-020'], documents: [],
      },
    ],
  },
];

/** Real filenames recovered from the shipped pack. Not the six directive placeholders. */
export const RECOVERED_DOCUMENTS = [
  { file: 'omar-01-role.pdf', label: 'Omar · role description' },
  { file: 'omar-02-pre-resume.pdf', label: 'Omar · pre-placement resume' },
  { file: 'omar-03-post-resume.pdf', label: 'Omar · post-placement resume' },
  { file: 'omar-04-placement-report.pdf', label: 'Omar · placement report' },
  { file: 'omar-05-partner-brief.pdf', label: 'Omar · partner brief' },
  { file: 'omar-06-counts.csv', label: 'Omar · aggregate counts' },
  { file: 'omar-07-scorecard.pdf', label: 'Omar · worked scorecard' },
  { file: 'scott-demo-guide.pdf', label: 'Presenter guide' },
  { file: 'marian-01-role.pdf', label: 'Marian · role description' },
  { file: 'marian-02-pre-resume.pdf', label: 'Marian · pre-placement resume' },
  { file: 'marian-03-post-resume.pdf', label: 'Marian · post-placement resume' },
  { file: 'marian-04-placement-report.pdf', label: 'Marian · placement report' },
];

export const ILLUSTRATIVE_ASSESSMENT = {
  learner: 'Omar Haddad',
  label: 'Illustrative worked faculty rehearsal',
  score: '24 of 28',
  percentage: '85.7%',
  basis: 'One sampled criterion in each of seven HCT suggested domains, equally weighted.',
  caveats: [
    'Fictional performance provided for teaching; all names, figures and responses in the pack are fictional.',
    'No Yuta grade and no HCT assessment of a learner was generated.',
    'Band decisions are teaching examples; faculty retain assessment authority.',
    'No independent supervisor record is included in the supplied evidence.',
    'Gate G-05 remains unverified until an approved rubric and calibration evidence exist.',
  ],
  evidenceIds: ['EV-017', 'EV-018', 'EV-020'],
} as const;

export const DEMO_COUNTS = [
  { site: 'Toronto', period: '2026-04', group: 'starters', completed: 24, denominator: 30, percent: '80%', comparable: true },
  { site: 'Amman', period: '2026-04', group: 'finishers', completed: 18, denominator: 20, percent: '90%', comparable: false },
  { site: 'Amman', period: '2026-04', group: 'starters', completed: 18, denominator: 25, percent: '72%', comparable: true },
] as const;
