/**
 * Recognised frameworks. All facts here were sourced from primary pages on
 * 2026-11-29. See docs/FRAMEWORK_SOURCES.md for full citations and licence notes.
 *
 * These frameworks provide a common vocabulary. Adopting or aligning to them does
 * NOT close pilot gate G-05, which still requires an approved rubric and
 * calibration evidence from HCT.
 */

export type FrameworkId = 'nace' | 'aacu-value' | 'qfe';

export interface Competency {
  id: string;
  name: string;
  summary: string;
  underReview?: boolean;
}

export interface Framework {
  id: FrameworkId;
  name: string;
  owner: string;
  version: string;
  sourceUrl: string;
  accessedOn: string;
  licence: string;
  adoption: string;
  purpose: string;
  state: 'verified';
}

export const FRAMEWORKS: Framework[] = [
  {
    id: 'nace',
    name: 'NACE Career Readiness Competencies',
    owner: 'National Association of Colleges and Employers (NACE)',
    version: 'Eight competencies; official PDF revised October 2026',
    sourceUrl: 'https://www.naceweb.org/career-readiness/competencies/career-readiness-defined/',
    accessedOn: '2026-11-29',
    licence: 'NACE materials are for noncommercial use only; reprint credit required. No NACE PDF is bundled here.',
    adoption: '83.3% of 448 responding colleges were implementing career readiness competencies (NACE Career Services Benchmarks Quick Poll, fielded 12 Aug–6 Sep 2025, published 30 Sep 2025).',
    purpose: 'Employer-facing common language for eight transferable competencies across industries and job levels.',
    state: 'verified',
  },
  {
    id: 'aacu-value',
    name: 'AAC&U VALUE Rubrics',
    owner: 'American Association of Colleges and Universities (AAC&U)',
    version: '16 rubrics; most published 2009, Global Learning 2014',
    sourceUrl: 'https://www.aacu.org/value/rubrics',
    accessedOn: '2026-11-29',
    licence: 'CC BY-NC-SA 4.0. Adaptations require attribution, licence link and notice of changes; noncommercial use only without written permission.',
    adoption: 'AAC&U reports 875,000+ downloads, 3,000+ institutions and 160+ countries; rubrics were field-tested on 150+ campuses.',
    purpose: 'Faculty-developed rubrics for authentic assessment of cross-cutting undergraduate learning outcomes.',
    state: 'verified',
  },
  {
    id: 'qfe',
    name: 'Qualifications Framework for the Emirates (QFEmirates)',
    owner: 'United Arab Emirates Cabinet',
    version: 'Cabinet Resolution No. (106) of 2024; eight levels',
    sourceUrl: 'https://www.uaelegislation.gov.ae/en/legislations/2615/download',
    accessedOn: '2026-11-29',
    licence: 'Official government instrument. HCT states its bachelor programs are aligned to QFE levels.',
    adoption: 'National reference for general, higher, technical, vocational and professional education in the UAE.',
    purpose: 'Jurisdictional qualification levels defining knowledge, skills and competencies at each level.',
    state: 'verified',
  },
];

/** NACE competency names and one-line paraphrases; sample behaviours are NOT reproduced. */
export const NACE_COMPETENCIES: Competency[] = [
  { id: 'N1', name: 'Career + Self-Development', summary: 'Continual learning, self-awareness, career planning and professional networking.' },
  { id: 'N2', name: 'Communication', summary: 'Clear exchange of information, ideas and perspectives across modes and audiences.' },
  { id: 'N3', name: 'Critical Thinking', summary: 'Logical analysis of context and information to make decisions and solve problems.' },
  { id: 'N4', name: 'Equity + Inclusion', summary: 'Awareness and skills for equitable engagement across cultures and backgrounds.', underReview: true },
  { id: 'N5', name: 'Leadership', summary: 'Using personal and team strengths to achieve shared organisational goals.' },
  { id: 'N6', name: 'Professionalism', summary: 'Effective work habits, integrity and accountability in differing work environments.' },
  { id: 'N7', name: 'Teamwork', summary: 'Collaborative relationships, shared responsibility and respect for diverse viewpoints.' },
  { id: 'N8', name: 'Technology', summary: 'Ethical and effective use of technology to complete tasks and support decisions.' },
];

