import {
  ALL_BOARD_NODES,
  BOARD_LEVELS,
  CAREER_TRACKS,
  LIFE_BOARD_PERSONAS,
  LIFE_SPINS,
  READINESS_DIMENSIONS,
  SCHEDULE_RHYTHMS,
  SIMS_MICRO_ACTIONS,
  type BoardLang,
  type BoardPersonaId,
  type CareerTrackId,
  type ChoiceQuality,
  type CoatSwatch,
  type LifeSpinEvent,
  type MoodState,
  type ReadinessDimensionId,
  type ScheduleRhythmId,
  type SimsActionId,
  type SocioNeedId,
} from '../content/lifeBoard';
import { HCT_DOMAINS, type BilingualText, type DomainId } from '../content/rehearsalStudio';
import type { Reality, ZoneId } from '../content/types';
import type { BoardHudSummary } from './kpis';

export interface CompletedBoardNode {
  nodeId: string;
  level: 1 | 2 | 3 | 4 | 5;
  choiceId: string;
  quality: ChoiceQuality;
  domainId: DomainId;
  dimensionId: ReadinessDimensionId;
  overtime: boolean;
  creditsEarned: number;
}

export interface ActionLogEntry {
  level: number;
  kind: 'sims' | 'spin' | 'node' | 'level-up' | 'complete';
  label: BilingualText;
  overtime?: boolean;
}

export interface LifeBoardState {
  version: 1;
  persona: BoardPersonaId;
  lang: BoardLang;
  handle: string;
  coatHex: CoatSwatch;
  track: CareerTrackId;
  rhythm: ScheduleRhythmId;
  preRatings: Record<ReadinessDimensionId, number>;
  postRatings: Record<ReadinessDimensionId, number>;
  goalNote: string;
  reflectionNote: string;
  preLocked: boolean;
  postLocked: boolean;
  currentLevel: 1 | 2 | 3 | 4 | 5;
  focusHours: number;
  stipend: number;
  readinessCredits: number;
  needs: Record<SocioNeedId, number>;
  completedNodes: CompletedBoardNode[];
  spinUsedInLevel: boolean;
  bufferUsedInLevel: boolean;
  lastSpin: LifeSpinEvent | null;
  lastFeedback: BilingualText | null;
  lastFeedbackOvertime: boolean;
  boardCompleted: boolean;
  actionLog: ActionLogEntry[];
}

export interface PrePersonalizationInput {
  handle: string;
  coatHex: CoatSwatch;
  track: CareerTrackId;
  rhythm: ScheduleRhythmId;
  preRatings: Record<ReadinessDimensionId, number>;
  goalNote: string;
}

export type LifeBoardResult =
  | { ok: true; state: LifeBoardState; leveledUp?: boolean }
  | { ok: false; error: string };

