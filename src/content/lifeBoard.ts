import type { BilingualText, DomainId } from './rehearsalStudio';
import type { ZoneId } from './types';

export type BoardPersonaId = 'omar' | 'marian';
export type BoardLang = 'en' | 'ar';
export type CareerTrackId = 'partnerships-data' | 'logistics-service' | 'digital-ops';
export type ScheduleRhythmId = 'campus-fellow' | 'commuter-caregiver' | 'working-learner';
export type SocioNeedId = 'energy' | 'composure' | 'confidence' | 'belonging';
export type MoodState = 'thriving' | 'steady' | 'stretched' | 'burnout-risk';
export type ReadinessDimensionId =
  | 'evidence-literacy'
  | 'bilingual-comm'
  | 'boundary-clarity'
  | 'pressure-composure'
  | 'career-direction';

export const COAT_SWATCHES = ['#E0A458', '#a897c8', '#5fa8d3', '#7fb069', '#e07a5f'] as const;
export type CoatSwatch = (typeof COAT_SWATCHES)[number];

export interface LifeBoardPersonaConfig {
  id: BoardPersonaId;
  name: BilingualText;
  role: BilingualText;
  org: BilingualText;
  currency: 'CAD' | 'AED';
  startingStipend: number;
  levelStipend: number;
  defaultTrack: CareerTrackId;
  defaultCoat: CoatSwatch;
  evidenceIds: string[];
}

export const LIFE_BOARD_PERSONAS: Record<BoardPersonaId, LifeBoardPersonaConfig> = {
  omar: {
    id: 'omar',
    name: { en: 'Omar Haddad', ar: 'عمر حداد' },
    role: { en: 'Partnerships Co-op Trainee', ar: 'متدرب شراكات التنمية' },
    org: { en: 'Cedar Quay Partnerships · Toronto / Amman Hybrid', ar: 'شراكات رصيف الأرز · تورونتو / عمّان' },
    currency: 'CAD',
    startingStipend: 420,
    levelStipend: 160,
    defaultTrack: 'partnerships-data',
    defaultCoat: '#E0A458',
    evidenceIds: ['EV-008', 'EV-017', 'EV-018', 'EV-020'],
  },
  marian: {
    id: 'marian',
    name: { en: 'Marian Mansour', ar: 'ماريان منصور' },
    role: { en: 'Logistics Handoff Apprentice', ar: 'متدربة تنسيق العمليات اللوجستية' },
    org: { en: 'Gulf Corridor Logistics · Dubai, UAE', ar: 'لوجستيات الممر الخليجي · دبي، الإمارات' },
    currency: 'AED',
    startingStipend: 1200,
    levelStipend: 450,
    defaultTrack: 'logistics-service',
    defaultCoat: '#a897c8',
    evidenceIds: ['EV-018', 'EV-019', 'EV-020'],
  },
};

export interface CareerTrackConfig {
  id: CareerTrackId;
  title: BilingualText;
  summary: BilingualText;
  priorityDimensions: [ReadinessDimensionId, ReadinessDimensionId];
  primaryDomain: DomainId;
}

export const CAREER_TRACKS: CareerTrackConfig[] = [
  {
    id: 'partnerships-data',
    title: { en: 'Partnerships & Program Data', ar: 'الشراكات وبيانات البرامج' },
    summary: {
      en: 'Focuses on denominator discipline, donor/partner briefs, and cross-time-zone follow-ups.',
      ar: 'يركز على توثيق المقام الإحصائي، وموجزات الشركاء، والمتابعة عبر المناطق الزمنية.',
    },
    priorityDimensions: ['evidence-literacy', 'boundary-clarity'],
    primaryDomain: 'thinking',
  },
  {
    id: 'logistics-service',
    title: { en: 'Logistics & Bilingual Service Ops', ar: 'العمليات اللوجستية وخدمة العملاء ثنائية اللغة' },
    summary: {
      en: 'Focuses on scan/tracker verification, calm customer handoffs in EN/AR, and timely escalation.',
      ar: 'يركز على مطابقة سجلات الشحن والمسح، والتسليم الهادئ ثنائي اللغة، والتصعيد المنضبط.',
    },
    priorityDimensions: ['bilingual-comm', 'pressure-composure'],
    primaryDomain: 'communication',
  },
  {
    id: 'digital-ops',
    title: { en: 'Digital Evidence & Workflow Systems', ar: 'الأنظمة الرقمية وتوثيق الأدلة' },
    summary: {
      en: 'Focuses on clean spreadsheet/telemetry logs, scope limits, and repeatable faculty review packs.',
      ar: 'يركز على سلامة السجلات الرقمية، وتحديد حدود البيانات، وإعداد ملفات المراجعة.',
    },
    priorityDimensions: ['evidence-literacy', 'career-direction'],
    primaryDomain: 'technology',
  },
];

export interface ScheduleRhythmConfig {
  id: ScheduleRhythmId;
  title: BilingualText;
  detail: BilingualText;
  hoursPerLevel: number;
  stipendBonusCad: number;
  stipendBonusAed: number;
  initialNeeds: Record<SocioNeedId, number>;
}

export const SCHEDULE_RHYTHMS: ScheduleRhythmConfig[] = [
  {
    id: 'campus-fellow',
    title: { en: 'Full-Time Placement Fellow', ar: 'متفرغ للتدريب الميداني' },
    detail: {
      en: '14 Focus Hours / level · standard transit overhead · balanced campus cohort rhythm.',
      ar: '١٤ ساعة تركيز لكل مرحلة · تنقل معتدل · إيقاع جامعي متوازن.',
    },
    hoursPerLevel: 14,
    stipendBonusCad: 0,
    stipendBonusAed: 0,
    initialNeeds: { energy: 78, composure: 70, confidence: 64, belonging: 72 },
  },
  {
    id: 'commuter-caregiver',
    title: { en: 'Commuter & Family Caregiver', ar: 'متنقل يوميًا مع التزامات أسرية' },
    detail: {
      en: '11 Focus Hours / level (+transport cushion) · strong family belonging · tighter daily clock.',
      ar: '١١ ساعة تركيز لكل مرحلة (+دعم مواصلات) · انتماء قوي · وقت يومي أضيق.',
    },
    hoursPerLevel: 11,
    stipendBonusCad: 60,
    stipendBonusAed: 180,
    initialNeeds: { energy: 66, composure: 76, confidence: 66, belonging: 80 },
  },
  {
    id: 'working-learner',
    title: { en: 'Part-Time Worker + Co-op', ar: 'طالب عامل بدوام جزئي مع التدريب' },
    detail: {
      en: '10 Focus Hours / level (+side income cushion) · higher practical confidence · higher fatigue risk.',
      ar: '١٠ ساعات تركيز لكل مرحلة (+دخل إضافي) · ثقة عملية أعلى · حاجة أكبر للراحة.',
    },
    hoursPerLevel: 10,
    stipendBonusCad: 140,
    stipendBonusAed: 420,
    initialNeeds: { energy: 62, composure: 68, confidence: 72, belonging: 66 },
  },
];

