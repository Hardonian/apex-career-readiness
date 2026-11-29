export type EvidenceState =
  | 'verified'
  | 'vendor-reported'
  | 'available-unvalidated'
  | 'proposed'
  | 'planned'
  | 'illustrative'
  | 'blocked';

export type ZoneId = 'arrival' | 'learner' | 'yuta-lab' | 'workplace' | 'enterprise' | 'future';
export type ModeId = 'executive' | 'demo' | 'explore' | 'technical' | 'learner' | 'future';
export type Reality = 'current' | 'horizon';

export interface EvidenceRef {
  id: string;
  claim: string;
  state: EvidenceState;
  source: string;
  detail: string;
  verifiedOn?: string;
}

export interface Zone {
  id: ZoneId;
  index: number;
  code: string;
  title: string;
  shortTitle: string;
  station: string;
  summary: string;
  reality: Reality;
  accent: string;
  position: [number, number];
  capabilities: { label: string; state: EvidenceState; note: string }[];
  evidenceIds: string[];
  question: string;
  answer: string;
}

export interface Mode {
  id: ModeId;
  label: string;
  code: string;
  purpose: string;
}

export interface Gate {
  id: string;
  title: string;
  status: 'not-verified' | 'in-review' | 'verified';
  owner: string | null;
  evidenceRef: string;
  dependencies: string[];
  acceptanceCriteria: string;
  outstandingAction: string;
  decisionImplication: string;
  lastVerified: string;
}

export type VaultDocStatus = 'missing' | 'present' | 'hash-mismatch' | 'invalid-pdf';

export interface DocumentSlot {
  id: string;
  file: string;
  label: string;
  status: 'required' | 'available';
  vaultStatus: VaultDocStatus;
  sha256: string | null;
  bytes: number | null;
  hashLocked: boolean;
  use: string;
}

export interface JourneyStage {
  id: string;
  step: number;
  title: string;
  description: string;
  state: EvidenceState;
  evidenceIds: string[];
  documents: string[];
}

export interface LearnerJourney {
  id: string;
  name: string;
  context: string;
  language: string;
  source: string;
  stages: JourneyStage[];
}

export interface Pathway {
  id: string;
  name: string;
  nature: 'exploratory' | 'operational';
  benefit: string;
  dependencies: string;
  evidenceNeeded: string;
  implication: string;
}