export interface MoodEvaluation {
  mood: MoodState;
  colorHex: string;
  label: BilingualText;
  recoveryHint: BilingualText | null;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function defaultRatings(base: number): Record<ReadinessDimensionId, number> {
  return {
    'evidence-literacy': base,
    'bilingual-comm': base,
    'boundary-clarity': base,
    'pressure-composure': base,
    'career-direction': base,
  };
}

export function getCurrencyCost(costCad: number, costAed: number, currency: 'CAD' | 'AED'): number {
  return currency === 'CAD' ? costCad : costAed;
}

export function evaluateMoodState(needs: Record<SocioNeedId, number>): MoodEvaluation {
  const vals = [needs.energy, needs.composure, needs.confidence, needs.belonging];
  const minNeed = Math.min(...vals);
  const avgNeed = vals.reduce((acc, n) => acc + n, 0) / vals.length;

  if (minNeed < 20) {
    return {
      mood: 'burnout-risk',
      colorHex: '#d9534f',
      label: { en: 'Burnout Risk', ar: 'خطر الإرهاق' },
      recoveryHint: {
        en: 'One socio-emotional bar dropped below 20. Use Evening Rest or Cohort Sync before your next high-load turn.',
        ar: 'انخفض أحد مؤشرات التوازن عن ٢٠. استخدم استراحة مسائية أو لقاء الزملاء قبل الخطوة التالية.',
      },
    };
  }
  if (minNeed < 40) {
    return {
      mood: 'stretched',
      colorHex: '#e07a5f',
      label: { en: 'Stretched', ar: 'مُجهَد' },
      recoveryHint: {
        en: 'A well-being meter is below 40. Protect rest hours or draw Peer Belonging to recover.',
        ar: 'أحد مؤشرات التوازن دون ٤٠. خصّص وقتًا للراحة أو للتواصل مع الزملاء.',
      },
    };
  }
  if (minNeed >= 60 && avgNeed >= 72) {
    return {
      mood: 'thriving',
      colorHex: '#7fb069',
      label: { en: 'Thriving', ar: 'مزدهر ومتوازن' },
      recoveryHint: null,
    };
  }
  return {
    mood: 'steady',
    colorHex: '#E0A458',
    label: { en: 'Steady', ar: 'مستقر' },
    recoveryHint: null,
  };
}

function applyNeedsDelta(
  needs: Record<SocioNeedId, number>,
  delta: Partial<Record<SocioNeedId, number>>,
): Record<SocioNeedId, number> {
  return {
    energy: clamp(needs.energy + (delta.energy ?? 0), 0, 100),
    composure: clamp(needs.composure + (delta.composure ?? 0), 0, 100),
    confidence: clamp(needs.confidence + (delta.confidence ?? 0), 0, 100),
    belonging: clamp(needs.belonging + (delta.belonging ?? 0), 0, 100),
  };
}

export function createLifeBoardSession(persona: BoardPersonaId, lang: BoardLang = 'en'): LifeBoardState {
  const cfg = LIFE_BOARD_PERSONAS[persona];
  const rhythm = SCHEDULE_RHYTHMS[0];
  const rhythmBonus = cfg.currency === 'CAD' ? rhythm.stipendBonusCad : rhythm.stipendBonusAed;

  return {
    version: 1,
    persona,
    lang,
    handle: lang === 'ar' ? cfg.name.ar : cfg.name.en,
    coatHex: cfg.defaultCoat,
    track: cfg.defaultTrack,
    rhythm: rhythm.id,
    preRatings: defaultRatings(2),
    postRatings: defaultRatings(2),
    goalNote: '',
    reflectionNote: '',
    preLocked: false,
    postLocked: false,
    currentLevel: 1,
    focusHours: rhythm.hoursPerLevel,
    stipend: cfg.startingStipend + rhythmBonus,
    readinessCredits: 0,
    needs: { ...rhythm.initialNeeds },
    completedNodes: [],
    spinUsedInLevel: false,
    bufferUsedInLevel: false,
    lastSpin: null,
    lastFeedback: null,
    lastFeedbackOvertime: false,
    boardCompleted: false,
    actionLog: [],
  };
}

export function applyPrePersonalization(
  state: LifeBoardState,
  input: PrePersonalizationInput,
): LifeBoardState {
  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const rhythm = SCHEDULE_RHYTHMS.find((r) => r.id === input.rhythm) ?? SCHEDULE_RHYTHMS[0];
  const rhythmBonus = cfg.currency === 'CAD' ? rhythm.stipendBonusCad : rhythm.stipendBonusAed;

  const clampedPre: Record<ReadinessDimensionId, number> = {
    'evidence-literacy': clamp(input.preRatings['evidence-literacy'], 1, 5),
    'bilingual-comm': clamp(input.preRatings['bilingual-comm'], 1, 5),
    'boundary-clarity': clamp(input.preRatings['boundary-clarity'], 1, 5),
    'pressure-composure': clamp(input.preRatings['pressure-composure'], 1, 5),
    'career-direction': clamp(input.preRatings['career-direction'], 1, 5),
  };

  return {
    ...state,
    handle: input.handle.trim() || (state.lang === 'ar' ? cfg.name.ar : cfg.name.en),
    coatHex: input.coatHex,
    track: input.track,
    rhythm: rhythm.id,
    preRatings: clampedPre,
    postRatings: { ...clampedPre },
    goalNote: input.goalNote.trim(),
    preLocked: true,
    focusHours: rhythm.hoursPerLevel,
    stipend: cfg.startingStipend + rhythmBonus,
    needs: { ...rhythm.initialNeeds },
    actionLog: [
      ...state.actionLog,
      {
        level: 1,
        kind: 'sims',
        label: {
          en: `Locked Pre-Placement profile (${rhythm.title.en}) · ${rhythm.hoursPerLevel}h focus / level`,
          ar: `تم تأكيد الملف القبلي (${rhythm.title.ar}) · ${rhythm.hoursPerLevel} ساعة/مرحلة`,
        },
      },
    ],
  };
}

export function performSimsAction(state: LifeBoardState, actionId: SimsActionId): LifeBoardResult {
  if (!state.preLocked) {
    return { ok: false, error: 'Lock your Pre-Placement profile before running Sims actions.' };
  }
  if (state.boardCompleted) {
    return { ok: false, error: 'Board run already completed; submit Post-Placement reflection or reset.' };
  }
  const action = SIMS_MICRO_ACTIONS.find((a) => a.id === actionId);
  if (!action) {
    return { ok: false, error: `Unknown Sims action: ${actionId}` };
  }
  if (action.oncePerLevel && state.bufferUsedInLevel) {
    return { ok: false, error: `${action.title.en} is limited to once per level.` };
  }
  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const cost = getCurrencyCost(action.costCad, action.costAed, cfg.currency);
  if (state.stipend < cost) {
    return { ok: false, error: `Insufficient ${cfg.currency} (${state.stipend} available, ${cost} required).` };
  }
  const nextHours = state.focusHours + action.hoursDelta;
  if (nextHours < 0) {
    return { ok: false, error: 'Not enough Focus Hours remaining in this level for that action.' };
  }

  return {
    ok: true,
    state: {
      ...state,
      focusHours: nextHours,
      stipend: state.stipend - cost,
      readinessCredits: state.readinessCredits + action.creditDelta,
      needs: applyNeedsDelta(state.needs, action.socioDelta),
      bufferUsedInLevel: state.bufferUsedInLevel || action.oncePerLevel,
      lastFeedback: action.effectHint,
      lastFeedbackOvertime: false,
      actionLog: [
        ...state.actionLog,
        { level: state.currentLevel, kind: 'sims', label: action.title },
      ],
    },
  };
}

export function drawLifeSpin(state: LifeBoardState): LifeBoardResult {
  if (!state.preLocked) {
    return { ok: false, error: 'Lock your Pre-Placement profile before drawing a Life Spin.' };
  }
  if (state.boardCompleted) {
    return { ok: false, error: 'All five levels are already complete.' };
  }
  if (state.spinUsedInLevel) {
    return { ok: false, error: 'Weekly Life Spin already drawn for this level.' };
  }

  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const idx =
    (state.currentLevel * 7 + state.completedNodes.length * 3 + (state.persona === 'omar' ? 1 : 4)) %
    LIFE_SPINS.length;
  const spin = LIFE_SPINS[idx];
  const currencyDelta = cfg.currency === 'CAD' ? spin.stipendDeltaCad : spin.stipendDeltaAed;

  return {
    ok: true,
    state: {
      ...state,
      focusHours: Math.max(0, state.focusHours + spin.hoursDelta),
      stipend: Math.max(0, state.stipend + currencyDelta),
      readinessCredits: Math.max(0, state.readinessCredits + spin.creditDelta),
      needs: applyNeedsDelta(state.needs, spin.socioDelta),
      spinUsedInLevel: true,
      lastSpin: spin,
      lastFeedback: spin.detail,
      lastFeedbackOvertime: false,
      actionLog: [
        ...state.actionLog,
        { level: state.currentLevel, kind: 'spin', label: spin.title },
      ],
    },
  };
}

export function nextActiveBoardNode(state: LifeBoardState) {
  return ALL_BOARD_NODES[state.completedNodes.length] ?? null;
}

export function resolveBoardChoice(
  state: LifeBoardState,
  nodeId: string,
  choiceId: string,
): LifeBoardResult {
  if (!state.preLocked) {
    return { ok: false, error: 'Lock your Pre-Placement profile first.' };
  }
  if (state.boardCompleted) {
    return { ok: false, error: 'All 15 board tiles are complete.' };
  }
  const expectedNode = nextActiveBoardNode(state);
  if (!expectedNode || expectedNode.id !== nodeId) {
    return { ok: false, error: `Tile ${nodeId} is not the next sequential board tile.` };
  }
  const choice = expectedNode.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return { ok: false, error: `Invalid choice ${choiceId} for tile ${nodeId}.` };
  }

  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const cost = getCurrencyCost(choice.costCad, choice.costAed, cfg.currency);
  if (state.stipend < cost) {
    return { ok: false, error: `Insufficient ${cfg.currency} (${state.stipend} left, ${cost} needed).` };
  }

