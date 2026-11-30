import type { EvidenceState } from './types';

export const FIELDWORK_PAGES_BASE = 'https://hardonian.github.io/hct-ametros-fieldwork';

export const FIELDWORK_PAGES_URLS = {
  hub: `${FIELDWORK_PAGES_BASE}/`,
  campus: `${FIELDWORK_PAGES_BASE}/site/campus/`,
  cinema: `${FIELDWORK_PAGES_BASE}/site/campus/#cinema`,
  portable: `${FIELDWORK_PAGES_BASE}/portable/`,
  workspaceSnapshot: `${FIELDWORK_PAGES_BASE}/site/workspace/`,
  ecosystemJson: `${FIELDWORK_PAGES_BASE}/ECOSYSTEM.json`,
  goLiveRunbookUrl: `${FIELDWORK_PAGES_BASE}/docs/GO_LIVE_READINESS.md`,
} as const;

export interface FilmRoomMedia {
  id: 'omar' | 'archive' | 'broll';
  title: string;
  video: string;
  captions: string;
  transcript: string;
  chapters: string | null;
  videoBytes: number;
  sha256Prefix: string;
  sha256: string;
  state: EvidenceState;
  evidenceId: 'EV-008';
  liveUrl: string;
  mirrorCinemaUrl: string;
  transcriptUrl: string;
  mirrorTranscriptUrl: string;
  role: string;
}

export const FILM_ROOM_MEDIA: FilmRoomMedia[] = [
  {
    id: 'omar',
    title: 'Omar · Narrated English co-op rehearsal',
    video: 'omar.mp4',
    captions: 'omar.vtt',
    transcript: 'omar.txt',
    chapters: 'omar-chapters.vtt',
    videoBytes: 1797146,
    sha256Prefix: '2a5bece2fe1e',
    sha256: '2a5bece2fe1e1e4e81175d63fb174095e6c95a7823472384aec797d838214110',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    mirrorCinemaUrl: `${FIELDWORK_PAGES_BASE}/site/campus/#cinema`,
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/omar.txt',
    mirrorTranscriptUrl: `${FIELDWORK_PAGES_BASE}/site/campus/media/omar.txt`,
    role: 'Demonstrates role input, adaptive coaching conversation and debrief rehearsal (fictional case).',
  },
  {
    id: 'archive',
    title: 'Ahmed & Mariam · Illustrated logistics archive',
    video: 'archive.mp4',
    captions: 'archive.vtt',
    transcript: 'archive.txt',
    chapters: 'archive-chapters.vtt',
    videoBytes: 15190030,
    sha256Prefix: '6c56c47bc306',
    sha256: '6c56c47bc306bb22de08ec8a31bffbf616ea60e4692b266afd41558639e56707',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    mirrorCinemaUrl: `${FIELDWORK_PAGES_BASE}/site/campus/#cinema`,
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/archive.txt',
    mirrorTranscriptUrl: `${FIELDWORK_PAGES_BASE}/site/campus/media/archive.txt`,
    role: 'Earlier logistics concept where Mariam is the avatar guide and Ahmed is the learner.',
  },
  {
    id: 'broll',
    title: 'Presentation cutaways & environment reel',
    video: 'broll.mp4',
    captions: 'broll.vtt',
    transcript: 'broll.txt',
    chapters: null,
    videoBytes: 1596731,
    sha256Prefix: '7e3d110c3866',
    sha256: '7e3d110c38664a66723742c820a14d4612f7eb12b8f9027e8799c69db518188c',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    mirrorCinemaUrl: `${FIELDWORK_PAGES_BASE}/site/campus/#cinema`,
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/broll.txt',
    mirrorTranscriptUrl: `${FIELDWORK_PAGES_BASE}/site/campus/media/broll.txt`,
    role: 'Silent/ambient visual cutaways from the hosted campus film room.',
  },
];

export const recoveredDocUrl = (file: string): string =>
  `https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/files/${encodeURIComponent(file)}`;

export const publishedDocUrl = (file: string): string =>
  `${FIELDWORK_PAGES_BASE}/site/campus/files/${encodeURIComponent(file)}`;