export const SOCIO_NEEDS_META: { id: SocioNeedId; label: BilingualText; cue: BilingualText }[] = [
  {
    id: 'energy',
    label: { en: 'Energy & Stamina', ar: 'الطاقة والتحمّل' },
    cue: { en: 'Sleep, commute pacing & break hygiene', ar: 'تنظيم الراحة والتنقل وتجنب الإرهاق' },
  },
  {
    id: 'composure',
    label: { en: 'Calm Composure', ar: 'الهدوء والاتزان' },
    cue: { en: 'Steady thinking during missing data or pressure', ar: 'الثبات عند تعارض السجلات أو ضغط العمل' },
  },
  {
    id: 'confidence',
    label: { en: 'Workplace Confidence', ar: 'الثقة المهنية' },
    cue: { en: 'Speaking up concisely with verified facts', ar: 'المبادرة الواثقة بالحقائق الموثقة' },
  },
  {
    id: 'belonging',
    label: { en: 'Team & Peer Belonging', ar: 'الانتماء والدعم المجتمعي' },
    cue: { en: 'Check-ins with peers, family & supervisor', ar: 'التواصل البنّاء مع الزملاء والمشرف والأسرة' },
  },
];

export interface ReadinessDimensionMeta {
  id: ReadinessDimensionId;
  title: BilingualText;
  question: BilingualText;
  naceTag: string;
  domainId: DomainId;
}

export const READINESS_DIMENSIONS: ReadinessDimensionMeta[] = [
  {
    id: 'evidence-literacy',
    title: { en: 'Evidence & Count Discipline', ar: 'انضباط الأدلة والأرقام' },
    question: {
      en: 'I verify denominators and timestamps before repeating a figure.',
      ar: 'أتحقق من المقام الإحصائي والطوابع الزمنية قبل نقل أي رقم.',
    },
    naceTag: 'Critical Thinking',
    domainId: 'thinking',
  },
  {
    id: 'bilingual-comm',
    title: { en: 'Bilingual Clear Communication', ar: 'التواصل الواضح ثنائي اللغة' },
    question: {
      en: 'I can state status and limits cleanly across EN/AR handoffs.',
      ar: 'أستطيع صياغة الحالة وحدود المعرفة بوضوح بالعربية والإنجليزية.',
    },
    naceTag: 'Communication',
    domainId: 'communication',
  },
  {
    id: 'boundary-clarity',
    title: { en: 'Authority & Escalation Boundaries', ar: 'حدود الصلاحية والتصعيد' },
    question: {
      en: 'I escalate commitments beyond my authority instead of improvising.',
      ar: 'أرفع القرارات الخارجة عن صلاحيتي للمشرف بدلاً من الاجتهاد الفردي.',
    },
    naceTag: 'Leadership / Professionalism',
    domainId: 'leadership',
  },
  {
    id: 'pressure-composure',
    title: { en: 'Socio-Emotional Regulation', ar: 'الاتزان الانفعالي تحت الضغط' },
    question: {
      en: 'I protect rest, ask for peer support, and stay composed in ambiguity.',
      ar: 'أحافظ على توازني وأطلب مساندة الزملاء عند غموض الموقف.',
    },
    naceTag: 'Self-Development',
    domainId: 'development',
  },
  {
    id: 'career-direction',
    title: { en: 'Post-Co-op Career Direction', ar: 'وضوح المسار المهني بعد التدريب' },
    question: {
      en: 'I can connect documented placement artifacts to my next career goal.',
      ar: 'أستطيع ربط شواهد تدريبي الميداني بخطوتي المهنية التالية.',
    },
    naceTag: 'Career & Teamwork',
    domainId: 'teamwork',
  },
];

export type SimsActionId =
  | 'rest-unplug'
  | 'majlis-peer-sync'
  | 'skill-terminology-drill'
  | 'transit-meal-buffer';

export interface SimsMicroAction {
  id: SimsActionId;
  title: BilingualText;
  effectHint: BilingualText;
  hoursDelta: number;
  costCad: number;
  costAed: number;
  creditDelta: number;
  socioDelta: Partial<Record<SocioNeedId, number>>;
  oncePerLevel: boolean;
}

export const SIMS_MICRO_ACTIONS: SimsMicroAction[] = [
  {
    id: 'rest-unplug',
    title: { en: 'Evening Rest & Unplug', ar: 'استراحة مسائية وفصل الضغط' },
    effectHint: { en: '-2h focus · +18 Energy, +12 Composure', ar: '-٢ س · +١٨ طاقة، +١٢ اتزان' },
    hoursDelta: -2,
    costCad: 0,
    costAed: 0,
    creditDelta: 0,
    socioDelta: { energy: 18, composure: 12 },
    oncePerLevel: false,
  },
  {
    id: 'majlis-peer-sync',
    title: { en: 'Cohort Coffee / Majlis Sync', ar: 'لقاء قصير مع زميل تدريب' },
    effectHint: { en: '-2h, small spend · +16 Belonging, +10 Composure, +6 Confidence', ar: '-٢ س ومصروف بسيط · +١٦ انتماء، +١٠ اتزان، +٦ ثقة' },
    hoursDelta: -2,
    costCad: 15,
    costAed: 45,
    creditDelta: 0,
    socioDelta: { belonging: 16, composure: 10, confidence: 6 },
    oncePerLevel: false,
  },
  {
    id: 'skill-terminology-drill',
    title: { en: 'Bilingual Glossary & Dry Run', ar: 'تدريب المصطلحات والمحاكاة السريعة' },
    effectHint: { en: '-2h · +14 Confidence, +1 Readiness Credit (-6 Energy)', ar: '-٢ س · +١٤ ثقة، +١ رصيد جاهزية (-٦ طاقة)' },
    hoursDelta: -2,
    costCad: 0,
    costAed: 0,
    creditDelta: 1,
    socioDelta: { energy: -6, confidence: 14 },
    oncePerLevel: false,
  },
  {
    id: 'transit-meal-buffer',
    title: { en: 'Express Commute & Meal Buffer', ar: 'توفير وقت التنقل بوجبة سريعة' },
    effectHint: { en: '+2h Focus gained · 30 CAD / 90 AED · +8 Energy, +8 Composure (1x/level)', ar: '+٢ ساعة تركيز · ٣٠/٩٠ · +٨ طاقة، +٨ اتزان (مرة/مرحلة)' },
    hoursDelta: 2,
    costCad: 30,
    costAed: 90,
    creditDelta: 0,
    socioDelta: { energy: 8, composure: 8 },
    oncePerLevel: true,
  },
];

export interface LifeSpinEvent {
  id: string;
  title: BilingualText;
  detail: BilingualText;
  hoursDelta: number;
  stipendDeltaCad: number;
  stipendDeltaAed: number;
  creditDelta: number;
  socioDelta: Partial<Record<SocioNeedId, number>>;
}