  const preMood = evaluateMoodState(state.needs);
  const thrivingBonus = preMood.mood === 'thriving' && choice.quality === 'grounded' ? 1 : 0;
  const overtime = state.focusHours < choice.hoursCost;
  const remainingHours = Math.max(0, state.focusHours - choice.hoursCost);
  const strainDelta: Partial<Record<SocioNeedId, number>> = overtime
    ? { energy: -10, composure: -8 }
    : {};

  let nextNeeds = applyNeedsDelta(state.needs, choice.socioDelta);
  if (overtime) {
    nextNeeds = applyNeedsDelta(nextNeeds, strainDelta);
  }

  const creditsEarned = choice.creditDelta + thrivingBonus;
  const completedEntry: CompletedBoardNode = {
    nodeId: expectedNode.id,
    level: expectedNode.level,
    choiceId: choice.id,
    quality: choice.quality,
    domainId: choice.domainId,
    dimensionId: choice.dimensionId,
    overtime,
    creditsEarned,
  };

  const nextCompleted = [...state.completedNodes, completedEntry];
  const levelCompleted = expectedNode.stepInLevel === 3;
  const isFinalNode = nextCompleted.length >= ALL_BOARD_NODES.length;

  let nextLevel = state.currentLevel;
  let nextHours = remainingHours;
  let nextStipend = state.stipend - cost;
  let spinReset = state.spinUsedInLevel;
  let bufferReset = state.bufferUsedInLevel;
  let leveledUp = false;

