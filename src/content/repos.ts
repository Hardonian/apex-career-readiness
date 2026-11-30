import type { EvidenceState } from './types';
import { FIELDWORK_PAGES_URLS } from './media';

export interface RepoLink {
  id: string;
  name: string;
  visibility: 'public' | 'private';
  role: string;
  url: string | null;
  liveUrl: string | null;
  pagesUrl: string | null;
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
    liveUrl: 'https://apex-career-readiness.vercel.app/',
    pagesUrl: 'https://hardonian.github.io/apex-career-readiness/',
    boundary: 'Contains no learner documents; filenames only.',
  },
  {
    id: 'mirror',
    name: 'hct-ametros-fieldwork',
    visibility: 'public',
    role: 'Faithful mirror of the live Fieldwork campus/workspace and portable pack.',
    url: 'https://github.com/Hardonian/hct-ametros-fieldwork',
    liveUrl: FIELDWORK_PAGES_URLS.hub,
    pagesUrl: FIELDWORK_PAGES_URLS.campus,
    boundary: 'Demonstration artifacts only; available-unvalidated, never gate-promoting.',
  },
  {
    id: 'vault',
    name: 'apex-readiness-evidence',
    visibility: 'private',
    role: 'Access-controlled vault for the six named source documents and SHA-256 verifier.',
    url: null,
    liveUrl: null,
    pagesUrl: null,
    boundary: 'Not linked from public UI; no document leaves the vault without an authorized data owner.',
  },
];

export const publicRepos = (): RepoLink[] => REPOS.filter((r) => r.visibility === 'public' && r.url !== null);

export const REPO_MAP_EVIDENCE: { id: string; state: EvidenceState }[] = [
  { id: 'EV-015', state: 'verified' },
  { id: 'EV-016', state: 'blocked' },
];

export interface DocumentCrosswalkRow {
  vaultDocId: 'DOC-01' | 'DOC-02' | 'DOC-03' | 'DOC-04' | 'DOC-05' | 'DOC-06';
  vaultFile: string;
  rehearsalFiles: string[];
  rehearsalFictionalOnly: true;
  satisfiesVaultSlot: false;
  relatedGates: string[];
  note: string;
}

/**
 * Mirrors Hardonian/hct-ametros-fieldwork ECOSYSTEM.json documentCrosswalk.
 * Keeps fictional Omar/Marian exhibits isolated from DOC-01..DOC-06 institutional vault slots.
 */
export const DOCUMENT_CROSSWALK: DocumentCrosswalkRow[] = [
  {
    vaultDocId: 'DOC-01',
    vaultFile: '01_Pre_Job_Description.pdf',
    rehearsalFiles: ['site/campus/files/omar-01-role.pdf', 'site/campus/files/marian-01-role.pdf'],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-04'],
    note: 'Fictional rehearsal role descriptions in hct-ametros-fieldwork illustrate the workflow; DOC-01 awaits the authoritative institutional PDF.',
  },
  {
    vaultDocId: 'DOC-02',
    vaultFile: '02_Pre_Resume.pdf',
    rehearsalFiles: ['site/campus/files/omar-02-pre-resume.pdf', 'site/campus/files/marian-02-pre-resume.pdf'],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-04'],
    note: 'Fictional pre-placement resumes do not substitute for institutional learner baseline submissions.',
  },
  {
    vaultDocId: 'DOC-03',
    vaultFile: '03_Post_Resume.pdf',
    rehearsalFiles: ['site/campus/files/omar-03-post-resume.pdf', 'site/campus/files/marian-03-post-resume.pdf'],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-04'],
    note: 'Fictional post-placement resumes illustrate revision structure only.',
  },
  {
    vaultDocId: 'DOC-04',
    vaultFile: '04_Post_Placement_Report.pdf',
    rehearsalFiles: [
      'site/campus/files/omar-04-placement-report.pdf',
      'site/campus/files/marian-04-placement-report.pdf',
      'site/campus/files/omar-05-partner-brief.pdf',
      'site/campus/files/omar-06-counts.csv',
      'site/campus/files/omar-07-scorecard.pdf',
    ],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-04', 'G-05'],
    note: 'Illustrative scorecard (24/28) and reconstructed partner exhibits are teaching examples; Gate G-05 requires an approved HCT rubric and calibration record.',
  },
  {
    vaultDocId: 'DOC-05',
    vaultFile: '05_Presenter_Cue_Card.pdf',
    rehearsalFiles: ['site/campus/files/scott-demo-guide.pdf'],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-01', 'G-06'],
    note: "Scott's timed rehearsal cue card is public demo guidance; DOC-05 tracks the authorised institutional presenter brief.",
  },
  {
    vaultDocId: 'DOC-06',
    vaultFile: '06_Facilitator_Run_Sheet.pdf',
    rehearsalFiles: ['site/campus/files/career-readiness-demo-pack.zip'],
    rehearsalFictionalOnly: true,
    satisfiesVaultSlot: false,
    relatedGates: ['G-04', 'G-06'],
    note: 'Rehearsal pack START_HERE.txt documents workshop procedure; DOC-06 tracks the approved institutional facilitator run sheet.',
  },
];

