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

export interface AdjacentRepoRef {
  id: string;
  name: string;
  visibility: 'public' | 'private';
  reality: 'horizon';
  state: 'illustrative';
  role: string;
  url: string | null;
  note: string;
}

/**
 * Other recent Hardonian repositories related to simulation, credentialing, LMS, or pilot measurement.
 * Kept strictly in Future Horizon (illustrative) so they are never conflated with the current HCT pilot.
 */
export const ADJACENT_REPOS: AdjacentRepoRef[] = [
  {
    id: 'cred-bridge',
    name: 'Cred-bridge',
    visibility: 'public',
    reality: 'horizon',
    state: 'illustrative',
    role: 'LTI 1.3 Advantage, 1EdTech CASE 1.1, Open Badges 3.0 and CLR 2.0 credentialing reference architecture.',
    url: 'https://github.com/Hardonian/Cred-bridge',
    note: 'Reference interoperability pattern only; not part of the active HCT LMS-first pilot.',
  },
  {
    id: 'workworld',
    name: 'WorkWorld',
    visibility: 'public',
    reality: 'horizon',
    state: 'illustrative',
    role: 'Stateful operational work simulations graded on resulting business state rather than narrative polish.',
    url: 'https://github.com/Hardonian/WorkWorld',
    note: 'Adjacent simulation engine concept for Future Horizon workplace districts.',
  },
  {
    id: 'workflow-pilot-evidence',
    name: 'workflow-pilot-evidence',
    visibility: 'private',
    reality: 'horizon',
    state: 'illustrative',
    role: 'Offline manual-vs-assisted workflow pilot measurement kit.',
    url: null,
    note: 'Private methodology reference only; not HCT pilot evidence.',
  },
  {
    id: 'venture4ward',
    name: 'Venture4ward',
    visibility: 'private',
    reality: 'horizon',
    state: 'illustrative',
    role: 'Lightweight interoperable LMS reference workspace (VentureForge Academy).',
    url: null,
    note: 'Private adjacent LMS project outside the HCT Blackboard / Yuta scope.',
  },
];
