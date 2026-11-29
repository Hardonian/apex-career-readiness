import type { Pathway } from './types';

export const STRATEGIC_QUESTIONS = [
  {
    id: 'why-mgh',
    question: 'Why McGraw Hill?',
    answer: 'Career readiness and employability extend beyond courseware into an area with institutional demand. Distribution leverage, integration opportunities and recurring commercial potential are plausible but unquantified here. The evidence needed is a defined institution pipeline, a validated adoption path and agreed commercial terms.',
    evidenceIds: ['EV-011', 'EV-012'],
  },
  {
    id: 'why-ametros',
    question: 'Why Ametros Learning and Yuta?',
    answer: 'The observed capability is an authentic conversational coaching demonstration with resume and role inputs. Product maturity, adaptive behaviour, integration maturity and vendor concentration risk remain unvalidated. No technical differentiation claim is made without a comparative test.',
    evidenceIds: ['EV-008', 'EV-009', 'EV-012'],
  },
  {
    id: 'why-hct',
    question: 'Why HCT?',
    answer: 'The institution context is apprenticeship and employability, with faculty and employer engagement. Total institutional enrolment is not treated as confirmed addressable pilot participation; the eligible cohort is an unresolved input in the commercial model.',
    evidenceIds: ['EV-002', 'EV-004'],
  },
  {
    id: 'why-now',
    question: 'Why now?',
    answer: 'The decision point is a controlled pilot: nine named gates are open and delivery is sequenced LMS-first. Timing is driven by the availability of evidence and the opportunity cost of delaying a decision, not by a generic claim about AI transformation.',
    evidenceIds: ['EV-002', 'EV-004', 'EV-005'],
  },
];

export const DECISION = {
  recommendation: 'Proceed with an appropriately approved faculty-led rehearsal.',
  hold: 'Hold live student enrolment until the critical gates are met.',
  defer: 'Defer unsupported claims, CONNECT placement decisions and premature expansion.',
  basis: '0 of 9 gates verified; 0 of 21 evidence records verified; LMS delivery first; CONNECT evaluated separately.',
  source: 'https://hct-ametros-readiness.hardonia.chatgpt.site/workspace',
};

export const PATHWAYS: Pathway[] = [
  {
    id: 'p1', name: 'Limited educational pilot', nature: 'operational',
    benefit: 'Controlled evidence generation with faculty leadership and defined exit criteria.',
    dependencies: 'Approved scope, named owners, LMS access, assessment rubric.',
    evidenceNeeded: 'Closure of all nine pilot gates.',
    implication: 'Recommended path for the next decision; no commercial commitment implied.',
  },
  {
    id: 'p2', name: 'Commercial distribution partnership', nature: 'exploratory',
    benefit: 'Potential reach through existing institutional relationships.',
    dependencies: 'Validated outcomes, agreed revenue share, support model.',
    evidenceNeeded: 'Pilot evidence and commercial terms.',
    implication: 'Exploratory only until pilot results exist.',
  },
  {
    id: 'p3', name: 'Preferred technology partnership', nature: 'exploratory',
    benefit: 'Closer alignment of roadmap and integration.',
    dependencies: 'Integration test results, technical due diligence.',
    evidenceNeeded: 'LTI and LMS validation evidence.',
    implication: 'Exploratory; no exclusivity assumed.',
  },
  {
    id: 'p4', name: 'Embedded product integration', nature: 'exploratory',
    benefit: 'Career-readiness capability inside existing learning products.',
    dependencies: 'Product fit, identity model, data boundaries, roadmap capacity.',
    evidenceNeeded: 'Architecture review and pilot evidence.',
    implication: 'Exploratory; CONNECT placement remains open.',
  },
  {
    id: 'p5', name: 'Joint development arrangement', nature: 'exploratory',
    benefit: 'Shared investment in scenario and competency content.',
    dependencies: 'IP terms, governance, funding commitment.',
    evidenceNeeded: 'Negotiated terms and validated demand.',
    implication: 'Exploratory; no approved initiative.',
  },
  {
    id: 'p6', name: 'Strategic investment exploration', nature: 'exploratory',
    benefit: 'Optional pathway if evidence and fit are strong.',
    dependencies: 'Financial, technical and legal due diligence.',
    evidenceNeeded: 'Full diligence record.',
    implication: 'Exploratory strategic option, not an approved transaction.',
  },
  {
    id: 'p7', name: 'Acquisition assessment', nature: 'exploratory',
    benefit: 'Long-term optionality only.',
    dependencies: 'Valuation, IP, security and integration review.',
    evidenceNeeded: 'Independent assessment.',
    implication: 'Exploratory; no mandate or valuation is assumed.',
  },
];

export const EXPANSION_MARKETS = [
  { name: 'Canadian higher education', status: 'prospective', note: 'No confirmed relationship asserted.' },
  { name: 'United States institutions', status: 'prospective', note: 'No confirmed relationship asserted.' },
  { name: 'McGraw Hill Australia', status: 'prospective', note: 'Internal adjacency; no approved initiative.' },
  { name: 'UAE institutions', status: 'prospective', note: 'No confirmed relationship asserted.' },
  { name: 'Saudi Arabian institutions', status: 'prospective', note: 'No confirmed relationship asserted.' },
  { name: 'Niagara College international partnerships', status: 'prospective', note: 'Source conversation references relevant partnerships; no relationship verified here.' },
];

export const INTEGRATION_LAYERS = [
  { name: 'HCT LMS', state: 'vendor-reported', note: 'LMS-first delivery sequencing is verified; the technical integration result is not.' },
  { name: 'LTI 1.3 Advantage', state: 'vendor-reported', note: 'Requires institutional test before production approval.' },
  { name: 'Blackboard', state: 'vendor-reported', note: 'Named in directive; no institutional validation record available.' },
  { name: 'Deep linking', state: 'vendor-reported', note: 'Requires LMS test.' },
  { name: 'Assignment and Grade Services', state: 'vendor-reported', note: 'Requires rubric and scoring validation (G-05).' },
  { name: 'Names and Role Provisioning', state: 'vendor-reported', note: 'Requires LMS test and privacy approval (G-07).' },
  { name: 'Competency evidence', state: 'blocked', note: 'No approved rubric or calibrated score available.' },
  { name: 'Reporting', state: 'blocked', note: 'Instructor reporting validation outstanding (G-06).' },
  { name: 'Identity and authentication', state: 'blocked', note: 'Security scope and approval outstanding (G-07).' },
];