  const extraLog: ActionLogEntry[] = [
    {
      level: state.currentLevel,
      kind: 'node',
      label: {
        en: `${expectedNode.id} · ${choice.label.en}`,
        ar: `${expectedNode.id} · ${choice.label.ar}`,
      },
      overtime,
    },
  ];

  if (levelCompleted && !isFinalNode) {
    const rhythm = SCHEDULE_RHYTHMS.find((r) => r.id === state.rhythm) ?? SCHEDULE_RHYTHMS[0];
    nextLevel = Math.min(5, state.currentLevel + 1) as 1 | 2 | 3 | 4 | 5;
    nextHours = rhythm.hoursPerLevel;
    nextStipend += cfg.levelStipend;
    spinReset = false;
    bufferReset = false;
    leveledUp = true;
    extraLog.push({
      level: nextLevel,
      kind: 'level-up',
      label: {
        en: `Advanced to Level ${nextLevel}: +${rhythm.hoursPerLevel}h focus & +${cfg.levelStipend} ${cfg.currency}`,
        ar: `الانتقال إلى المرحلة ${nextLevel}: +${rhythm.hoursPerLevel} س و+${cfg.levelStipend} ${cfg.currency}`,
      },
    });
  } else if (isFinalNode) {
    extraLog.push({
      level: 5,
      kind: 'complete',
      label: {
        en: 'Completed all 5 co-op levels (15 tiles) — Post-Placement reflection unlocked',
        ar: 'اكتملت المراحل الخمس (١٥ محطة) — التقييم البعدي متاح الآن',
      },
    });
  }

  return {
    ok: true,
    leveledUp,
    state: {
      ...state,
      currentLevel: nextLevel,
      focusHours: nextHours,
      stipend: nextStipend,
      readinessCredits: state.readinessCredits + creditsEarned,
      needs: nextNeeds,
      completedNodes: nextCompleted,
      spinUsedInLevel: spinReset,
      bufferUsedInLevel: bufferReset,
      lastFeedback: choice.feedback,
      lastFeedbackOvertime: overtime,
      boardCompleted: isFinalNode,
      actionLog: [...state.actionLog, ...extraLog],
    },
  };
}

