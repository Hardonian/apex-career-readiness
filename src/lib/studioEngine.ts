import {
  HCT_DOMAINS,
  STAGE_LABELS,
  STUDIO_PERSONAS,
  STUDIO_RUBRIC_LABEL,
  STUDIO_STAGES,
  STUDIO_TASKS,
  type DomainId,
  type StudioLang,
  type StudioPersonaId,
  type StudioStage,
  type StudioTaskId,
} from '../content/rehearsalStudio';

export type StudioRunMode = 'practice' | 'example';
export type RubricValue = 0 | 1 | 2 | 3 | 4 | 'IE';
export type RubricActor = 'faculty' | 'illustrative';

export interface StudioAnswer {
  text: string;
  lang: StudioLang;
  at: string;
  ref?: string;
  challenge?: string;
}

export interface StudioModeration {
  value: RubricValue;
  ref: string;
  why: string;
  actor: RubricActor;
  lang: StudioLang;
  at: string;
}

export interface StudioHistoryEntry {
  domainId: DomainId;
  before: StudioModeration | null;
  after: StudioModeration;
  at: string;
}

export interface StudioObservation {
  id: string;
  stage: StudioStage;
  source: 'live' | 'replay';
  ref: string;
  note: string;
  offset: number | null;
  at: string;
  resolution: { why: string; at: string } | null;
}

export interface StudioCoachingExposure {
  id: StudioTaskId;
  lang: StudioLang;
  at: string;
}

export interface StudioSession {
  v: 1;
  persona: StudioPersonaId;
  run: StudioRunMode;
  id: string;
  created: string;
  stage: StudioStage;
  pre: Partial<Record<StudioTaskId, StudioAnswer>>;
  post: Partial<Record<StudioTaskId, StudioAnswer>>;
  preAt: string | null;
  placementAt: string | null;
  postAt: string | null;
  work: string[];
  coaching: StudioCoachingExposure[];
  flags: StudioObservation[];
  rubric: Partial<Record<DomainId, StudioModeration>>;
  history: StudioHistoryEntry[];
  release: { at: string; reason: string; authority: string } | null;
}

export type StudioResult =
  | { ok: true; session: StudioSession }
  | { ok: false; error: string };