export const VALUE_COUNT_NOTE = 'AAC&U describes the collection as 16 VALUE rubrics, while the current rubrics page lists 17 named entries including Quantitative Literacy 2.0. This app records the published names verbatim and does not resolve the discrepancy on AAC&U\'s behalf.';

export const VALUE_RUBRICS = [
  'Creative Thinking', 'Critical Thinking', 'Inquiry and Analysis', 'Problem Solving',
  'Oral Communication', 'Reading', 'Written Communication',
  'Information Literacy', 'Integrative Learning', 'Quantitative Literacy', 'Quantitative Literacy 2.0',
  'Civic Engagement (Local and Global)', 'Ethical Reasoning', 'Global Learning',
  'Intercultural Knowledge and Competence', 'Foundations and Skills for Lifelong Learning', 'Teamwork',
];

/** Seven domains sampled in the recovered illustrative scorecard. */
export const CROSSWALK = [
  {
    domain: 'Professional Communication & Collaboration',
    nace: ['N2 Communication', 'N7 Teamwork'],
    value: ['Written Communication', 'Oral Communication', 'Teamwork'],
    note: 'Written evidence is present; oral presentation and networking require separate evidence in the source scorecard.',
  },
  {
    domain: 'Critical Thinking & Problem-Solving',
    nace: ['N3 Critical Thinking'],
    value: ['Critical Thinking', 'Problem Solving', 'Inquiry and Analysis'],
    note: 'Denominator correction is evidenced; consistency across placements is not.',
  },
  {
    domain: 'Technology & Digital Literacy',
    nace: ['N8 Technology'],
    value: ['Information Literacy', 'Quantitative Literacy'],
    note: 'Source scorecard uses a reconstructed sheet, not independently observed learner performance.',
  },
  {
    domain: 'Teamwork & Collaboration',
    nace: ['N7 Teamwork'],
    value: ['Teamwork'],
    note: 'A single work episode; sustained consensus-building is not evidenced.',
  },
  {
    domain: 'Leadership',
    nace: ['N5 Leadership'],
    value: ['Foundations and Skills for Lifelong Learning'],
    note: 'One decision is documented; a second decision under pressure is not.',
  },
  {
    domain: 'Professionalism',
    nace: ['N6 Professionalism'],
    value: ['Ethical Reasoning'],
    note: 'Mapper treats Ethical Reasoning as partial alignment only; the source does not claim it.',
  },
  {
    domain: 'Career Development & Self- Awareness',
    nace: ['N1 Career + Self-Development'],
    value: ['Foundations and Skills for Lifelong Learning'],
    note: 'Reflection is evidenced; repeated use of the learning is not.',
  },
];

export const UNMAPPED_NACE = {
  competency: 'N4 Equity + Inclusion',
  reason: 'No sampled criterion in the recovered illustrative scorecard addresses this competency. NACE marks it as under review. Absence of a criterion is not a score of zero.',
};

export const LEVEL_NOTE = {
  illustrative: 'HCT suggested rubric: 4 Proficient, 3 Competent, 2 Progressing, 1 Needs Improvement, 0 Not Evident.',
  recognised: 'AAC&U VALUE uses benchmark / milestone / capstone performance levels.',
  guard: 'The scales are structurally comparable but not equivalent. No score conversion is performed and no band is transferred between frameworks.',
};

export const FRAMEWORK_GUARD =
  'Alignment to a recognised framework gives a common vocabulary. It does not provide calibration evidence, an approved institutional rubric or a validated outcome. Pilot gate G-05 stays at zero verified.';

export const FRAMEWORK_EVIDENCE_IDS = ['EV-022', 'EV-023', 'EV-024'];