export function submitPostReflection(
  state: LifeBoardState,
  postRatings: Record<ReadinessDimensionId, number>,
  reflectionNote: string,
): LifeBoardResult {
  if (!state.boardCompleted) {
    return { ok: false, error: 'Complete all 5 board levels before locking Post-Placement reflection.' };
  }
  const clampedPost: Record<ReadinessDimensionId, number> = {
    'evidence-literacy': clamp(postRatings['evidence-literacy'], 1, 5),
    'bilingual-comm': clamp(postRatings['bilingual-comm'], 1, 5),
    'boundary-clarity': clamp(postRatings['boundary-clarity'], 1, 5),
    'pressure-composure': clamp(postRatings['pressure-composure'], 1, 5),
    'career-direction': clamp(postRatings['career-direction'], 1, 5),
  };

  return {
    ok: true,
    state: {
      ...state,
      postRatings: clampedPost,
      reflectionNote: reflectionNote.trim(),
      postLocked: true,
    },
  };
}

export interface DimensionDeltaRow {
  id: ReadinessDimensionId;
  title: BilingualText;
  naceTag: string;
  pre: number;
  post: number;
  delta: number;
  groundedCount: number;
  isPriority: boolean;
}

export interface PersonalizationReport {
  dimensions: DimensionDeltaRow[];
  groundedChoicesCount: number;
  totalCompleted: number;
  overtimeCount: number;
  domainCounts: { domainId: DomainId; name: BilingualText; grounded: number; total: number }[];
  mood: MoodEvaluation;
  actionPlan: BilingualText[];
}

export function computePersonalizationReport(state: LifeBoardState): PersonalizationReport {
  const track = CAREER_TRACKS.find((t) => t.id === state.track) ?? CAREER_TRACKS[0];
  const prioritySet = new Set<ReadinessDimensionId>(track.priorityDimensions);

  const dimensions: DimensionDeltaRow[] = READINESS_DIMENSIONS.map((dim) => {
    const pre = state.preRatings[dim.id];
    const post = state.postRatings[dim.id];
    const groundedCount = state.completedNodes.filter(
      (n) => n.dimensionId === dim.id && n.quality === 'grounded',
    ).length;
    return {
      id: dim.id,
      title: dim.title,
      naceTag: dim.naceTag,
      pre,
      post,
      delta: post - pre,
      groundedCount,
      isPriority: prioritySet.has(dim.id),
    };
  });

  const groundedChoicesCount = state.completedNodes.filter((n) => n.quality === 'grounded').length;
  const overtimeCount = state.completedNodes.filter((n) => n.overtime).length;

  const domainCounts = HCT_DOMAINS.map((d) => {
    const entries = state.completedNodes.filter((n) => n.domainId === d.id);
    return {
      domainId: d.id,
      name: d.name,
      grounded: entries.filter((e) => e.quality === 'grounded').length,
      total: entries.length,
    };
  });

  const mood = evaluateMoodState(state.needs);

  const lowestNeedEntry = (['energy', 'composure', 'confidence', 'belonging'] as SocioNeedId[])
    .map((id) => ({ id, val: state.needs[id] }))
    .sort((a, b) => a.val - b.val)[0];

  const lowestDim = [...dimensions].sort((a, b) => a.post - b.post || a.groundedCount - b.groundedCount)[0];
  const rhythm = SCHEDULE_RHYTHMS.find((r) => r.id === state.rhythm) ?? SCHEDULE_RHYTHMS[0];

  const needAdvice: Record<SocioNeedId, BilingualText> = {
    energy: {
      en: 'Protect fixed commute/sleep buffers in Week 1 of your next placement so overtime stays zero.',
      ar: 'احمِ فترات الراحة والتنقل مبكرًا في الفصل القادم لتجنب العمل الإضافي المرهق.',
    },
    composure: {
      en: 'Keep your 3-line escalation template handy whenever supervisors are offline.',
      ar: 'احتفظ بقالب التصعيد الموجز جاهزًا عندما يكون المشرف غير متاح.',
    },
    confidence: {
      en: 'Run one 10-minute bilingual glossary dry run weekly before partner or client calls.',
      ar: 'نفّذ تمرينًا أسبوعيًا لمدة عشر دقائق على مصطلحات التسليم قبل المكالمات.',
    },
    belonging: {
      en: 'Schedule recurring cohort peer syncs so reflection and mutual support stay active.',
      ar: 'ثبّت لقاءً دوريًا مع زملاء المسار لتعزيز الانتماء وتبادل الخبرات.',
    },
  };

  const actionPlan: BilingualText[] = [
    {
      en: `Track focus (${track.title.en}): Pair 2 documented work excerpts with an explicit limitations note for faculty review.`,
      ar: `تركيز المسار (${track.title.ar}): أرفق شاهدين موثقين مع بيان واضح لحدود البيانات.`,
    },
    needAdvice[lowestNeedEntry.id],
    {
      en: `Dimension stretch (${lowestDim.title.en}) within "${rhythm.title.en}": set one measurable habit goal tied to HCT/NACE.`,
      ar: `تطوير بُعد (${lowestDim.title.ar}) ضمن إيقاع "${rhythm.title.ar}": ضع هدفًا أسبوعيًا قابلاً للملاحظة.`,
    },
  ];

  return {
    dimensions,
    groundedChoicesCount,
    totalCompleted: state.completedNodes.length,
    overtimeCount,
    domainCounts,
    mood,
    actionPlan,
  };
}