const cap = (value: string, limit = 1200): string => value.trim().slice(0, limit);
const nowIso = (): string => new Date().toISOString();
const uid = (prefix: string): string =>
  globalThis.crypto?.randomUUID?.() ?? `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function createPracticeSession(persona: StudioPersonaId, run: StudioRunMode = 'practice'): StudioSession {
  return {
    v: 1,
    persona,
    run,
    id: uid('studio'),
    created: nowIso(),
    stage: 'baseline',
    pre: {},
    post: {},
    preAt: null,
    placementAt: null,
    postAt: null,
    work: [],
    coaching: [],
    flags: [],
    rubric: {},
    history: [],
    release: null,
  };
}

export function canAccessStage(session: StudioSession, stage: StudioStage): boolean {
  if (stage === 'baseline') return true;
  if (stage === 'placement') return Boolean(session.preAt);
  if (stage === 'debrief') return Boolean(session.preAt && session.placementAt);
  return stage === 'review' && Boolean(session.postAt);
}

export function availableStudioRefs(session: StudioSession): string[] {
  return [
    ...Object.keys(session.pre).map((k) => `pre:${k}`),
    ...session.work.map((k) => `work:${k}`),
    ...Object.keys(session.post).map((k) => `post:${k}`),
  ];
}

export function saveTaskAnswer(
  session: StudioSession,
  phase: 'pre' | 'post',
  taskId: StudioTaskId,
  answer: string,
  lang: StudioLang,
  ref = '',
  challenge = '',
): StudioResult {
  if (phase === 'pre' && session.preAt) return { ok: false, error: 'Baseline answers are already locked.' };
  if (phase === 'post' && session.postAt) return { ok: false, error: 'Debrief answers are already locked.' };
  if (phase === 'post' && !canAccessStage(session, 'debrief')) {
    return { ok: false, error: 'Complete and lock baseline + placement evidence first.' };
  }

  const text = cap(answer);
  if (!text) return { ok: false, error: 'Enter a response before saving.' };

  if (phase === 'post') {
    const validRefs = new Set(['unverified', ...session.work]);
    if (!validRefs.has(ref)) return { ok: false, error: 'Select a supporting workplace excerpt or mark as unverified.' };
    const cleanChallenge = cap(challenge);
    if (!cleanChallenge) return { ok: false, error: 'Enter the independent verification check or missing record.' };
    return {
      ok: true,
      session: {
        ...session,
        post: {
          ...session.post,
          [taskId]: { text, lang, at: nowIso(), ref, challenge: cleanChallenge },
        },
      },
    };
  }

  return {
    ok: true,
    session: {
      ...session,
      pre: {
        ...session.pre,
        [taskId]: { text, lang, at: nowIso() },
      },
    },
  };
}

export function lockPhase(session: StudioSession, phase: 'pre' | 'post'): StudioResult {
  if (phase === 'pre' && session.preAt) return { ok: false, error: 'Baseline is already locked.' };
  if (phase === 'post' && session.postAt) return { ok: false, error: 'Debrief is already locked.' };
  if (phase === 'post' && !canAccessStage(session, 'debrief')) {
    return { ok: false, error: 'Debrief is not unlocked yet.' };
  }
  const bucket = session[phase];
  const allSaved = STUDIO_TASKS.every((t) => Boolean(bucket[t.id]?.text));
  if (!allSaved) return { ok: false, error: 'Save all four task responses before locking this stage.' };

  const at = nowIso();
  if (phase === 'pre') {
    return { ok: true, session: { ...session, preAt: at, stage: 'placement' } };
  }
  return { ok: true, session: { ...session, postAt: at, stage: 'review' } };
}

export function fileWorkplaceEvidence(session: StudioSession, refs: string[]): StudioResult {
  if (!session.preAt) return { ok: false, error: 'Lock the baseline before filing placement evidence.' };
  if (session.placementAt) return { ok: false, error: 'Placement evidence is already filed.' };
  const allowed = new Set(STUDIO_PERSONAS[session.persona].evidence.map((e) => e.id));
  if (refs.some((id) => !allowed.has(id))) return { ok: false, error: 'Unknown evidence excerpt.' };
  const unique = [...new Set(refs)];
  return {
    ok: true,
    session: {
      ...session,
      work: unique,
      placementAt: nowIso(),
      stage: 'debrief',
    },
  };
}

export function logCoachingPrompt(session: StudioSession, taskId: StudioTaskId, lang: StudioLang): StudioResult {
  if (!session.preAt) return { ok: false, error: 'Coaching opens after the baseline is locked.' };
  if (session.release) return { ok: false, error: 'Session is already released.' };
  if (session.coaching.some((c) => c.id === taskId)) return { ok: true, session };
  return {
    ok: true,
    session: {
      ...session,
      coaching: [...session.coaching, { id: taskId, lang, at: nowIso() }],
    },
  };
}

export function moderateRubricDomain(
  session: StudioSession,
  domainId: DomainId,
  value: RubricValue,
  ref: string,
  why: string,
  actor: RubricActor,
  lang: StudioLang,
): StudioResult {
  if (!session.postAt) return { ok: false, error: 'Lock the post-placement debrief before moderating.' };
  if (session.release) return { ok: false, error: 'Released reviews are read-only.' };
  if (!HCT_DOMAINS.some((d) => d.id === domainId)) return { ok: false, error: 'Unknown rubric domain.' };
  const validRefs = new Set(['none', ...availableStudioRefs(session)]);
  if (!validRefs.has(ref) || (value !== 'IE' && ref === 'none')) {
    return { ok: false, error: 'Scored bands require a supporting excerpt reference.' };
  }
  const cleanWhy = cap(why, 600);
  if (!cleanWhy) return { ok: false, error: 'Provide a written rationale for this judgement.' };

  const before = session.rubric[domainId] ?? null;
  const at = nowIso();
  const after: StudioModeration = { value, ref, why: cleanWhy, actor, lang, at };
  return {
    ok: true,
    session: {
      ...session,
      rubric: { ...session.rubric, [domainId]: after },
      history: [...session.history, { domainId, before, after, at }],
    },
  };
}

export function addObservation(
  session: StudioSession,
  stage: StudioStage,
  source: 'live' | 'replay',
  ref: string,
  note: string,
  offset: number | null = null,
): StudioResult {
  if (session.release) return { ok: false, error: 'Cannot add observations after faculty release.' };
  const txt = cap(note, 600);
  if (!txt) return { ok: false, error: 'Enter an observation note.' };
  const validRefs = new Set(['session', ...availableStudioRefs(session)]);
  if (!validRefs.has(ref)) return { ok: false, error: 'Invalid observation reference.' };
  if (source === 'replay' && (offset === null || !Number.isInteger(offset) || offset < 0 || offset > 359999)) {
    return { ok: false, error: 'Replay observations require a valid timestamp in seconds (0–359999).' };
  }
  const entry: StudioObservation = {
    id: uid('obs'),
    stage,
    source,
    ref,
    note: txt,
    offset: source === 'replay' ? offset : null,
    at: nowIso(),
    resolution: null,
  };
  return { ok: true, session: { ...session, flags: [...session.flags, entry] } };
}

export function resolveObservation(session: StudioSession, obsId: string, reason: string): StudioResult {
  if (session.release) return { ok: false, error: 'Released reviews are read-only.' };
  const clean = cap(reason, 600);
  if (!clean) return { ok: false, error: 'Enter a faculty disposition note.' };
  const target = session.flags.find((f) => f.id === obsId);
  if (!target || target.resolution) return { ok: false, error: 'Observation not found or already resolved.' };
  const at = nowIso();
  return {
    ok: true,
    session: {
      ...session,
      flags: session.flags.map((f) => (f.id === obsId ? { ...f, resolution: { why: clean, at } } : f)),
    },
  };
}

export function computeRubricScore(session: StudioSession) {
  const reviewed = Object.values(session.rubric).filter((r): r is StudioModeration => Boolean(r));
  const scored = reviewed.filter((r): r is StudioModeration & { value: number } => typeof r.value === 'number');
  return {
    points: scored.reduce((sum, r) => sum + r.value, 0),
    possible: scored.length * 4,
    scored: scored.length,
    reviewed: reviewed.length,
    insufficient: reviewed.filter((r) => r.value === 'IE').length,
    domains: HCT_DOMAINS.length,
  };
}

export function releaseRehearsalReview(session: StudioSession, reason: string): StudioResult {
  if (session.release) return { ok: false, error: 'Already released.' };
  if (!session.postAt) return { ok: false, error: 'Complete debrief before releasing.' };
  if (!HCT_DOMAINS.every((d) => Boolean(session.rubric[d.id]))) {
    return { ok: false, error: 'All seven HCT domains must have a decision before release.' };
  }
  if (session.flags.some((f) => !f.resolution)) {
    return { ok: false, error: 'Resolve every open facilitator observation before release.' };
  }
  const clean = cap(reason, 600);
  if (!clean) return { ok: false, error: 'Enter a faculty release note.' };
  return {
    ok: true,
    session: {
      ...session,
      release: { at: nowIso(), reason: clean, authority: 'local rehearsal faculty' },
    },
  };
}

export function createSeededExampleSession(personaId: StudioPersonaId, lang: StudioLang = 'en'): StudioSession {
  const persona = STUDIO_PERSONAS[personaId];
  let s = createPracticeSession(personaId, 'example');

  for (const t of STUDIO_TASKS) {
    const res = saveTaskAnswer(s, 'pre', t.id, persona.tasks[t.id].preSample[lang], lang);
    if (res.ok) s = res.session;
  }
  const lockPre = lockPhase(s, 'pre');
  if (lockPre.ok) s = lockPre.session;

  const workRes = fileWorkplaceEvidence(s, persona.evidence.map((e) => e.id));
  if (workRes.ok) s = workRes.session;

  for (const t of STUDIO_TASKS) {
    const q = persona.tasks[t.id];
    const res = saveTaskAnswer(s, 'post', t.id, q.postSample[lang], lang, q.ref, q.probeSample[lang]);
    if (res.ok) s = res.session;
  }
  const lockPost = lockPhase(s, 'post');
  if (lockPost.ok) s = lockPost.session;

  HCT_DOMAINS.forEach((d, idx) => {
    const row = persona.ratings[idx];
    const mod = moderateRubricDomain(s, d.id, row.value, row.ref, row.why[lang], 'illustrative', lang);
    if (mod.ok) s = mod.session;
  });

  return s;
}

export function validateSessionRecord(raw: unknown, persona: StudioPersonaId, run: StudioRunMode): raw is StudioSession {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as StudioSession;
  return (
    s.v === 1 &&
    s.persona === persona &&
    s.run === run &&
    typeof s.id === 'string' &&
    STUDIO_STAGES.includes(s.stage) &&
    Boolean(s.pre && typeof s.pre === 'object') &&
    Boolean(s.post && typeof s.post === 'object') &&
    Boolean(s.rubric && typeof s.rubric === 'object') &&
    Array.isArray(s.work) &&
    Array.isArray(s.coaching) &&
    Array.isArray(s.flags) &&
    Array.isArray(s.history)
  );
}

export function safeCsvCell(value: unknown): string {
  let text = value == null ? '' : String(value);
  if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function studioRefLabel(session: StudioSession, ref: string, lang: StudioLang): string {
  if (ref === 'none') return lang === 'ar' ? 'لا يوجد مقتطف داعم' : 'No supporting excerpt';
  if (ref === 'unverified') return lang === 'ar' ? 'النتيجة غير متحققة' : 'Outcome unverified';
  if (ref === 'session') return lang === 'ar' ? 'الجلسة ككل' : 'Session as a whole';
  const [phase, id] = ref.split(':');
  const persona = STUDIO_PERSONAS[session.persona];
  if (phase === 'work') {
    const item = persona.evidence.find((e) => e.id === id);
    return item ? item.title[lang] : id;
  }
  if (phase === 'pre' || phase === 'post') {
    const stageLabel = STAGE_LABELS[phase === 'pre' ? 'baseline' : 'debrief'][lang];
    const task = STUDIO_TASKS.find((t) => t.id === id);
    return `${stageLabel} · ${task ? task.name[lang] : id}`;
  }
  return ref;
}

export function exportRehearsalJson(session: StudioSession): string {
  const persona = STUDIO_PERSONAS[session.persona];
  const score = computeRubricScore(session);
  const payload = {
    type: 'APEX fictional browser rehearsal record',
    schemaVersion: 1,
    rubric: STUDIO_RUBRIC_LABEL,
    generatedAt: nowIso(),
    notice: 'Local faculty decisions and linked excerpts are rehearsal records. Official identity, LMS transmission and Gate G-05 closure remain outside this workflow.',
    persona: session.persona,
    run: session.run,
    sessionId: session.id,
    createdAt: session.created,
    baselineLockedAt: session.preAt,
    placementEvidenceFiledAt: session.placementAt,
    postLockedAt: session.postAt,
    questions: STUDIO_TASKS.map((t) => ({
      taskId: t.id,
      theme: t.name,
      baselineQuestion: persona.tasks[t.id].pre,
      baselineResponse: session.pre[t.id] ?? null,
      postQuestion: persona.tasks[t.id].post,
      postResponse: session.post[t.id] ?? null,
    })),
    workplaceEvidence: persona.evidence.filter((e) => session.work.includes(e.id)),
    coachingExposure: session.coaching,
    rubricDomains: HCT_DOMAINS.map((d) => ({
      id: d.id,
      domain: d.name,
      decision: session.rubric[d.id] ?? null,
    })),
    score,
    observations: session.flags,
    assessmentHistory: session.history,
    facultyRelease: session.release,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function exportRehearsalCsv(session: StudioSession): string {
  const persona = STUDIO_PERSONAS[session.persona];
  const score = computeRubricScore(session);
  const rows: unknown[][] = [
    ['Section', 'Item ID', 'Date / time', 'Question or label', 'Response / value', 'Source reference', 'Evidence challenge / rationale', 'Actor / lang'],
    ['Session', session.id, session.created, session.persona, session.run, '', STUDIO_RUBRIC_LABEL, 'fictional rehearsal'],
  ];

  for (const t of STUDIO_TASKS) {
    const q = persona.tasks[t.id];
    const pre = session.pre[t.id];
    const post = session.post[t.id];
    if (pre) rows.push(['Baseline', t.id, pre.at, q.pre[pre.lang], pre.text, '', '', pre.lang]);
    if (post) rows.push(['Debrief', t.id, post.at, q.post[post.lang], post.text, post.ref ?? '', post.challenge ?? '', post.lang]);
  }
  for (const ev of persona.evidence.filter((e) => session.work.includes(e.id))) {
    rows.push(['Placement', ev.id, session.placementAt ?? '', ev.title.en, ev.text.en, '', ev.limit.en, 'fictional source']);
  }
  for (const c of session.coaching) {
    rows.push(['Coaching', c.id, c.at, 'Practice prompt opened', '', '', 'After baseline lock', c.lang]);
  }
  for (const d of HCT_DOMAINS) {
    const dec = session.rubric[d.id];
    if (dec) rows.push(['Domain', d.id, dec.at, d.name.en, dec.value, dec.ref, dec.why, dec.actor]);
  }
  for (const h of session.history) {
    rows.push(['Score history', h.domainId, h.at, h.before?.value ?? '', h.after.value, h.after.ref, h.after.why, h.after.actor]);
  }
  for (const f of session.flags) {
    rows.push(['Observation', f.id, f.at, f.stage, f.note, f.ref, f.offset == null ? '' : `${f.offset}s`, f.source]);
    if (f.resolution) {
      rows.push(['Resolution', f.id, f.resolution.at, 'Faculty disposition', f.resolution.why, f.ref, '', 'faculty']);
    }
  }
  rows.push(['Summary', 'score', session.postAt ?? '', 'Points / available', `${score.points}/${score.possible}`, '', `${score.scored}/${score.domains} domains scored`, '']);
  if (session.release) {
    rows.push(['Release', session.id, session.release.at, 'Local faculty release', session.release.reason, '', '', session.release.authority]);
  }

  return '\uFEFF' + rows.map((row) => row.map(safeCsvCell).join(',')).join('\r\n') + '\r\n';
}
