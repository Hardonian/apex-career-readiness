export interface RolePackItem {
  type: 'p' | 'li';
  text: string;
}

export interface RolePackSection {
  heading: string;
  items: RolePackItem[];
}

export interface RolePackDocument {
  id: string;
  title: string;
  label: string;
  stage: 'Pre' | 'Post';
  tag: string;
  subtitle: string;
  intro: string;
  sections: RolePackSection[];
  mirrorFile: string;
}

export interface ArabicPracticeSnippet {
  englishPrompt: string;
  prompt: string;
  englishReply: string;
  reply: string;
  status: string;
}

export interface RolePackPersona {
  id: 'omar' | 'marian';
  name: string;
  arabicName: string;
  location: string;
  language: string;
  role: string;
  organisation: string;
  term: string;
  background: string;
  scenario: string;
  sourceNote: string;
  documents: RolePackDocument[];
  arabicPractice?: ArabicPracticeSnippet;
}

export const ROLE_PACKS: RolePackPersona[] = [
  {
    id: 'omar',
    name: 'Omar Haddad',
    arabicName: 'عمر حداد',
    location: 'Toronto, Canada',
    language: 'English',
    role: 'International Development Partnerships Co-op',
    organisation: 'Cedar Quay Partnerships',
    term: 'January–April 2026 · 16 weeks',
    background: 'Business, international affairs and development economics at Harbour Vale College. Toronto and Amman training partners.',
    scenario: 'A percentage changes when Omar checks who was counted.',
    sourceNote: 'Authored Omar adaptation of the fictional Scott Fraser co-op kit. Figures describe the fictional teaching case.',
    documents: [
      {
        id: 'omar-01-role',
        title: 'International Development Partnerships Co-op',
        label: 'Job description',
        stage: 'Pre',
        tag: 'CEDAR QUAY PARTNERSHIPS  /  STUDENT PLACEMENTS',
        subtitle: 'Toronto, Ontario  ·  Hybrid  ·  January to April 2026  ·  16 weeks',
        intro: 'Our Toronto team works with training providers in Canada and Jordan on a youth employment programme. We are looking for a co-op student who can help programme staff answer a practical question before their next partner call. Where are learners getting stuck between training and interview practice?',
        sections: [
          {
            heading: 'What you’ll work on',
            items: [
              { type: 'li', text: 'Compare the two partners’ monthly participation summaries in Excel. Check who is included in each count and ask the local coordinator when a definition is unclear.' },
              { type: 'li', text: 'Write a one-page brief in plain English. Show the counts behind a percentage, identify anything the figures cannot tell us, and propose one question for the next call.' },
              { type: 'li', text: 'Prepare the agenda with colleagues in Toronto and Amman. Send a short recap naming who agreed to do what and by when.' },
              { type: 'li', text: 'Bring missing information and sensitive requests to the programme officer. Use aggregate figures in shared documents.' },
            ],
          },
          {
            heading: 'What you bring',
            items: [
              { type: 'p', text: 'Current co-op studies in business, economics, international affairs, international development or a related field. You should be comfortable using basic Excel formulas, writing clear English and following up with someone whose schedule differs from yours. Class projects, campus jobs and volunteer experience all count.' },
            ],
          },
          {
            heading: 'Your supervisor and first assignment',
            items: [
              { type: 'p', text: 'You’ll report to the programme officer. Your first assignment is to prepare a comparison for the monthly partner meeting. The officer reviews external communications and makes programme or funding recommendations.' },
            ],
          },
        ],
        mirrorFile: 'omar-01-role.pdf',
      },
      {
        id: 'omar-02-pre-resume',
        title: 'Omar Haddad',
        label: 'Pre-placement résumé',
        stage: 'Pre',
        tag: 'RÉSUMÉ  /  DECEMBER 2025',
        subtitle: 'Toronto, Ontario  ·  Business and international affairs co-op student',
        intro: 'I like figuring out why two people reading the same spreadsheet come away with different answers. I’m interested in how training programmes know whether students can use what they learned.',
        sections: [
          {
            heading: 'Education',
            items: [
              { type: 'p', text: 'Harbour Vale College | Bachelor of Business Administration, co-op' },
              { type: 'p', text: 'Expected graduation, 2027. Focus in international affairs and development economics. Coursework includes applied microeconomics, programme evaluation and international business.' },
            ],
          },
          {
            heading: 'Campus experience',
            items: [
              { type: 'p', text: 'Harbour Vale College | Student services assistant · September to December 2025 · Part time' },
              { type: 'li', text: 'Staffed the welcome desk during orientation. When two sessions moved rooms, checked the changes with the events lead, updated the desk list and walked waiting students to the right room.' },
              { type: 'li', text: 'Wrote a shift note for the next assistant showing the room changes and the one timetable question still waiting for an answer.' },
            ],
          },
          {
            heading: 'Course project',
            items: [
              { type: 'p', text: 'Applied economics | Getting to evening classes' },
              { type: 'p', text: 'Compared the cost of a monthly transit pass with single fares for three sample student schedules. Built the fare table in Excel and explained to classmates why the best choice changed with the number of trips.' },
            ],
          },
          {
            heading: 'Skills',
            items: [
              { type: 'p', text: 'Excel formulas, filters and pivot tables · Short briefing notes · Meeting follow-up · Fluent English' },
            ],
          },
        ],
        mirrorFile: 'omar-02-pre-resume.pdf',
      },
      {
        id: 'omar-03-post-resume',
        title: 'Omar Haddad',
        label: 'Post-placement résumé',
        stage: 'Post',
        tag: 'RÉSUMÉ  /  APRIL 2026',
        subtitle: 'Toronto, Ontario  ·  Business and international affairs co-op student',
        intro: 'Business co-op student with a term of experience preparing partner briefs for a youth employment programme. I work with aggregate counts, question unclear definitions and write meeting notes that people can act on.',
        sections: [
          {
            heading: 'Education',
            items: [
              { type: 'p', text: 'Harbour Vale College | Bachelor of Business Administration, co-op' },
              { type: 'p', text: 'Expected graduation, 2027. Focus in international affairs and development economics. Coursework includes applied microeconomics, programme evaluation and international business.' },
            ],
          },
          {
            heading: 'Co-op experience',
            items: [
              { type: 'p', text: 'Cedar Quay Partnerships | International Development Partnerships Co-op · Toronto, Ontario · January to April 2026' },
              { type: 'li', text: 'Asked a partner coordinator to confirm an ambiguous participant count. Rebuilt the interview-practice comparison using everyone who started at each site.' },
              { type: 'li', text: 'Revised the one-page meeting brief and added the source, date and denominator to the workbook. The programme officer circulated the revised version.' },
            ],
          },
          {
            heading: 'Campus experience & coursework',
            items: [
              { type: 'p', text: 'Harbour Vale College | Student services assistant (Sep–Dec 2025) & Applied economics transit-fare Excel model.' },
            ],
          },
          {
            heading: 'Skills',
            items: [
              { type: 'p', text: 'Excel formulas, filters and pivot tables · Short briefing notes · Meeting follow-up · Fluent English' },
            ],
          },
        ],
        mirrorFile: 'omar-03-post-resume.pdf',
      },
      {
        id: 'omar-04-placement-report',
        title: 'Two sites, two ways of counting',
        label: 'Placement report',
        stage: 'Post',
        tag: 'OMAR HADDAD  /  END OF PLACEMENT',
        subtitle: 'Cedar Quay Partnerships  ·  International Development Partnerships Co-op  ·  April 2026',
        intro: 'The programme officer wanted a one-page brief for a call with our training partners in Toronto and Amman. Both sites ran practice interviews. My job was to compare participation and suggest what to ask next.',
        sections: [
          {
            heading: 'Where my first draft went wrong',
            items: [
              { type: 'p', text: 'Toronto reported that 24 of its 30 starters completed a practice interview, or 80%. Amman’s summary showed 18 of 20, or 90%. My first draft said Amman had higher participation. When I checked the headings, I saw that the 20 referred to course finishers. Toronto had counted everyone who started.' },
            ],
          },
          {
            heading: 'What I did and what my supervisor did',
            items: [
              { type: 'p', text: 'I took the ranking out of the draft. I asked the Amman coordinator one question by email. How many people had started that same cohort? The reply confirmed 25 starters and that the same 18 had completed a practice interview. I updated the workbook to show 18 of 25, or 72%, alongside Toronto’s 24 of 30, or 80%.' },
              { type: 'p', text: 'I added the source, date and group counted beside each figure. I sent the revised brief to the programme officer. She decided to circulate it and used it on the partner call. The coordinators agreed to include both starters and finishers in their next return.' },
            ],
          },
          {
            heading: 'What I can stand behind',
            items: [
              { type: 'p', text: 'I saw the revised brief go out and recorded the agreement in the call notes. My placement ended before the next return. I cannot say whether the partners adopted the change, why participation differed, or whether anyone found a job. Next time I’d check the group behind each percentage before writing the first sentence.' },
            ],
          },
        ],
        mirrorFile: 'omar-04-placement-report.pdf',
      },
    ],
  },
  {
    id: 'marian',
    name: 'Marian Mansour',
    arabicName: 'ماريان منصور',
    location: 'Dubai, United Arab Emirates',
    language: 'English or Arabic text rehearsal',
    role: 'Logistics Operations Co-op',
    organisation: 'Creek Quay Logistics',
    term: '16-week supervised placement',
    background: 'Business student with classroom spreadsheet and service experience. Arabic and English practice dialogue.',
    scenario: 'A warehouse and shipment tracker disagree while a customer waits for a reliable update.',
    sourceNote: 'New fictional learner and employer adapted for this rehearsal. In the earlier recorded concept, Mariam is the avatar guide and Ahmed is the logistics learner.',
    documents: [
      {
        id: 'marian-01-role',
        title: 'Logistics Operations Co-op',
        label: 'Job description',
        stage: 'Pre',
        tag: 'CREEK QUAY LOGISTICS  /  STUDENT PLACEMENTS',
        subtitle: 'Dubai, United Arab Emirates  ·  Dispatch support desk  ·  16-week placement',
        intro: 'The dispatch team needs an apprentice who can explain shipment exceptions clearly when two records disagree. The co-op reports to the shift supervisor. Customer messages use an approved template and an update time the team can keep.',
        sections: [
          {
            heading: 'What you’ll work on',
            items: [
              { type: 'li', text: 'Check the shipment reference, scan time and latest dispatch entry before reporting a delivery status. Record the source of each check.' },
              { type: 'li', text: 'Contact the warehouse or dispatch coordinator when two records disagree. Escalate delivery risk to the duty lead when the shift supervisor is unavailable.' },
              { type: 'li', text: 'Log the next update time and who owns the call-back. Use only details required for the handoff.' },
              { type: 'li', text: 'Help test a checklist for incomplete handoff records under supervision. Report the sample size and the limits of the comparison.' },
            ],
          },
          {
            heading: 'What you bring',
            items: [
              { type: 'p', text: 'Current business or logistics studies, familiarity with a spreadsheet and experience working with a team. Campus projects count. Clear service messages and sound judgement matter more than speaking speed.' },
            ],
          },
          {
            heading: 'What the supervisor owns',
            items: [
              { type: 'p', text: 'The shift supervisor or designated lead approves exceptions and changes to delivery commitments. The apprentice can verify records and promise to provide an update at an agreed time. A confirmed delivery estimate comes from dispatch.' },
            ],
          },
        ],
        mirrorFile: 'marian-01-role.pdf',
      },
      {
        id: 'marian-02-pre-resume',
        title: 'Marian Mansour',
        label: 'Pre-placement résumé',
        stage: 'Pre',
        tag: 'RÉSUMÉ  /  BEFORE PLACEMENT',
        subtitle: 'Dubai, United Arab Emirates  ·  Business student pursuing a logistics co-op',
        intro: 'I like tracing where a piece of information came from. In class I usually have time to check it twice. On placement I want to get better at explaining what I know when a customer needs an answer right away.',
        sections: [
          {
            heading: 'Education',
            items: [
              { type: 'p', text: 'Harbour Trade College | Business diploma, logistics concentration' },
              { type: 'p', text: 'Relevant studies include service operations, Excel and introductory supply-chain management.' },
            ],
          },
          {
            heading: 'Campus experience',
            items: [
              { type: 'p', text: 'Student enterprise fair | Volunteer handoff desk' },
              { type: 'li', text: 'Worked with a teammate to set up the desk before the fair and kept a list of requests for the next shift.' },
              { type: 'li', text: 'Checked an unclear stall number with the event coordinator before directing a visitor. Asked a teammate to cover the desk while I walked the visitor over.' },
            ],
          },
          {
            heading: 'Course project',
            items: [
              { type: 'p', text: 'Delivery tracker exercise' },
              { type: 'p', text: 'Entered shipment references and scan times in a shared spreadsheet. Used filters to find entries with a blank status. I have practised this with classroom data.' },
            ],
          },
          {
            heading: 'Languages and skills',
            items: [
              { type: 'p', text: 'Arabic and English · Spreadsheet filters · Shift notes · Customer updates' },
              { type: 'p', text: 'I can answer a work question by typing when calls break up or when I need a moment to check the wording.' },
            ],
          },
        ],
        mirrorFile: 'marian-02-pre-resume.pdf',
      },
      {
        id: 'marian-03-post-resume',
        title: 'Marian Mansour',
        label: 'Post-placement résumé',
        stage: 'Post',
        tag: 'RÉSUMÉ  /  AFTER PLACEMENT',
        subtitle: 'Dubai, United Arab Emirates  ·  Business student with dispatch support experience',
        intro: 'I completed a supervised logistics placement. I check conflicting records against a reference and timestamp, explain what is still open, and agree on a reliable time to follow up.',
        sections: [
          {
            heading: 'Education',
            items: [
              { type: 'p', text: 'Harbour Trade College | Business diploma, logistics concentration' },
              { type: 'p', text: 'Relevant studies include service operations, Excel and introductory supply-chain management.' },
            ],
          },
          {
            heading: 'Co-op experience',
            items: [
              { type: 'p', text: 'Creek Quay Logistics | Logistics Operations Co-op · 16 weeks' },
              { type: 'li', text: 'Checked a warehouse entry against the shipment tracker and asked dispatch to confirm the latest scan. Recorded the agreed update time while the delivery estimate was open.' },
              { type: 'li', text: 'Referred an unconfirmed delivery risk to the duty lead and wrote the handoff so the next shift could see the outstanding question.' },
              { type: 'li', text: 'Helped test a handoff checklist with my supervisor. Counted incomplete records in two samples of 50 and prepared a short comparison for the team.' },
            ],
          },
          {
            heading: 'Campus experience',
            items: [
              { type: 'p', text: 'Student enterprise fair | Volunteer handoff desk — checked stall numbers with coordinator and maintained shift request lists.' },
            ],
          },
          {
            heading: 'Languages and skills',
            items: [
              { type: 'p', text: 'Arabic and English · Spreadsheet filters · Source and timestamp checks · Customer follow-up' },
            ],
          },
        ],
        mirrorFile: 'marian-03-post-resume.pdf',
      },
      {
        id: 'marian-04-placement-report',
        title: 'When the tracker and warehouse disagree',
        label: 'Placement report',
        stage: 'Post',
        tag: 'MARIAN MANSOUR  /  END OF PLACEMENT',
        subtitle: 'Creek Quay Logistics  ·  Logistics Operations Co-op  ·  Dubai, UAE',
        intro: 'A customer expected a delivery that day. The warehouse record and shipment tracker disagreed, and the shift supervisor was unavailable. My job was to give the customer an accurate update and leave an actionable handoff.',
        sections: [
          {
            heading: 'My response',
            items: [
              { type: 'p', text: 'I matched the shipment reference and checked the timestamps. I asked dispatch to confirm the latest scan. I told the customer we were checking the discrepancy and agreed on a time for the next update. I escalated the delivery risk to the duty lead and entered the reference, owner and update time for the next shift.' },
              { type: 'p', text: 'I saw the exception and the handoff recorded. I did not see final delivery. The duty lead held authority to change a customer commitment.' },
            ],
          },
          {
            heading: 'The supervised checklist trial',
            items: [
              { type: 'p', text: 'I helped trial a handoff checklist and counted records that were missing a required field. In the first sample, 10 of 50 were incomplete. In the second, 4 of 50 were incomplete. In these samples the rates were 20% and 8%, a twelve-percentage-point difference.' },
              { type: 'p', text: 'The supervisor authorized the trial. The samples came from different sets of work. I did not control the case mix or measure delivery times. I can describe the records we reviewed. A claim about on-time delivery would need shipment outcomes and a comparable sample.' },
            ],
          },
          {
            heading: 'Next time',
            items: [
              { type: 'p', text: 'I would record the sampling rule and the exception type before the next trial. I would ask the duty lead to check a sample of my handoffs and flag cases with no owner or update time.' },
            ],
          },
        ],
        mirrorFile: 'marian-04-placement-report.pdf',
      },
    ],
    arabicPractice: {
      englishPrompt: 'Which record do you check first, and when will you update the customer?',
      prompt: 'أي سجل تتحققين منه أولًا، ومتى ستعطين العميل تحديثًا؟',
      englishReply: 'I’ll match the shipment reference and timestamp, then check the latest entry with dispatch. I’ll give the customer a time for the next update.',
      reply: 'سأطابق رقم الشحنة والطابع الزمني، ثم أتحقق من آخر تحديث مع فريق الإرسال. سأحدد للعميل موعد التحديث التالي.',
      status: 'Draft Modern Standard Arabic rehearsal. A bilingual faculty review and live RTL, typing, caption and scoring tests are pending (Gate G-08).',
    },
  },
];
