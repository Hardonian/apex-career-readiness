import type { EvidenceState } from './types';

export interface RepoLink {
  id: string;
  name: string;
  visibility: 'public' | 'private';
  role: string;
  url: string | null;
  boundary: string;
}

/** Canonical repository relationships. Private vault URL is intentionally not rendered in the public app. */
export const REPOS: RepoLink[] = [
  {
    id: 'app',
    name: 'apex-career-readiness',
    visibility: 'public',
    role: 'Application source of truth: evidence, gates, modes, commercial model.',
    url: 'https://github.com/Hardonian/apex-career-readiness',
    boundary: 'Contains no learner documents; filenames only.',
  },
  {
    id: 'mirror',
    name: 'hct-ametros-fieldwork',
    visibility: 'public',
    role: 'Faithful mirror of the live Fieldwork campus/workspace and portable pack.',
    url: 'https://github.com/Hardonian/hct-ametros-fieldwork',
    boundary: 'Demonstration artifacts only; available-unvalidated, never gate-promoting.',
  },
  {
    id: 'vault',
    name: 'apex-readiness-evidence',
    visibility: 'private',
    role: 'Access-controlled vault for the six named source documents and SHA-256 verifier.',
    url: null,
    boundary: 'Not linked from public UI; no document leaves the vault without an authorized data owner.',
  },
];

export const publicRepos = (): RepoLink[] => REPOS.filter((r) => r.visibility === 'public' && r.url !== null);

export const REPO_MAP_EVIDENCE: { id: string; state: EvidenceState }[] = [
  { id: 'EV-015', state: 'verified' },
  { id: 'EV-016', state: 'blocked' },
];