export function createSeededCompletedBoard(
  persona: BoardPersonaId,
  lang: BoardLang = 'en',
): LifeBoardState {
  const cfg = LIFE_BOARD_PERSONAS[persona];
  let s = createLifeBoardSession(persona, lang);

  s = applyPrePersonalization(s, {
    handle: lang === 'ar' ? cfg.name.ar : cfg.name.en,
    coatHex: cfg.defaultCoat,
    track: cfg.defaultTrack,
    rhythm: persona === 'omar' ? 'campus-fellow' : 'commuter-caregiver',
    preRatings:
      persona === 'omar'
        ? {
            'evidence-literacy': 2,
            'bilingual-comm': 2,
            'boundary-clarity': 2,
            'pressure-composure': 3,
            'career-direction': 2,
          }
        : {
            'evidence-literacy': 2,
            'bilingual-comm': 3,
            'boundary-clarity': 2,
            'pressure-composure': 2,
            'career-direction': 2,
          },
    goalNote:
      persona === 'omar'
        ? 'Separate starter vs finisher counts cleanly and protect cross-timezone pacing.'
        : 'Stay calm when tracker and warehouse disagree and keep Arabic/English promises realistic.',
  });

  // Grounded path with balanced Sims self-regulation so learners see thriving pacing
  for (let i = 0; i < ALL_BOARD_NODES.length; i++) {
    const node = ALL_BOARD_NODES[i];
    if (i === 4 || i === 10) {
      const spinRes = drawLifeSpin(s);
      if (spinRes.ok) s = spinRes.state;
    }
    if (i === 7) {
      const restRes = performSimsAction(s, 'rest-unplug');
      if (restRes.ok) s = restRes.state;
    }
    if (i === 11) {
      const peerRes = performSimsAction(s, 'majlis-peer-sync');
      if (peerRes.ok) s = peerRes.state;
    }
    const chosen = i === 1 && persona === 'marian' ? node.choices[1] : node.choices[0];
    const res = resolveBoardChoice(s, node.id, chosen.id);
    if (res.ok) s = res.state;
  }

  const postRes = submitPostReflection(
    s,
    persona === 'omar'
      ? {
          'evidence-literacy': 4,
          'bilingual-comm': 4,
          'boundary-clarity': 4,
          'pressure-composure': 4,
          'career-direction': 4,
        }
      : {
          'evidence-literacy': 4,
          'bilingual-comm': 5,
          'boundary-clarity': 4,
          'pressure-composure': 4,
          'career-direction': 4,
        },
    persona === 'omar'
      ? 'Rehearsed denominator checks and escalation limits without losing sleep balance.'
      : 'Practiced composed bilingual handoffs with explicit callback timestamps.',
  );
  if (postRes.ok) s = postRes.state;
  return s;
}

export function activeZoneForBoardState(state: LifeBoardState, reality: Reality): ZoneId {
  const lvl = BOARD_LEVELS.find((l) => l.level === state.currentLevel) ?? BOARD_LEVELS[0];
  if (reality === 'horizon' && lvl.horizonZoneId) return lvl.horizonZoneId;
  return lvl.zoneId;
}