export interface PersonaCrosswalkRow {
  id: 'omar' | 'marian' | 'mariam-ahmed';
  displayName: string;
  kind: 'fictional-rehearsal-learner' | 'archive-film-characters';
  origin: string;
  mediaRef: string | null;
  note: string;
}

/** Matches Hardonian/hct-ametros-fieldwork ECOSYSTEM.json personaCrosswalk verbatim in role & identity separation. */
export const PERSONA_CROSSWALK: PersonaCrosswalkRow[] = [
  {
    id: 'omar',
    displayName: 'Omar Haddad',
    kind: 'fictional-rehearsal-learner',
    origin: 'Fictional adaptation of the International Development Partnerships Co-op kit (originally named Scott Fraser) at Cedar Quay Partnerships (Toronto / Amman).',
    mediaRef: 'site/campus/media/omar.mp4',
    note: 'Used across both the live Fieldwork campus and Project APEX learner journey. The 24/28 (85.7%) scorecard in omar-07-scorecard.pdf is an illustrative teaching example only.',
  },
  {
    id: 'marian',
    displayName: 'Marian Mansour',
    kind: 'fictional-rehearsal-learner',
    origin: 'Fictional Dubai logistics dispatch handover learner newly adapted for the Fieldwork portable rehearsal pack.',
    mediaRef: null,
    note: 'Rehearses English/draft Arabic text-mode parity; bilingual reviewer and HCT staging tests remain unverified (Gate G-08).',
  },
  {
    id: 'mariam-ahmed',
    displayName: 'Mariam (avatar guide) & Ahmed (learner)',
    kind: 'archive-film-characters',
    origin: 'Earlier illustrated logistics walkthrough preserved in the Film room archive.',
    mediaRef: 'site/campus/media/archive.mp4',
    note: "Project APEX's second learner journey tracks Mariam from the Film room listing alongside Ahmed; distinct from Marian Mansour in the portable rehearsal pack.",
  },
];

export interface TechnicalReadinessSurface {
  id: string;
  surface: string;
  status: string;
  endpointOrCommand: string;
  url: string | null;
  notes: string;
}

/** Aligned with hct-ametros-fieldwork/docs/GO_LIVE_READINESS.md Section 1. */
export const TECHNICAL_READINESS_SURFACES: TechnicalReadinessSurface[] = [
  {
    id: 'apex-primary',
    surface: 'Project APEX (Primary Live App)',
    status: 'Live (Vercel + GitHub Pages)',
    endpointOrCommand: 'https://apex-career-readiness.vercel.app/ · https://hardonian.github.io/apex-career-readiness/',
    url: 'https://hardonian.github.io/apex-career-readiness/',
    notes: 'Built from Hardonian/apex-career-readiness; typecheck, Vitest suites, build, Playwright E2E, and CI green.',
  },
  {
    id: 'fieldwork-mirror',
    surface: 'Fieldwork Mirror & Rehearsal Pack',
    status: 'Live (GitHub Pages)',
    endpointOrCommand: FIELDWORK_PAGES_URLS.hub,
    url: FIELDWORK_PAGES_URLS.hub,
    notes: 'Hub, /campus/ (/site/campus/), /portable/, /workspace/ (/site/workspace/), ECOSYSTEM.json, zero local 404s, CI green.',
  },
  {
    id: 'private-vault',
    surface: 'Private Evidence Vault',
    status: 'Ready & Armed (PRIVATE)',
    endpointOrCommand: 'verify_sources.py --lock',
    url: null,
    notes: '%PDF- validation, zero-PII verification.json handoff, unit tests and CI green; URL intentionally omitted in public UI.',
  },
  {
    id: 'integrity-bridge',
    surface: 'Cross-Repo Integrity Bridge',
    status: 'Verified',
    endpointOrCommand: 'scripts/verify.py --check-siblings & check-interconnect.py',
    url: null,
    notes: '120/120 SHA-256 checksums verified in Fieldwork; zero PII or fictional PDF leakage into vault; 0/9 baseline preserved.',
  },
  {
    id: 'offline-server',
    surface: 'Offline In-Room Rehearsal Server',
    status: 'Ready',
    endpointOrCommand: 'python3 scripts/serve.py (127.0.0.1:8080)',
    url: null,
    notes: 'Serves /, /campus/, /portable/, /workspace/, /_next/static/*, /favicon.svg on a single loopback port for air-gapped rooms.',
  },
  {
    id: 'chatgpt-artifact',
    surface: 'Hosted ChatGPT.site Artifact',
    status: 'External / Partial',
    endpointOrCommand: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/',
    url: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/',
    notes: 'Live campus modules return HTTP 200; /campus/downloads/* paths still return 404 on that host (tracked by EV-016).',
  },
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
    role: 'Stateful operational work simulation grading resulting business state rather than narrative polish.',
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
