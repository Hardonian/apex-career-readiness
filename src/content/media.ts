import type { EvidenceState } from './types';

export interface FilmRoomMedia {
  id: 'omar' | 'archive' | 'broll';
  title: string;
  video: string;
  captions: string;
  transcript: string;
  sha256Prefix: string;
  state: EvidenceState;
  evidenceId: 'EV-008';
  liveUrl: string;
  transcriptUrl: string;
  role: string;
}

export const FILM_ROOM_MEDIA: FilmRoomMedia[] = [
  {
    id: 'omar',
    title: 'Omar · Narrated English co-op rehearsal',
    video: 'omar.mp4',
    captions: 'omar.vtt',
    transcript: 'omar.txt',
    sha256Prefix: '2a5bece2fe1e',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/omar.txt',
    role: 'Demonstrates role input, adaptive coaching conversation and debrief rehearsal (fictional case).',
  },
  {
    id: 'archive',
    title: 'Ahmed & Mariam · Illustrated logistics archive',
    video: 'archive.mp4',
    captions: 'archive.vtt',
    transcript: 'archive.txt',
    sha256Prefix: '6c56c47bc306',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/archive.txt',
    role: 'Earlier logistics concept where Mariam is the avatar guide and Ahmed is the learner.',
  },
  {
    id: 'broll',
    title: 'Presentation cutaways & environment reel',
    video: 'broll.mp4',
    captions: 'broll.vtt',
    transcript: 'broll.txt',
    sha256Prefix: '7e3d110c3866',
    state: 'available-unvalidated',
    evidenceId: 'EV-008',
    liveUrl: 'https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema',
    transcriptUrl: 'https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/media/broll.txt',
    role: 'Silent/ambient visual cutaways from the hosted campus film room.',
  },
];

export const recoveredDocUrl = (file: string): string =>
  `https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/portable/files/${encodeURIComponent(file)}`;