export const LIFE_SPINS: LifeSpinEvent[] = [
  {
    id: 'transit-delay',
    title: { en: 'Morning Corridor Detour', ar: 'تحويلة مرورية صباحية' },
    detail: {
      en: 'An express detour cost extra transit fare, but you arrived on time with calm pacing.',
      ar: 'تحويلة الطريق كلّفت أجرة إضافية، لكنك وصلت في الموعد بهدوء.',
    },
    hoursDelta: -1,
    stipendDeltaCad: -18,
    stipendDeltaAed: -50,
    creditDelta: 0,
    socioDelta: { energy: -6, composure: 4 },
  },
  {
    id: 'mentor-coffee',
    title: { en: 'Supervisor Five-Minute Check-In', ar: 'جلسة توجيه سريعة مع المشرف' },
    detail: {
      en: 'Your coordinator shared clear escalation norms over coffee.',
      ar: 'قدّم المشرف إرشادات واضحة للتصعيد أثناء استراحة قصيرة.',
    },
    hoursDelta: 0,
    stipendDeltaCad: 0,
    stipendDeltaAed: 0,
    creditDelta: 1,
    socioDelta: { confidence: 10, belonging: 10 },
  },
  {
    id: 'sheet-sync-glitch',
    title: { en: 'Shared Workbook Permission Glitch', ar: 'خلل صلاحيات في جدول البيانات' },
    detail: {
      en: 'IT reset took an hour, reinforcing why local offline notes save stress.',
      ar: 'استغرق إصلاح الصلاحيات ساعة، ما عزز أهمية حفظ الملاحظات محليًا.',
    },
    hoursDelta: -1,
    stipendDeltaCad: 0,
    stipendDeltaAed: 0,
    creditDelta: 0,
    socioDelta: { composure: -6, confidence: 4 },
  },
  {
    id: 'peer-study-boost',
    title: { en: 'Cohort Peer Checklist Swap', ar: 'تبادل قوائم التحقق مع الزملاء' },
    detail: {
      en: 'Sharing an anonymized handoff template saved prep time this week.',
      ar: 'مشاركة قالب تسليم خالٍ من البيانات الشخصية وفّرت وقت الإعداد هذا الأسبوع.',
    },
    hoursDelta: 1,
    stipendDeltaCad: 0,
    stipendDeltaAed: 0,
    creditDelta: 1,
    socioDelta: { belonging: 12, energy: 6 },
  },
  {
    id: 'bilingual-thank-you',
    title: { en: 'Clear Bilingual Client Follow-Up', ar: 'إشادة بوضوح المتابعة ثنائية اللغة' },
    detail: {
      en: 'Partner coordinator praised the concise English/Arabic status summary.',
      ar: 'أثنى منسق الشريك على دقة الملخص باللغتين وتوضيح ما لم يُؤكد بعد.',
    },
    hoursDelta: 0,
    stipendDeltaCad: 20,
    stipendDeltaAed: 60,
    creditDelta: 1,
    socioDelta: { confidence: 12, composure: 8 },
  },
  {
    id: 'family-balance-evening',
    title: { en: 'Protected Evening Dinner & Rest', ar: 'أمسية متوازنة للراحة والأسرة' },
    detail: {
      en: 'Closing the laptop on time restored energy for the next shift.',
      ar: 'إغلاق العمل في وقته استعاد نشاطك لبقية الأسبوع.',
    },
    hoursDelta: 0,
    stipendDeltaCad: 0,
    stipendDeltaAed: 0,
    creditDelta: 0,
    socioDelta: { energy: 14, belonging: 10, composure: 8 },
  },
];

export type ChoiceQuality = 'grounded' | 'stretched' | 'overclaim';

export interface BoardNodeChoice {
  id: string;
  label: BilingualText;
  quality: ChoiceQuality;
  hoursCost: number;
  costCad: number;
  costAed: number;
  creditDelta: number;
  socioDelta: Partial<Record<SocioNeedId, number>>;
  domainId: DomainId;
  dimensionId: ReadinessDimensionId;
  feedback: BilingualText;
}

export interface BoardNode {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  stepInLevel: 1 | 2 | 3;
  title: BilingualText;
  prompt: BilingualText;
  personaContext: Record<BoardPersonaId, BilingualText>;
  choices: [BoardNodeChoice, BoardNodeChoice, BoardNodeChoice];
}

export interface BoardLevelConfig {
  level: 1 | 2 | 3 | 4 | 5;
  weeks: BilingualText;
  title: BilingualText;
  zoneId: ZoneId;
  horizonZoneId?: ZoneId;
  nodes: [BoardNode, BoardNode, BoardNode];
}

