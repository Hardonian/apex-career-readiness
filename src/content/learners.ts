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
    source: 'Live film room + named source documents (documents not available in this workspace).',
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
        description: 'Archive recording establishes context. Original file and transcript not retrieved.',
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
];