export function summarizeBoardForHud(state: LifeBoardState, reality: Reality): BoardHudSummary {
  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const moodEval = evaluateMoodState(state.needs);
  return {
    persona: state.persona,
    handle: state.handle,
    coatHex: state.coatHex,
    currentLevel: state.currentLevel,
    completedCount: state.completedNodes.length,
    totalNodes: ALL_BOARD_NODES.length,
    focusHours: state.focusHours,
    stipend: state.stipend,
    currency: cfg.currency,
    credits: state.readinessCredits,
    mood: moodEval.mood,
    moodColorHex: moodEval.colorHex,
    moodLabelEn: moodEval.label.en,
    activeZoneId: activeZoneForBoardState(state, reality),
  };
}

export function validateLifeBoardState(raw: unknown): raw is LifeBoardState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<LifeBoardState>;
  if (s.version !== 1) return false;
  if (s.persona !== 'omar' && s.persona !== 'marian') return false;
  if (s.lang !== 'en' && s.lang !== 'ar') return false;
  if (typeof s.handle !== 'string' || typeof s.coatHex !== 'string') return false;
  if (typeof s.currentLevel !== 'number' || s.currentLevel < 1 || s.currentLevel > 5) return false;
  if (typeof s.focusHours !== 'number' || typeof s.stipend !== 'number') return false;
  if (!s.needs || !s.preRatings || !s.postRatings) return false;
  if (!Array.isArray(s.completedNodes) || !Array.isArray(s.actionLog)) return false;
  return true;
}

function csvSafeCell(value: string | number | boolean): string {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportLifeBoardJson(state: LifeBoardState): string {
  const report = computePersonalizationReport(state);
  return JSON.stringify(
    {
      format: 'apex-career-life-board-rehearsal-v1',
      disclaimer:
        'Illustrative career-readiness board game & Sims rehearsal state only. Not an HCT clinical assessment or verified pilot gate.',
      persona: state.persona,
      handle: state.handle,
      track: state.track,
      rhythm: state.rhythm,
      currentLevel: state.currentLevel,
      boardCompleted: state.boardCompleted,
      resources: {
        focusHoursRemaining: state.focusHours,
        stipend: state.stipend,
        currency: LIFE_BOARD_PERSONAS[state.persona].currency,
        readinessCredits: state.readinessCredits,
      },
      needs: state.needs,
      mood: report.mood.mood,
      preRatings: state.preRatings,
      postRatings: state.postRatings,
      dimensions: report.dimensions.map((d) => ({
        id: d.id,
        pre: d.pre,
        post: d.post,
        delta: d.delta,
        groundedCount: d.groundedCount,
      })),
      completedNodes: state.completedNodes,
      goalNote: state.goalNote,
      reflectionNote: state.reflectionNote,
    },
    null,
    2,
  );
}

export function exportLifeBoardCsv(state: LifeBoardState): string {
  const report = computePersonalizationReport(state);
  const header = ['section', 'id', 'label', 'pre_or_level', 'post_or_choice', 'delta_or_credits', 'note'];
  const rows: string[][] = [
    [
      'summary',
      state.persona,
      state.handle,
      `Level ${state.currentLevel}/5`,
      `${state.focusHours}h / ${state.stipend} ${LIFE_BOARD_PERSONAS[state.persona].currency}`,
      `${state.readinessCredits} credits`,
      report.mood.label.en,
    ],
  ];

  for (const dim of report.dimensions) {
    rows.push([
      'dimension',
      dim.id,
      dim.title.en,
      String(dim.pre),
      String(dim.post),
      String(dim.delta),
      dim.isPriority ? 'track-priority' : 'core',
    ]);
  }

  for (const node of state.completedNodes) {
    rows.push([
      'board-tile',
      node.nodeId,
      `${node.domainId} / ${node.dimensionId}`,
      String(node.level),
      `${node.choiceId} (${node.quality})`,
      String(node.creditsEarned),
      node.overtime ? 'overtime-strain' : 'in-budget',
    ]);
  }

  rows.push(['goal-note', state.persona, state.track, state.rhythm, state.goalNote, '', state.reflectionNote]);

  const lines = [header.map(csvSafeCell).join(','), ...rows.map((r) => r.map(csvSafeCell).join(','))];
  return `\uFEFF${lines.join('\r\n')}`;
}
