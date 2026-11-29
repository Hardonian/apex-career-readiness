import type { Zone } from './types';

export const ZONES: Zone[] = [
  {
    id: 'arrival', index: 1, code: 'Z-01', title: 'Arrival & orientation', shortTitle: 'Arrival',
    station: 'Briefing dock',
    summary: 'Establishes the career-readiness problem, the HCT context, the Ametros role and what a visitor can verify here. A repeat visitor can bypass the sequence; an executive can jump directly to the decision.',
    reality: 'current', accent: '#E0A458', position: [-18, -14],
    capabilities: [
      { label: 'Six-station campus route', state: 'verified', note: 'Observed on the live Fieldwork site.' },
      { label: 'Presenter shortcut to decision', state: 'planned', note: 'Executive mode is implemented here; live-site parity not yet confirmed.' },
      { label: 'Cinematic opening sequence', state: 'illustrative', note: 'Camera move and narration are design intent, not a shipped asset.' },
    ],
    evidenceIds: ['EV-001', 'EV-004'],
    question: 'Why should leadership spend time here?',
    answer: 'Because the decision is already framed: LMS delivery first, CONNECT evaluated separately, and nine named gates are still unverified. A leader can inspect that framing instead of accepting a narrative.',
  },
  {
    id: 'learner', index: 2, code: 'Z-02', title: 'University & learner district', shortTitle: 'Learner district',
    station: 'Interview studio',
    summary: 'The higher-education setting: career services, faculty preparation, student onboarding, apprenticeship readiness, competency assessment, employer engagement and international learner support. Each item is marked by what is demonstrated versus proposed.',
    reality: 'current', accent: '#C8C2B6', position: [-6, -18],
    capabilities: [
      { label: 'Role pack and pre-interview preparation', state: 'verified', note: 'Live site exposes "Open role pack" at the briefing dock.' },
      { label: 'Pre/post coaching journey', state: 'available-unvalidated', note: 'Omar and Marian document sets were recovered from the shipped pack; no validated outcome is claimed.' },
      { label: 'Faculty preparation environment', state: 'proposed', note: 'Proposed for pilot evaluation.' },
      { label: 'International learner support', state: 'available-unvalidated', note: 'Draft Arabic exchange recovered; bilingual review and HCT staging tests remain open.' },
    ],
    evidenceIds: ['EV-001', 'EV-007', 'EV-010'],
    question: 'What does a learner actually do?',
    answer: 'The demonstrable path is: open the role pack, compare a resume against the role, rehearse a coaching conversation, then review a revised document. Scores are deliberately absent until an approved rubric and source result exist.',
  },
  {
    id: 'yuta-lab', index: 3, code: 'Z-03', title: 'Yuta simulation laboratory', shortTitle: 'Yuta lab',
    station: 'Debrief lab',
    summary: 'The centrepiece. Authentic recording is preferred over speculative effect: preparation, role interpretation, resume evaluation, adaptive conversational coaching, targeted feedback, post-session improvement and placement readiness are shown as a sequence with evidence state attached to each step.',
    reality: 'current', accent: '#4FB8B0', position: [6, -18],
    capabilities: [
      { label: 'Film room with three recordings', state: 'verified', note: 'Observed on the live site: narrated rehearsal, illustrated archive, presentation cutaways.' },
      { label: 'Original video files', state: 'verified', note: 'MP4, VTT captions, chapter maps and transcripts recovered and mirrored; this app links to the authoritative film room and re-encodes nothing.' },
      { label: 'Live adaptive API integration', state: 'blocked', note: 'No authorized API integration or credentials available.' },
      { label: 'Local scripted simulation', state: 'illustrative', note: 'Not implemented; scripted replies must never be presented as live AI.' },
    ],
    evidenceIds: ['EV-008', 'EV-009', 'EV-010'],
    question: 'Is the coaching capability real?',
    answer: 'Recorded demonstration material is real and reachable. Independent validation of adaptive behaviour, scoring consistency and live operation is not available, so those claims stay qualified and linked to the film room rather than presented as product performance.',
  },
  {
    id: 'workplace', index: 4, code: 'Z-04', title: 'Workplace simulation district', shortTitle: 'Workplace',
    station: 'Placement quay',
    summary: 'Potential settings: business administration, international business, economics and development, healthcare administration, hospitality, customer service, financial services, industrial and technical workplaces, and professional communication. Only evidence-backed scenarios are presented as available.',
    reality: 'current', accent: '#8FA6B8', position: [18, -14],
    capabilities: [
      { label: 'Placement quay station', state: 'verified', note: 'Observed on the live site.' },
      { label: 'Omar co-op debrief recording', state: 'verified', note: 'omar.mp4 recovered with VTT captions, chapter markers and a full transcript; demonstration material only.' },
      { label: 'Sector scenarios beyond demonstrated material', state: 'illustrative', note: 'Future application, not a shipped scenario library.' },
    ],
    evidenceIds: ['EV-001', 'EV-008'],
    question: 'Which workplace scenarios exist today?',
    answer: 'Only scenarios visible in the authentic demonstration material are treated as existing. Everything else in this district is explicitly a proposed application of the same coaching pattern.',
  },
  {
    id: 'enterprise', index: 5, code: 'Z-05', title: 'Enterprise strategy centre', shortTitle: 'Enterprise',
    station: 'Faculty desk · Council hall',
    summary: 'A decision environment for strategic fit, partnership structure, commercial opportunity, pilot economics, adoption, integration, operational readiness, risk, differentiation, market expansion and corporate development. It is fully usable without rendering the 3D world.',
    reality: 'current', accent: '#D4C9A8', position: [12, 12],
    capabilities: [
      { label: 'Faculty desk and Council hall stations', state: 'verified', note: 'Observed on the live site.' },
      { label: 'Portable presentation ZIP', state: 'verified', note: 'Download link observed: Fieldwork-Presentation.zip.' },
      { label: 'Budget, delivery and leadership decision sheet', state: 'verified', note: 'Observed in the facilitator desk of the live site.' },
      { label: 'Commercial model', state: 'proposed', note: 'Implemented as an explicit assumption model, not market research.' },
    ],
    evidenceIds: ['EV-001', 'EV-002', 'EV-011'],
    question: 'What decision is being asked for?',
    answer: 'Whether to proceed with an appropriately approved faculty-led rehearsal, hold live student enrolment until critical gates close, and defer unsupported claims and premature expansion decisions.',
  },
  {
    id: 'future', index: 6, code: 'Z-06', title: 'Future innovation district', shortTitle: 'Future',
    station: 'New · labelled horizon',
    summary: 'Adjacent possibilities: AI-assisted apprenticeship preparation, adaptive professional coaching, global communication skills, digital human interfaces, multilingual learning, workforce readiness intelligence, simulation-driven development, employer competency alignment and McGraw Hill product integration. Every item is illustrative.',
    reality: 'horizon', accent: '#7FB8D4', position: [-12, 12],
    capabilities: [
      { label: 'Apprenticeship preparation extension', state: 'illustrative', note: 'Concept only.' },
      { label: 'Multilingual coaching parity', state: 'illustrative', note: 'Concept only; language parity is an open pilot requirement.' },
      { label: 'McGraw Hill product integration', state: 'illustrative', note: 'Adjacent option, not an approved initiative.' },
      { label: 'Workforce readiness intelligence', state: 'illustrative', note: 'Concept only.' },
    ],
    evidenceIds: ['EV-011', 'EV-012'],
    question: 'What could reasonably come next?',
    answer: 'Extensions of the demonstrated coaching pattern into adjacent readiness workflows. They are shown in a distinct visual and evidence state so they cannot be mistaken for currently functioning product.',
  },
];

export const zoneById = (id: string): Zone | undefined => ZONES.find((z) => z.id === id);