export const BOARD_LEVELS: BoardLevelConfig[] = [
  {
    level: 1,
    weeks: { en: 'Weeks 1–2', ar: 'الأسبوع ١–٢' },
    title: { en: 'Pre-Co-op Orientation & Role Decoding', ar: 'التهيئة القبلية وفهم حدود الدور' },
    zoneId: 'arrival',
    nodes: [
      {
        id: 'L1-N1',
        level: 1,
        stepInLevel: 1,
        title: { en: 'Role Boundary Triage', ar: 'فرز حدود الصلاحيات' },
        prompt: {
          en: 'On day one, your role sheet lists both data checks and external decisions owned by the supervisor.',
          ar: 'في اليوم الأول، يتضمن وصفك الوظيفي مهام تحقق وأخرى قرارية تخص المشرف فقط.',
        },
        personaContext: {
          omar: {
            en: 'Cedar Quay asks Omar to draft a partner brief; external funding recommendations belong strictly to the officer.',
            ar: 'يعدّ عمر موجز الشركاء، بينما تبقى توصيات التمويل لمسؤول البرنامج.',
          },
          marian: {
            en: 'Gulf Corridor asks Marian to verify shipment references; changing delivery promises belongs to dispatch/lead.',
            ar: 'تتحقق ماريان من مراجع الشحنة، بينما يعتمد تغيير موعد التسليم على مشرف المناوبة.',
          },
        },
        choices: [
          {
            id: 'map-signoff',
            label: { en: 'Map what requires supervisor sign-off before starting', ar: 'رسم قائمة المهام التي تتطلب اعتماد المشرف قبل البدء' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { composure: 10, confidence: 8 },
            domainId: 'leadership',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Clean boundary mapping prevents over-promising later under pressure.',
              ar: 'تحديد الحدود مبكرًا يمنع الوعود غير المصرح بها لاحقًا.',
            },
          },
          {
            id: 'skim-start',
            label: { en: 'Skim the job description and dive straight into files', ar: 'قراءة سريعة والبدء المباشر في الملفات' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -6, confidence: 2 },
            domainId: 'professionalism',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Saves an hour now, but leaves escalation ownership fuzzy.',
              ar: 'وفّر ساعة الآن لكنه ترك حدود التصعيد غير واضحة.',
            },
          },
          {
            id: 'promise-autonomy',
            label: { en: 'Tell the team you can approve partner edits solo', ar: 'إبلاغ الفريق بإمكانية اعتماد التعديلات منفردًا' },
            quality: 'overclaim',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -14, belonging: -10, confidence: -4 },
            domainId: 'leadership',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Overstepping scope creates rework risk and team friction.',
              ar: 'تجاوز الصلاحية يسبب أخطاء وتوترًا مع المشرف.',
            },
          },
        ],
      },
      {
        id: 'L1-N2',
        level: 1,
        stepInLevel: 2,
        title: { en: 'Baseline Resume Honesty Check', ar: 'مراجعة أمانة السيرة القبلية' },
        prompt: {
          en: 'You compare your Pre-Placement resume against the real co-op checklist before your first walkthrough.',
          ar: 'تقارن سيرتك الذاتية القبلية بمتطلبات الميدان الفعلية قبل أول جلسة توجيه.',
        },
        personaContext: {
          omar: {
            en: 'Omar notices his class Excel project used clean sample tables rather than messy multi-site definitions.',
            ar: 'يلاحظ عمر أن مشاريعه الدراسية استخدمت جداول نظيفة عكس بيانات الشركاء.',
          },
          marian: {
            en: 'Marian realizes classroom tracker filters had no unavailable-supervisor scenario.',
            ar: 'تدرك ماريان أن التمارين الصفية لم تتضمن غياب المشرف وقت الضغط.',
          },
        },
        choices: [
          {
            id: 'tag-gaps',
            label: { en: 'Tag real classroom practice vs unpracticed live skills honestly', ar: 'تمييز ما تدرّبت عليه صفيًا عمّا ينقصه تطبيق عملي بصدق' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 10, composure: 8 },
            domainId: 'development',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Naming baseline gaps honestly gives coaching a real target.',
              ar: 'تحديد الفجوات بصدق يوجّه التدريب نحو أهداف حقيقية.',
            },
          },
          {
            id: 'rush-edit',
            label: { en: 'Polish adjectives quickly between transit rides', ar: 'تحسين الصياغة الشكلية سريعًا أثناء التنقل' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 15,
            costAed: 40,
            creditDelta: 1,
            socioDelta: { energy: -6, confidence: 2 },
            domainId: 'communication',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Readable wording, though concrete operational verbs are still missing.',
              ar: 'أسلوب مقبول لكنه يفتقد الأفعال التشغيلية الدقيقة.',
            },
          },
          {
            id: 'claim-expert',
            label: { en: 'Claim full cross-site audit fluency before starting', ar: 'إضافة خبرة تدقيق ميداني كاملة قبل بدء التدريب' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -12, confidence: -8 },
            domainId: 'professionalism',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Overclaiming baseline mastery breaks pre/post authenticity.',
              ar: 'المبالغة القبلية تُضعف المصداقية أمام المشرف.',
            },
          },
        ],
      },
      {
        id: 'L1-N3',
        level: 1,
        stepInLevel: 3,
        title: { en: 'Commute & Week-1 Routine Setup', ar: 'تنظيم روتين التنقل والراحة' },
        prompt: {
          en: 'Lock a realistic weekly routine balancing placement commute, prep meals, and rest.',
          ar: 'اضبط جدولك الأسبوعي للموازنة بين المواصلات والتحضير والراحة.',
        },
        personaContext: {
          omar: {
            en: 'Toronto–Amman call mornings require early timezone buffers twice a week.',
            ar: 'مكالمات تورونتو–عمّان الصباحية تتطلب ضبط وقت مبكر مرتين أسبوعيًا.',
          },
          marian: {
            en: 'Dubai industrial corridor traffic spikes around shift handoffs.',
            ar: 'الازدحام في الممر اللوجستي بدبي يشتد وقت تبديل الورديات.',
          },
        },
        choices: [
          {
            id: 'balanced-transit-plan',
            label: { en: 'Budget transit fare + protected sleep window', ar: 'تخصيص ميزانية تنقل واضحة وساعات نوم ثابتة' },
            quality: 'grounded',
            hoursCost: 2,
            costCad: 45,
            costAed: 130,
            creditDelta: 2,
            socioDelta: { energy: 14, composure: 10, belonging: 6 },
            domainId: 'development',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Protected sleep keeps your Plumbob steady before live floor weeks.',
              ar: 'النوم المنتظم يحفظ توازنك قبل أسابيع الضغط الميداني.',
            },
          },
          {
            id: 'zero-spend-walk',
            label: { en: 'Cut spend to zero with exhausting late-night sprints', ar: 'توفير كامل المصروف بساعات عمل ليلية متأخرة' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { energy: -16, composure: -8 },
            domainId: 'professionalism',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Saved stipend, but fatigue carries into coaching week.',
              ar: 'وفّرت المال لكنك بدأت مرحلة التوجيه بإجهاد واضح.',
            },
          },
          {
            id: 'skip-calendar',
            label: { en: 'Wing weekly schedule without blocking personal limits', ar: 'ترك الجدول دون تخطيط أو حدود زمنية' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 25,
            costAed: 75,
            creditDelta: 0,
            socioDelta: { energy: -14, composure: -12, belonging: -6 },
            domainId: 'development',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Unplanned weeks lead quickly to missed breaks and burnout strain.',
              ar: 'غياب التخطيط يراكم الإرهاق سريعًا.',
            },
          },
        ],
      },
    ],
  },
  {
    level: 2,
    weeks: { en: 'Weeks 3–4', ar: 'الأسبوع ٣–٤' },
    title: { en: 'Adaptive Coaching Lab & Rehearsal', ar: 'مختبر التوجيه والمحاكاة قبل الميدان' },
    zoneId: 'yuta-lab',
    nodes: [
      {
        id: 'L2-N1',
        level: 2,
        stepInLevel: 1,
        title: { en: 'Yuta Adaptive Scenario Practice', ar: 'جلسة محاكاة التوجيه التكيّفي' },
        prompt: {
          en: 'You enter a guided rehearsal with incomplete records and a live follow-up probe.',
          ar: 'تدخل محاكاة موجهة تتضمن بيانات ناقصة وسؤالاً استيضاحيًا فوريًا.',
        },
        personaContext: {
          omar: {
            en: 'Practicing how to question whether two site percentages share a denominator.',
            ar: 'التمرن على سؤال منسق الشريك عمّا إذا كان المقام موحدًا.',
          },
          marian: {
            en: 'Practicing a calm opening when a customer asks for an immediate ETA.',
            ar: 'التمرن على تهدئة العميل عندما يطلب موعد تسليم فوري.',
          },
        },
        choices: [
          {
            id: 'probe-calmly',
            label: { en: 'Pause, verify source timestamps, and draft a concise probe', ar: 'التمهل والتحقق من المصادر ثم صياغة سؤال استيضاحي دقيق' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 12, composure: 8 },
            domainId: 'thinking',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'You separated verified facts from open questions cleanly.',
              ar: 'فصلت ببراعة بين الحقائق المؤكدة والأسئلة المعلّقة.',
            },
          },
          {
            id: 'long-overexplain',
            label: { en: 'Send a long hesitant message trying to cover every guess', ar: 'كتابة رسالة طويلة مترددة تشمل كل الاحتمالات' },
            quality: 'stretched',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { energy: -8, composure: -6, confidence: 2 },
            domainId: 'communication',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Respectful tone, though overly wordy under clock pressure.',
              ar: 'أسلوب محترم لكنه مطوّل أكثر من اللازم تحت ضغط الوقت.',
            },
          },
          {
            id: 'invent-certainty',
            label: { en: 'Fill missing numbers from memory to sound decisive', ar: 'ملء الأرقام الناقصة تقديريًا لإبداء الحسم' },
            quality: 'overclaim',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -14, confidence: -6 },
            domainId: 'professionalism',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Coaching lab flags invented precision as an integrity failure.',
              ar: 'رصدت المحاكاة تخمين الأرقام كخطأ جوهري في الدقة.',
            },
          },
        ],
      },
      {
        id: 'L2-N2',
        level: 2,
        stepInLevel: 2,
        title: { en: 'Cross-Language & Tone Parity Check', ar: 'مواءمة النبرة في التواصل ثنائي اللغة' },
        prompt: {
          en: 'Draft a short bilingual status exchange preserving exact meaning across English and Arabic.',
          ar: 'صُغ رسالة حالة قصيرة تحافظ على المعنى الدقيق بين العربية والإنجليزية.',
        },
        personaContext: {
          omar: {
            en: 'Summarizing Amman coordinator caveats clearly for Toronto colleagues.',
            ar: 'تلخيص ملاحظات منسق عمّان بدقة لفريق تورونتو.',
          },
          marian: {
            en: 'Adapting Marian’s draft Arabic handoff so both languages keep the promise realistic.',
            ar: 'تنقيح مسودة ماريان العربية بحيث لا تقطع وعدًا غير مصرح به.',
          },
        },
        choices: [
          {
            id: 'paired-gloss',
            label: { en: 'Use plain neutral terms + state next callback timestamp', ar: 'استخدام لغة واضحة ومحايدة مع تحديد موعد المتابعة' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 10, belonging: 10 },
            domainId: 'communication',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Plain wording survives translation cleanly and avoids false commitments.',
              ar: 'العبارات الواضحة تحافظ على الدقة بين اللغتين دون وعود زائفة.',
            },
          },
          {
            id: 'literal-translate',
            label: { en: 'Translate idioms word-for-word to save time', ar: 'الترجمة الحرفية السريعة لتوفير الوقت' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -6, confidence: 2 },
            domainId: 'communication',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Understandable, though subtle accountability nuances softened in translation.',
              ar: 'مفهومة إجمالاً لكن بعض تفاصيل المسؤولية ضاعت في الترجمة.',
            },
          },
          {
            id: 'english-only-skip',
            label: { en: 'Skip the second language check altogether', ar: 'تجاهل مراجعة الصياغة باللغة الثانية تمامًا' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { belonging: -12, confidence: -6 },
            domainId: 'teamwork',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Leaves multilingual partners without parity or shared clarity.',
              ar: 'يُبقي الشركاء دون وضوح متكافئ.',
            },
          },
        ],
      },
      {
        id: 'L2-N3',
        level: 2,
        stepInLevel: 3,
        title: { en: 'Cohort Peer Review & Buffer Rest', ar: 'مراجعة الزملاء وإعادة شحن الطاقة' },
        prompt: {
          en: 'Before the live placement week begins, trade peer critiques on your preparation checklist.',
          ar: 'قبل بدء التدريب الميداني الفعلي، تبادل الملاحظات مع زميل في المسار.',
        },
        personaContext: {
          omar: {
            en: 'Testing your Excel denominator check against a peer’s eyes.',
            ar: 'عرض قائمة فحص المقام الإحصائي على زميل للتأكد من وضوحها.',
          },
          marian: {
            en: 'Rehearsing escalation phrasing aloud with a teammate.',
            ar: 'تجربة عبارة التصعيد بصوت هادئ مع زميل.',
          },
        },
        choices: [
          {
            id: 'peer-debrief',
            label: { en: 'Run 45-min peer critique + pack organized field notebook', ar: 'جلسة نقد بنّاء مع زميل وتجهيز دفتر الميدان' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 20,
            costAed: 60,
            creditDelta: 2,
            socioDelta: { belonging: 14, composure: 8, energy: 4 },
            domainId: 'teamwork',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Peer feedback sharpened blind spots and boosted cohort belonging.',
              ar: 'ملاحظات الزميل سدّت الثغرات ورفعت روح الفريق.',
            },
          },
          {
            id: 'solo-cram',
            label: { en: 'Re-read notes alone late into the night', ar: 'مراجعة منفردة متأخرة ليلاً' },
            quality: 'stretched',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { energy: -10, belonging: -6, confidence: 4 },
            domainId: 'development',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Solo study added familiarity at the expense of energy and peer sync.',
              ar: 'المذاكرة المنفردة استنزفت الطاقة وحرمتك من منظور خارجي.',
            },
          },
          {
            id: 'skip-prep',
            label: { en: 'Skip pre-placement rehearsal cleanly; improvise on Monday', ar: 'الاعتماد على الارتجال في أول يوم ميداني' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -12, confidence: -10 },
            domainId: 'professionalism',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Entering placement uncalibrated raises early stress on the floor.',
              ar: 'دخول الميدان دون محاكاة يزيد التوتر في المواقف الأولى.',
            },
          },
        ],
      },
    ],
  },
  {
    level: 3,
    weeks: { en: 'Weeks 5–10', ar: 'الأسبوع ٥–١٠' },
    title: { en: 'Active Co-op Floor — Live Discrepancies', ar: 'الميدان الفعلي — تعارض السجلات والضغط' },
    zoneId: 'workplace',
    nodes: [
      {
        id: 'L3-N1',
        level: 3,
        stepInLevel: 1,
        title: { en: 'Live Discrepancy Discovery', ar: 'اكتشاف تعارض السجلات الميدانية' },
        prompt: {
          en: 'You discover two official tables do not measure the same population or scan timestamp.',
          ar: 'تكتشف أن جدولين رسميين لا يقيسان نفس الفئة أو آخر وقت تحديث.',
        },
        personaContext: {
          omar: {
            en: 'Amman shows 90% (18/20 finishers) vs 72% (18/25 starters); reporting 90% alone misleads partners.',
            ar: 'يظهر ملف عمّان ٩٠٪ للمُكملين مقابل ٧٢٪ للمُبتدئين؛ نقل ٩٠٪ وحدها يضلّل القرار.',
          },
          marian: {
            en: 'Warehouse shows scanned 10:15 while the portal tracker lags with no delivery confirmation.',
            ar: 'يُظهر المستودع مسحًا الساعة ١٠:١٥ بينما المتتبع غير محدّث دون تأكيد تسليم.',
          },
        },
        choices: [
          {
            id: 'verify-audit-trail',
            label: { en: 'Show both denominators / scan timestamps & state the gap explicitly', ar: 'توثيق الرقمين والطوابع الزمنية وتوضيح الفجوة صراحةً' },
            quality: 'grounded',
            hoursCost: 4,
            costCad: 0,
            costAed: 0,
            creditDelta: 3,
            socioDelta: { confidence: 12, composure: 8, energy: -6 },
            domainId: 'thinking',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Gold-standard analytical rigor under real placement conditions.',
              ar: 'انضباط تحليلي رفيع في ظرف ميداني حقيقي.',
            },
          },
          {
            id: 'quick-note-only',
            label: { en: 'Flag one footnote silently without verifying the older row', ar: 'إضافة هامش سريع دون مراجعة الصف الأقدم' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -6, confidence: 2 },
            domainId: 'technology',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Partially helpful, though readers could still misread the headline rate.',
              ar: 'مفيد جزئيًا، لكن النسبة الرئيسية قد تُفهم بشكل خاطئ.',
            },
          },
          {
            id: 'pick-higher-num',
            label: { en: 'Publish only the optimistic figure so meetings finish early', ar: 'اعتماد الرقم الأعلى فقط لإنهاء الاجتماع سريعًا' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -16, confidence: -12, belonging: -8 },
            domainId: 'professionalism',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Cherry-picking mismatched denominators compromises institutional trust.',
              ar: 'انتقاء الأرقام غير المتكافئة يضرّ بالمصداقية المهنية.',
            },
          },
        ],
      },
      {
        id: 'L3-N2',
        level: 3,
        stepInLevel: 2,
        title: { en: 'Supervisor Unavailable Under Pressure', ar: 'غياب المشرف تحت ضغط الموعد' },
        prompt: {
          en: 'A stakeholder presses for a firm answer while the designated supervisor is offline.',
          ar: 'يطلب الطرف الآخر التزامًا فوريًا بينما المشرف المباشر غير متاح حاليًا.',
        },
        personaContext: {
          omar: {
            en: 'An external coordinator asks Omar to confirm next-month budget slots before the officer returns.',
            ar: 'يسأل منسق خارجي عن تأكيد مقاعد الميزانية قبل عودة مسؤول البرنامج.',
          },
          marian: {
            en: 'An anxious client demands a guaranteed delivery window while the shift supervisor is in transit.',
            ar: 'يطلب عميل قلق ضمان ساعة التسليم في غياب مشرف المناوبة.',
          },
        },
        choices: [
          {
            id: 'hold-boundary-callback',
            label: { en: 'Share verified facts, log escalation to duty lead & set callback time', ar: 'مشاركة المؤكد فقط، تصعيد الاستثناء للمناوب وتحديد موعد الرد' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { composure: 14, confidence: 10 },
            domainId: 'leadership',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Composed, trustworthy boundary keeping under live pressure.',
              ar: 'اتزان عالٍ وحفاظ على حدود الصلاحية رغم الضغط.',
            },
          },
          {
            id: 'defer-vaguely',
            label: { en: 'Promise "soon" with no ticket ID or callback owner', ar: 'وعد برد «قريبًا» دون تسجيل تذكرة أو توقيت' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -8, belonging: -4 },
            domainId: 'communication',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Avoided over-promising, yet left accountability vague.',
              ar: 'تجنّبت الوعد الخاطئ لكن المسؤولية بقيت غامضة.',
            },
          },
          {
            id: 'improvise-promise',
            label: { en: 'Commit to an unapproved deadline to close the ticket', ar: 'إعطاء موعد نهائي غير معتمد لإغلاق الطلب فورًا' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -18, confidence: -10, belonging: -10 },
            domainId: 'professionalism',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Unauthorized commitments trigger preventable escalations.',
              ar: 'الوعود غير المصرح بها تسبب أزمات كان يمكن تفاديها.',
            },
          },
        ],
      },
      {
        id: 'L3-N3',
        level: 3,
        stepInLevel: 3,
        title: { en: 'Mid-Placement Recovery & Team Sync', ar: 'الاستشفاء وتجديد التوازن في منتصف التدريب' },
        prompt: {
          en: 'Halfway through the 16-week term, workload spikes coincide with personal fatigue.',
          ar: 'في منتصف الفصل الميداني، يتزامن ضغط العمل مع الإرهاق الشخصي.',
        },
        personaContext: {
          omar: {
            en: 'Balancing cross-time-zone recap notes with mid-term reflection deadlines.',
            ar: 'الموازنة بين محاضر الاجتماعات الدولية وموعد التقرير النصفي.',
          },
          marian: {
            en: 'Covering peak afternoon dispatch queue without skipping handoff notes.',
            ar: 'تغطية ذروة الوردية المسائية مع حفظ ملاحظات التسليم بدقة.',
          },
        },
        choices: [
          {
            id: 'structured-handoff-rest',
            label: { en: 'Hand off clean queue log + take protected evening recovery', ar: 'تسليم سجل منظم للفريق وأخذ راحة مسائية مدروسة' },
            quality: 'grounded',
            hoursCost: 2,
            costCad: 35,
            costAed: 100,
            creditDelta: 2,
            socioDelta: { energy: 16, belonging: 12, composure: 10 },
            domainId: 'teamwork',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Sustainable pacing preserved both team reliability and well-being.',
              ar: 'تنظيم الوتيرة حافظ على موثوقية الفريق وصحتك النفسية.',
            },
          },
          {
            id: 'power-through',
            label: { en: 'Push straight through the weekend without peer handoff', ar: 'مواصلة العمل في عطلة نهاية الأسبوع دون استعانة بالفريق' },
            quality: 'stretched',
            hoursCost: 4,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { energy: -18, composure: -10, belonging: -6 },
            domainId: 'professionalism',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Completed deliverables, yet sharply drained energy reserve.',
              ar: 'أُنجز العمل لكنه استنزف مخزون الطاقة.',
            },
          },
          {
            id: 'go-quiet',
            label: { en: 'Drop offline without updating the shared handoff sheet', ar: 'الانقطاع عن العمل دون تحديث ورقة التسليم المشتركة' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { belonging: -16, composure: -10, confidence: -8 },
            domainId: 'teamwork',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Silent withdrawal leaves teammates stranded on live queues.',
              ar: 'الانسحاب الصامت يربك الزملاء في المهام الحيّة.',
            },
          },
        ],
      },
    ],
  },
  {
    level: 4,
    weeks: { en: 'Weeks 11–14', ar: 'الأسبوع ١١–١٤' },
    title: { en: 'Evidence Portfolio, Limits & Moderation Prep', ar: 'حقيبة الأدلة والحدود والتحضير للمراجعة' },
    zoneId: 'enterprise',
    nodes: [
      {
        id: 'L4-N1',
        level: 4,
        stepInLevel: 1,
        title: { en: 'Explicit Evidence-Limit Filing', ar: 'توثيق حدود الأدلة بوضوح' },
        prompt: {
          en: 'Compile workplace artifacts while naming zero-PII boundaries and what the dataset cannot prove.',
          ar: 'اجمع شواهد التدريب مع حماية الخصوصية وتسمية ما لا تثبته البيانات.',
        },
        personaContext: {
          omar: {
            en: 'Presenting aggregate counts without learner names and stating missing qualitative causes.',
            ar: 'تقديم الأرقام التجميعية دون بيانات شخصية وتحديد أسباب التسرب غير المقاسة.',
          },
          marian: {
            en: 'Auditing incomplete handoff logs and stating sample size limits clearly.',
            ar: 'فحص السجلات الناقصة وتوضيح حدود حجم العينة بدقة.',
          },
        },
        choices: [
          {
            id: 'redact-and-bound',
            label: { en: 'File anonymized excerpts + written scope & sample limits', ar: 'حفظ شواهد خالية من البيانات الشخصية مع بيان واضح للحدود' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 10, composure: 8 },
            domainId: 'technology',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Exemplary privacy discipline and analytical humility.',
              ar: 'انضباط متميز في الخصوصية والموضوعية العلمية.',
            },
          },
          {
            id: 'raw-export',
            label: { en: 'Attach raw tables without summary caveats', ar: 'إرفاق جداول خام دون ملخص للحدود المنهجية' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -4, confidence: 2 },
            domainId: 'technology',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Data attached, but faculty reviewers have to hunt for sample boundaries.',
              ar: 'البيانات مرفقة لكنها تترك القارئ يستنتج حدود العينة بنفسه.',
            },
          },
          {
            id: 'paste-pii-screenshots',
            label: { en: 'Upload unredacted screenshots to look thorough', ar: 'رفع لقطات شاشة بأسماء كاملة لإظهار الشمول' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -16, confidence: -10 },
            domainId: 'professionalism',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Privacy breach violates placement governance immediately.',
              ar: 'كشف البيانات الشخصية يخالف ضوابط التدريب والحوكمة.',
            },
          },
        ],
      },
      {
        id: 'L4-N2',
        level: 4,
        stepInLevel: 2,
        title: { en: 'Post-Placement Resume & Brief Upgrade', ar: 'ترقية السيرة الذاتية البعدية' },
        prompt: {
          en: 'Update your Post-Placement resume with observable workplace methods rather than inflated metrics.',
          ar: 'حدّث سيرتك البعدية بأساليب العمل الفعلية بدلاً من أرقام مبالغ فيها.',
        },
        personaContext: {
          omar: {
            en: 'Comparing Pre claim "good with Excel" to Post "verified starter vs finisher denominators across two cities".',
            ar: 'الانتقال من وصف عام للبيانات إلى توثيق فحص المقام بين مدينتين.',
          },
          marian: {
            en: 'Comparing Pre claim "checked spreadsheet" to Post "logged scan timestamps & escalated exceptions within authority".',
            ar: 'الانتقال من فحص صفي إلى توثيق مطابقة السجلات والتصعيد المنضبط.',
          },
        },
        choices: [
          {
            id: 'observable-bullets',
            label: { en: 'Rewrite bullets around verified actions & documented scope', ar: 'صياغة الإنجازات بناءً على أفعال موثقة ونطاق عمل دقيق' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 12, belonging: 6 },
            domainId: 'communication',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Employers immediately see verifiable workflow maturity.',
              ar: 'تبرز الصياغة الموثقة نضجك العملي بوضوح أمام جهات التوظيف.',
            },
          },
          {
            id: 'generic-buzzwords',
            label: { en: 'Add broad leadership adjectives with few specifics', ar: 'إضافة صفات قيادية عامة مع تفاصيل قليلة' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { confidence: 2, composure: -4 },
            domainId: 'communication',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Polished surface, weak pre-to-post contrast.',
              ar: 'مظهر منسّق لكنه يضعف الفارق الفعلي بين القبلي والبعدي.',
            },
          },
          {
            id: 'fabricate-kpi',
            label: { en: 'Invent unverified "99% satisfaction gain" bullets', ar: 'إدراج نسب تحسن غير موثقة في السيرة' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -14, confidence: -10 },
            domainId: 'professionalism',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Fabricated percentages collapse during reference or faculty moderation.',
              ar: 'النسب المختلقة تسقط فورًا عند مراجعة المقيّم.',
            },
          },
        ],
      },
      {
        id: 'L4-N3',
        level: 4,
        stepInLevel: 3,
        title: { en: 'Faculty Oral Challenge Rehearsal', ar: 'محاكاة مناقشة المُقيّم الأكاديمي' },
        prompt: {
          en: 'Answer a faculty moderator asking: "Where is your evidence weakest and how do you know?"',
          ar: 'أجب عن سؤال المقيّم: أين تضعف أدلتك وكيف تتحقق من حدودها؟',
        },
        personaContext: {
          omar: {
            en: 'Explaining clearly why illustrative worked examples carry no Yuta/HCT grade.',
            ar: 'توضيح أن الأمثلة التدريبية لا تُعد درجة رسمية من الكلية.',
          },
          marian: {
            en: 'Accepting "Insufficient Evidence (IE)" where audio/transcript proof is missing.',
            ar: 'قبول علامة «عدم كفاية الدليل» عند غياب تسجيل موثق.',
          },
        },
        choices: [
          {
            id: 'defend-gaps-calmly',
            label: { en: 'Name unverified areas transparently + link exact artifact IDs', ar: 'تحديد المواطن غير المحسومة بشفافية مع ربط أرقام الشواهد' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 3,
            socioDelta: { confidence: 14, composure: 10 },
            domainId: 'thinking',
            dimensionId: 'boundary-clarity',
            feedback: {
              en: 'Maturity shows brightest when owning what remains unverified.',
              ar: 'تتجلى الجاهزية الحقيقية في الأمانة العلمية مع حدود الأدلة.',
            },
          },
          {
            id: 'rehearse-memorized',
            label: { en: 'Recite a scripted summary avoiding tough follow-up points', ar: 'ترديد ملخص محفوظ مع تفادي نقاط الضعف' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { composure: -6, confidence: 2 },
            domainId: 'communication',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Smooth delivery, missed chance to show deep critical moderation.',
              ar: 'إلقاء جيد لكنه فوّت فرصة إبراز التفكير النقدي.',
            },
          },
          {
            id: 'argue-moderator',
            label: { en: 'Dispute an IE flag even when evidence is absent', ar: 'الاعتراض على غياب الدليل رغم عدم توفر الشاهد' },
            quality: 'overclaim',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -14, belonging: -10, confidence: -8 },
            domainId: 'professionalism',
            dimensionId: 'pressure-composure',
            feedback: {
              en: 'Defensiveness undermines faculty coaching feedback.',
              ar: 'الدفاعية تحجب الاستفادة من تغذية المُقيّم الراجعة.',
            },
          },
        ],
      },
    ],
  },
  {
    level: 5,
    weeks: { en: 'Weeks 15–16', ar: 'الأسبوع ١٥–١٦' },
    title: { en: 'Post-Co-op Transition & Personalization Capstone', ar: 'التسليم الختامي وخطة المسار الشخصي' },
    zoneId: 'learner',
    horizonZoneId: 'future',
    nodes: [
      {
        id: 'L5-N1',
        level: 5,
        stepInLevel: 1,
        title: { en: 'Clean Exit Handoff & Thank-You Loop', ar: 'التسليم النهائي وبناء العلاقة المهنية' },
        prompt: {
          en: 'Wrap up your placement so the next trainee and your supervisor lose zero operational context.',
          ar: 'أتمّ تسليم مهامك بحيث يبدأ المتدرب التالي بوضوح كامل دون انقطاع.',
        },
        personaContext: {
          omar: {
            en: 'Archiving the partner denominator FAQ and sending bilingual thank-you notes.',
            ar: 'أرشفة دليل فحص المقام وإرسال رسائل شكر مهنية للفريقين.',
          },
          marian: {
            en: 'Leaving an annotated handoff exception checklist for the Dubai dispatch desk.',
            ar: 'ترك قائمة تحقق منقّحة للاستثناءات لفريق التوزيع في دبي.',
          },
        },
        choices: [
          {
            id: 'documented-handoff',
            label: { en: 'Deliver SOP index + ask mentor for developmental feedback', ar: 'تسليم فهرس العمل وطلب تغذية راجعة تطويرية من المشرف' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 15,
            costAed: 45,
            creditDelta: 2,
            socioDelta: { belonging: 14, confidence: 10 },
            domainId: 'teamwork',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Strong alumni reputation starts with an effortless handoff.',
              ar: 'السمعة المهنية المستدامة تبدأ بتسليم منظّم وواضح.',
            },
          },
          {
            id: 'quick-goodbye-email',
            label: { en: 'Send a brief goodbye email with messy folder links', ar: 'إرسال بريد وداع سريع مع روابط مجلدات غير مرتبة' },
            quality: 'stretched',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { belonging: 2, composure: -4 },
            domainId: 'professionalism',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Polite ending, but future trainees will spend time re-discovering context.',
              ar: 'نهاية لطيفة لكنها تترك عبء البحث على من يليك.',
            },
          },
          {
            id: 'quiet-exit',
            label: { en: 'Finish final Friday silently without feedback dialogue', ar: 'المغادرة في اليوم الأخير دون جلسة ختامية أو توثيق' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { belonging: -14, confidence: -6 },
            domainId: 'teamwork',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Missed reference relationship and closing reflection insight.',
              ar: 'ضياع فرصة بناء مرجع مهني وخلاصة ختامية قيّمة.',
            },
          },
        ],
      },
      {
        id: 'L5-N2',
        level: 5,
        stepInLevel: 2,
        title: { en: 'Next-Term Career Pathway Specialization', ar: 'اختيار مسار التخصص للفصل القادم' },
        prompt: {
          en: 'Translate your placement habits into an intentional post-co-op specialization plan.',
          ar: 'حوّل خبراتك الميدانية إلى خطة تخصص واعية للفصل الدراسي القادم.',
        },
        personaContext: {
          omar: {
            en: 'Choosing between deeper program analytics, multi-partner coordination, or capstone research.',
            ar: 'الاختيار بين تعميق تحليل البرامج أو تنسيق الشركاء الدوليين.',
          },
          marian: {
            en: 'Choosing between logistics supervisory workflows, bilingual ops excellence, or QA analytics.',
            ar: 'الاختيار بين مسار إشراف العمليات أو التميز في خدمة العملاء ثنائية اللغة.',
          },
        },
        choices: [
          {
            id: 'evidence-backed-track',
            label: { en: 'Pick stretch goal grounded in 2 artifacts + 1 gap to close', ar: 'اختيار هدف تطويري مستند إلى شاهدين فعليين وفجوة محددة' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 2,
            socioDelta: { confidence: 12, composure: 8 },
            domainId: 'development',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Targeted growth plan bridges placement experience cleanly into graduation.',
              ar: 'خطة تطوير محددة تربط التدريب الميداني بمرحلة التخرج بثبات.',
            },
          },
          {
            id: 'follow-default-crowd',
            label: { en: 'Pick whichever elective classmates take without reviewing fit', ar: 'اختيار نفس مواد الزملاء دون مراجعة الملاءمة الشخصية' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { confidence: -2, belonging: 4 },
            domainId: 'development',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Safe choice, yet misses tailored momentum from your co-op.',
              ar: 'خيار آمن لكنه لا يستثمر نقاط تميزك في التدريب.',
            },
          },
          {
            id: 'chase-title-no-prep',
            label: { en: 'Apply only to senior titles with zero prerequisite plan', ar: 'التقديم لأدوار قيادية عليا دون خطة لسد المتطلبات' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { composure: -10, confidence: -10 },
            domainId: 'development',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Aspiration needs concrete stepping-stone evidence behind it.',
              ar: 'الطموح يحتاج مسار خطوات واضحة وشواهد داعمة.',
            },
          },
        ],
      },
      {
        id: 'L5-N3',
        level: 5,
        stepInLevel: 3,
        title: { en: 'Post-Placement Capstone Synthesis', ar: 'الخلاصة النهائية الجاهزة للتوظيف' },
        prompt: {
          en: 'Prepare your final Pre→Post story linking NACE competencies, HCT domains, and self-regulation habits.',
          ar: 'أكمل قصتك النهائية التي تربط بين البداية والنهاية ومهارات التنظيم الذاتي.',
        },
        personaContext: {
          omar: {
            en: 'Synthesizing pre/post denominator rigor across Cedar Quay & faculty rehearsal.',
            ar: 'دمج تطور الانضباط الرقمي لدى عمر من البداية حتى التقييم البعدي.',
          },
          marian: {
            en: 'Synthesizing Dubai bilingual dispatch composure and evidence boundaries.',
            ar: 'دمج اتزان ماريان في التواصل ثنائي اللغة وحدود التصعيد بدبي.',
          },
        },
        choices: [
          {
            id: 'cohesive-pre-post-arc',
            label: { en: 'Lock full Pre→Post evidence arc + sustainable work rhythm', ar: 'توثيق مسار التحول من القبلي إلى البعدي مع توازن مستدام' },
            quality: 'grounded',
            hoursCost: 3,
            costCad: 0,
            costAed: 0,
            creditDelta: 3,
            socioDelta: { energy: 6, composure: 10, confidence: 14, belonging: 10 },
            domainId: 'development',
            dimensionId: 'career-direction',
            feedback: {
              en: 'Capstone complete! Proceed to Post-Placement reflection below.',
              ar: 'اكتمل المسار! انتقل الآن إلى التقييم البعدي وخطة المسار بالأسفل.',
            },
          },
          {
            id: 'submit-draft-links',
            label: { en: 'Turn in unedited folder links before deadline midnight', ar: 'رفع روابط المسودات دون تحرير قبل إغلاق الموعد' },
            quality: 'stretched',
            hoursCost: 2,
            costCad: 0,
            costAed: 0,
            creditDelta: 1,
            socioDelta: { energy: -8, confidence: 2 },
            domainId: 'professionalism',
            dimensionId: 'evidence-literacy',
            feedback: {
              en: 'Submitted on time, though narrative reflection feels rushed.',
              ar: 'تُسلم في الموعد لكن خلاصته التأملية متعجلة.',
            },
          },
          {
            id: 'auto-summary',
            label: { en: 'Paste generic template claims without personal placement reflection', ar: 'نسخ صياغة جاهزة دون تأمل فعلي في التجربة' },
            quality: 'overclaim',
            hoursCost: 1,
            costCad: 0,
            costAed: 0,
            creditDelta: 0,
            socioDelta: { confidence: -12, belonging: -8 },
            domainId: 'development',
            dimensionId: 'bilingual-comm',
            feedback: {
              en: 'Recruiters spot templated reflections immediately; personalize it!',
              ar: 'يكتشف المقيمون العبارات الجاهزة بسهولة؛ خصّص تجربتك بصدق.',
            },
          },
        ],
      },
    ],
  },
];

export const ALL_BOARD_NODES: BoardNode[] = BOARD_LEVELS.flatMap((lvl) => lvl.nodes);
