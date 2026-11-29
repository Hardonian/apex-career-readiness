export interface PilotMilestone {
  weeks: string;
  title: string;
  owners: string;
  detail: string;
  state: 'proposed';
}

export interface ContinuationCriterion {
  metric: string;
  detail: string;
  state: 'proposed';
}

export interface TimedRunBeat {
  time: string;
  name: string;
  action: string;
  say: string;
}

export const PILOT_MILESTONES: PilotMilestone[] = [
  {
    weeks: 'Weeks 1–2',
    title: 'Charter and staging',
    owners: 'Regional lead, HCT & delivery lead',
    detail: 'Confirm budget authority and named approvers (G-01, G-02). Launch both learner and faculty roles in a Blackboard staging course using fictional accounts (G-03).',
    state: 'proposed',
  },
  {
    weeks: 'Weeks 3–4',
    title: 'Uncoached baseline',
    owners: 'Faculty coordinator & technical lead',
    detail: 'Lock four original answers and the seven-domain rubric version before coaching opens. Time a comparable manual review baseline.',
    state: 'proposed',
  },
  {
    weeks: 'Weeks 5–12',
    title: 'Placement and calibration',
    owners: 'Placement office, supervisors & faculty',
    detail: 'Keep workplace hours and supervisor records in the existing system. Calibrate two role packs using 30 transcripts and three blinded assessors (G-05).',
    state: 'proposed',
  },
  {
    weeks: 'Weeks 13–14',
    title: 'Debrief and moderation',
    owners: 'Learners & faculty',
    detail: 'Probe personal actions in updated documents. Moderate the evidence, record overrides and release the agreed local review (G-06).',
    state: 'proposed',
  },
  {
    weeks: 'Weeks 15–16',
    title: 'Continuation decision',
    owners: 'HCT sponsor & McGraw Hill leadership',
    detail: 'Review completion, reviewer time, quality, actual costs and template reuse. Record a dated proceed, revise or stop decision (G-09).',
    state: 'proposed',
  },
];

export const CONTINUATION_CRITERIA: ContinuationCriterion[] = [
  { metric: '≥85% paired completion', detail: 'Count unique enrolled learners completing both baseline and debrief; report withdrawals separately.', state: 'proposed' },
  { metric: '≥85% faculty agreement', detail: 'Use one rubric band for the pilot; the 30-transcript calibration uses half a band with zero poor responses rated proficient.', state: 'proposed' },
  { metric: '≥30% less review time', detail: 'Compare matched tasks (a 25-minute manual baseline implies a 17.5-minute target); validate the sample first.', state: 'proposed' },
  { metric: '≥4 / 5 usefulness', detail: 'Ask faculty and coordinators for ratings, response counts and one concrete example of an evidence-informed decision.', state: 'proposed' },
  { metric: '≥99.5% availability', detail: 'Log the measured interval and launches; reconcile sessions to retrievable transcripts with zero lost records.', state: 'proposed' },
  { metric: '≥70% template reuse', detail: 'Agree a denominator for template components and record configuration hours in a second programme.', state: 'proposed' },
];

export const TIMED_RUN_SHEET: TimedRunBeat[] = [
  {
    time: '0:00–0:35',
    name: 'Give the audience a question',
    action: 'Show Omar’s profile and set the interview language to English.',
    say: 'If you were Omar’s faculty assessor, what would convince you he could check a partner’s claim? Let’s look at what he brought before his placement and what he could explain after it.',
  },
  {
    time: '0:35–1:40',
    name: 'Capture the starting point',
    action: 'Open Omar’s job description and pre-placement résumé. Run one baseline question; in a scored trial, capture all four before releasing coaching.',
    say: 'He’s a business co-op student in Toronto. He can compare transit fares in Excel and handle a room change at a welcome desk. I’ll let him answer before anybody helps him.',
  },
  {
    time: '1:40–2:20',
    name: 'Try a coaching follow-up',
    action: 'After locking the baseline, open guided practice and ask for the source of the room change.',
    say: 'Which part did you actually own? That question belongs in practice after the original answer is saved. We can come back to exactly what he said the first time.',
  },
  {
    time: '2:20–3:45',
    name: 'Work the post-placement question',
    action: 'Open the post résumé and placement report. Before showing the answer, invite the room to choose which two percentages they would compare.',
    say: 'Here’s the part I’d pause on. Toronto says 80%. Amman says 90%. Omar had Amman ahead until he checked who was in each group. What does the twenty count?',
  },
  {
    time: '3:45–4:40',
    name: 'Press on the outcome',
    action: 'Display the two comparable rows. Ask who sent the brief and whether anyone found a job because of it.',
    say: 'Omar did the checking. His officer decided to send the brief. If he says the programme improved, I’d ask him what he saw before his term ended. That’s the difference I want the assessor to hear.',
  },
  {
    time: '4:40–5:40',
    name: 'Hand judgement to faculty',
    action: 'Open the worked score and evidence. Try a lower band on digital literacy if the reconstructed sheet does not meet the faculty evidence threshold; add a reason.',
    say: 'My worked example comes to 24 of 28. Three criteria have a four. If you need the learner’s own spreadsheet or a supervisor observation before giving a four, change the band and tell us why.',
  },
  {
    time: '5:40–6:25',
    name: 'Replay as a text conversation',
    action: 'Switch to Marian’s Dubai logistics case. Read the English prompt or its draft Arabic version; allow quiet writing time before the reply.',
    say: 'Suppose the call drops in Dubai. Marian can still check the reference, contact dispatch and explain the next update. The prompt and evidence standard stay the same.',
  },
  {
    time: '6:25–7:00',
    name: 'Ask for the next decision',
    action: 'Open the Gate Board and confirm the owner for each acceptance test.',
    say: 'Can we identify one funded cohort, a faculty rubric lead, three reviewers for calibration and an LMS lead for the rehearsal? Before students start, we need the approved rubric, data approval and a dated staging result.',
  },
];

export const DECISION_OUTCOMES = [
  'Proceed with a faculty rehearsal',
  'Request a scoped cohort proposal',
  'Hold live enrolment',
  'Defer expansion',
] as const;
