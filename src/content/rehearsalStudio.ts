export type StudioLang = 'en' | 'ar';
export type StudioPersonaId = 'omar' | 'marian';
export type StudioStage = 'baseline' | 'placement' | 'debrief' | 'review';
export type StudioTaskId = 'measure' | 'clarify' | 'own' | 'limit';
export type DomainId =
  | 'communication'
  | 'thinking'
  | 'technology'
  | 'teamwork'
  | 'leadership'
  | 'professionalism'
  | 'development';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface StudioTaskMeta {
  id: StudioTaskId;
  name: BilingualText;
}

export interface HctDomainMeta {
  id: DomainId;
  name: BilingualText;
  criterion: BilingualText;
}

export interface StudioEvidenceItem {
  id: string;
  title: BilingualText;
  text: BilingualText;
  limit: BilingualText;
}

export interface StudioTaskPrompt {
  pre: BilingualText;
  post: BilingualText;
  hint: BilingualText;
  preSample: BilingualText;
  postSample: BilingualText;
  ref: string;
  probeSample: BilingualText;
  probe: BilingualText;
}

export interface StudioRatingExample {
  value: 0 | 1 | 2 | 3 | 4 | 'IE';
  ref: string;
  why: BilingualText;
  gap?: BilingualText;
}

export interface StudioPersonaConfig {
  id: StudioPersonaId;
  name: BilingualText;
  role: BilingualText;
  context: BilingualText;
  evidence: StudioEvidenceItem[];
  tasks: Record<StudioTaskId, StudioTaskPrompt>;
  ratings: StudioRatingExample[];
}

export const STUDIO_RUBRIC_LABEL = 'HCT proposed seven-domain framework · faculty rehearsal';

export const STUDIO_STAGES: StudioStage[] = ['baseline', 'placement', 'debrief', 'review'];

export const STAGE_LABELS: Record<StudioStage, BilingualText> = {
  baseline: { en: 'Baseline', ar: 'التقييم القبلي' },
  placement: { en: 'Placement', ar: 'التدريب الميداني' },
  debrief: { en: 'Debrief', ar: 'المراجعة البعدية' },
  review: { en: 'Faculty review', ar: 'مراجعة المُقيّم' },
};

export const STUDIO_TASKS: StudioTaskMeta[] = [
  { id: 'measure', name: { en: 'Read the numbers', ar: 'تفسير الأرقام' } },
  { id: 'clarify', name: { en: 'Clarify with a partner', ar: 'الاستيضاح من الشريك' } },
  { id: 'own', name: { en: 'Identify your decision', ar: 'تحديد مسؤولية القرار' } },
  { id: 'limit', name: { en: 'Identify the evidence limit', ar: 'تحديد حدود الأدلة' } },
];

export const HCT_DOMAINS: HctDomainMeta[] = [
  {
    id: 'communication',
    name: { en: 'Professional Communication & Collaboration', ar: 'التواصل والتعاون المهني' },
    criterion: { en: 'Written Communication', ar: 'التواصل الكتابي' },
  },
  {
    id: 'thinking',
    name: { en: 'Critical Thinking & Problem-Solving', ar: 'التفكير النقدي وحل المشكلات' },
    criterion: { en: 'Analysis & Evaluation', ar: 'التحليل والتقييم' },
  },
  {
    id: 'technology',
    name: { en: 'Technology & Digital Literacy', ar: 'التكنولوجيا والثقافة الرقمية' },
    criterion: { en: 'Data Management & Information Literacy', ar: 'إدارة البيانات والثقافة المعلوماتية' },
  },
  {
    id: 'teamwork',
    name: { en: 'Teamwork & Collaboration', ar: 'العمل الجماعي والتعاون' },
    criterion: { en: 'Team Collaboration & Contribution', ar: 'التعاون والمساهمة ضمن الفريق' },
  },
  {
    id: 'leadership',
    name: { en: 'Leadership', ar: 'القيادة' },
    criterion: { en: 'Decision-Making & Accountability', ar: 'اتخاذ القرار والمساءلة' },
  },
  {
    id: 'professionalism',
    name: { en: 'Professionalism', ar: 'المهنية' },
    criterion: { en: 'Reliability & Accountability', ar: 'الموثوقية والمساءلة' },
  },
  {
    id: 'development',
    name: { en: 'Career Development & Self-Awareness', ar: 'التطور المهني والوعي بالذات' },
    criterion: { en: 'Continuous Learning & Growth Mindset', ar: 'التعلم المستمر وعقلية النمو' },
  },
];

export const RUBRIC_ANCHORS: BilingualText[] = [
  { en: 'Not Evident', ar: 'لم يظهر' },
  { en: 'Needs Improvement', ar: 'يحتاج إلى تحسين' },
  { en: 'Progressing', ar: 'في طور التقدم' },
  { en: 'Competent', ar: 'متمكن' },
  { en: 'Proficient', ar: 'متقن' },
];

export const STUDIO_PERSONAS: Record<StudioPersonaId, StudioPersonaConfig> = {
  omar: {
    id: 'omar',
    name: { en: 'Omar Haddad', ar: 'عمر حداد' },
    role: {
      en: 'International Development Partnerships Co-op · Toronto',
      ar: 'تدريب تعاوني في شراكات التنمية الدولية · تورونتو',
    },
    context: {
      en: 'At Cedar Quay Partnerships, Omar prepares a short comparison for the programme officer. His file follows training partners in Toronto and Amman.',
      ar: 'يُعدّ عمر في مؤسسة سيدار كواي للشراكات مقارنة موجزة لمسؤول البرنامج. يتناول ملفه شريكين تدريبيين في تورونتو وعمّان.',
    },
    evidence: [
      {
        id: 'counts',
        title: { en: 'O4 · Aggregate source comparison', ar: 'O4 · المقارنة المجمعة' },
        text: {
          en: 'A worked reconstruction preserves three rows: Toronto, 24 interviews / 30 starters (80%); first Amman return, 18 interviews / 20 finishers (90%); corrected Amman comparison, 18 interviews / 25 starters (72%).',
          ar: 'تحتفظ إعادة البناء التدريبية بثلاثة صفوف: تورونتو، 24 مقابلة من 30 ممن بدؤوا (80٪)؛ عمّان في أول تقرير، 18 مقابلة من 20 ممن أنهوا (90٪)؛ وعمّان بعد التصحيح، 18 مقابلة من 25 ممن بدؤوا (72٪).',
        },
        limit: {
          en: 'Reconstructed from the fictional learner account. It permits recalculation. Independent partner registers are absent.',
          ar: 'أعيد بناء الجدول من رواية المتعلم الافتراضية. يمكن إعادة الحساب. ولا تتوفر سجلات مستقلة للشريكين.',
        },
      },
      {
        id: 'handoff',
        title: { en: 'O3 · One-page partner brief', ar: 'O3 · مذكرة الشريك من صفحة واحدة' },
        text: {
          en: 'The reconstructed brief gives both counts, removes the ranking and proposes using starter and finisher counts in the next return. The programme officer decides on circulation.',
          ar: 'تبيّن المذكرة المعاد بناؤها العددين وتحذف الترتيب وتقترح ذكر من بدؤوا ومن أنهوا في التقرير التالي. ويعود قرار التعميم إلى مسؤولة البرنامج.',
        },
        limit: {
          en: 'An authored reconstruction of O2, rather than independent confirmation of the learner’s account.',
          ar: 'مادة تدريبية أعيد بناؤها من O2؛ لا تشكل تحققاً مستقلاً من رواية المتعلم.',
        },
      },
      {
        id: 'next',
        title: { en: 'O2 · End-of-placement report', ar: 'O2 · تقرير نهاية التدريب' },
        text: {
          en: 'Omar reports that the partners agreed to record both starters and finishers. His term ended before the next return. He did not observe job outcomes.',
          ar: 'ذكر عمر أن الشريكين اتفقا على تسجيل من بدؤوا ومن أنهوا. وانتهت فترة تدريبه قبل التقرير التالي. لم يلاحظ نتائج التوظيف.',
        },
        limit: {
          en: 'Fictional learner recollection. A dated next return or independent workplace observation is missing.',
          ar: 'رواية افتراضية للمتعلم. لا يتوفر تقرير لاحق مؤرّخ أو ملاحظة مستقلة من مكان العمل.',
        },
      },
      {
        id: 'resume',
        title: { en: 'O1 · Post-placement résumé', ar: 'O1 · السيرة الذاتية بعد التدريب' },
        text: {
          en: 'Omar describes checking the participant definition, updating the workbook and revising a brief for the programme officer.',
          ar: 'يصف عمر التحقق من تعريف المشاركين وتحديث جدول البيانات وتعديل مذكرة لمسؤولة البرنامج.',
        },
        limit: {
          en: 'Fictional learner-authored summary. Read the longer O2 account for attribution and limits.',
          ar: 'ملخص افتراضي كتبه المتعلم. يوضّح تقرير O2 المسؤوليات وحدود الأدلة بمزيد من التفصيل.',
        },
      },
    ],
    tasks: {
      measure: {
        pre: { en: 'In your transit project, what changed your recommendation?', ar: 'في مشروع أجور النقل، ماذا غيّر توصيتك؟' },
        post: { en: 'What did the 20 represent, and why did you replace it with 25?', ar: 'ماذا مثّل العدد 20؟ ولماذا استبدلته بالعدد 25؟' },
        hint: {
          en: 'Take two fractions and name what each denominator counts. Recalculate only after the populations match.',
          ar: 'اختر كسرين وحدّد ما يمثله مقام كل منهما. أعد الحساب بعد التأكد من تشابه المجموعتين.',
        },
        preSample: {
          en: 'It came down to trips. A pass made sense for the student who travelled often. With fewer trips, single fares could cost less. I showed all three schedules in Excel.',
          ar: 'اعتمد الأمر على عدد الرحلات. فالاشتراك مناسب لمن يتنقل كثيراً، وقد تكون الأجرة الفردية أقل كلفة لمن يتنقل أقل. عرضت الجداول الثلاثة في إكسل.',
        },
        postSample: {
          en: 'The 20 were finishers. Toronto had counted starters. The Amman coordinator confirmed 25 starters and the same 18 interviews. That gave me 18 out of 25, or 72%, alongside Toronto’s 24 out of 30, or 80%.',
          ar: 'كان العدد 20 لمن أنهوا التدريب، في حين استخدمت تورونتو عدد من بدؤوا. أكّد منسق عمّان أن 25 بدؤوا وأن عدد المقابلات ظل 18، فأصبح المعدل 18 من 25، أي 72٪، مقابل 24 من 30، أي 80٪ في تورونتو.',
        },
        ref: 'counts',
        probeSample: {
          en: 'The reconstructed O4 exhibit gives the three fractions. It is possible to recompute them; the original partner source would independently verify the starting counts.',
          ar: 'يورد المستند التدريبي O4 الكسور الثلاثة ويمكن إعادة حسابها. أما التحقق المستقل من أعداد من بدؤوا فيتطلب سجل الشريك الأصلي.',
        },
        probe: { en: 'Which two counts let someone reproduce the result?', ar: 'ما العددان اللذان يتيحان إعادة حساب النتيجة؟' },
      },
      clarify: {
        pre: { en: 'At orientation, who could confirm the room changes, and what did you do next?', ar: 'من كانت لديه صلاحية تأكيد تغيير القاعات أثناء التهيئة؟ وماذا فعلت بعد ذلك؟' },
        post: { en: 'What did you ask the Amman coordinator, and what came back?', ar: 'ماذا سألت منسق عمّان وما إجابته؟' },
        hint: {
          en: 'Ask one neutral question naming the numerator, denominator and time window. Record who supplied each clarification.',
          ar: 'اطرح سؤالاً محايداً يحدّد البسط والمقام والفترة الزمنية. وسجّل مصدر كل توضيح.',
        },
        preSample: {
          en: 'I checked with the events lead, updated our desk list, and walked the waiting students to the right room. There was still one timetable question. I left it in the shift note.',
          ar: 'تحققت من مسؤول الفعاليات وحدّثت قائمة الاستقبال ورافقت الطلبة إلى القاعة الصحيحة. بقي سؤال عن الجدول وسجّلته في مذكرة المناوبة.',
        },
        postSample: {
          en: 'I asked how many people had started that same cohort. They confirmed 25. That let me keep the numerator at 18 and use the same basis as Toronto.',
          ar: 'سألت كم شخصاً بدأ التدريب في الدفعة نفسها. أكّد المنسق أنهم 25. أبقيت عدد المقابلات عند 18 واستخدمت أساس المقارنة نفسه الذي استُخدم في تورونتو.',
        },
        ref: 'counts',
        probeSample: {
          en: 'I can point to the clarification in my report. I would ask the coordinator to verify it against their register.',
          ar: 'أستطيع الإشارة إلى التوضيح الوارد في تقريري. وللتحقق منه سأطلب من المنسق مطابقته مع سجله.',
        },
        probe: { en: 'How would you phrase the clarification to someone reading it after their shift?', ar: 'كيف تصوغ التوضيح لشخص يطّلع عليه بعد نهاية مناوبته؟' },
      },
      own: {
        pre: { en: 'Which part of the orientation handoff was yours?', ar: 'أي جزء من تسليم المهمة في التهيئة كان من مسؤوليتك؟' },
        post: { en: 'What did you change yourself, and who decided to send the brief?', ar: 'ماذا غيّرت بنفسك؟ ومن قرر إرسال المذكرة؟' },
        hint: {
          en: 'Describe your action in the first person. Then name the job title responsible for approval.',
          ar: 'صف الإجراء الذي اتخذته بصيغة المتكلم، ثم اذكر المسمى الوظيفي لصاحب صلاحية الاعتماد.',
        },
        preSample: {
          en: 'Updating the list and writing the note were mine. The events lead confirmed the changes. I couldn’t move a session myself.',
          ar: 'تحديث القائمة وكتابة المذكرة من مسؤوليتي. أما مسؤول الفعاليات فأكّد التغييرات، ولم يكن باستطاعتي نقل جلسة بنفسي.',
        },
        postSample: {
          en: 'I removed the ranking, corrected the sheet and named the group behind each count. I sent the revised brief to the programme officer. She decided to circulate it.',
          ar: 'أزلت الترتيب وصححت الجدول وحددت المجموعة المرتبطة بكل عدد. أرسلت المذكرة المعدلة إلى مسؤولة البرنامج، وهي من قررت تعميمها.',
        },
        ref: 'handoff',
        probeSample: {
          en: 'The record attributes circulation to the officer. I can take credit for the correction and recommendation; a supervisor could corroborate the handoff.',
          ar: 'ينسب السجل قرار التعميم إلى المسؤول. دوري هو التصحيح والتوصية، ويمكن للمشرف تأكيد تسليم المهمة.',
        },
        probe: { en: 'Which piece could a colleague independently check?', ar: 'أي جزء يمكن أن يتحقق منه زميل بصورة مستقلة؟' },
      },
      limit: {
        pre: { en: 'What couldn’t the fare table tell you about a real student’s choice?', ar: 'ما الذي لم تستطع معرفته من جدول الأجور عن اختيار طالب حقيقي؟' },
        post: { en: 'Did the revised brief lead to more people finding jobs?', ar: 'هل أدّت المذكرة المعدلة إلى حصول المزيد من الناس على وظائف؟' },
        hint: {
          en: 'Separate an observed decision, an agreed next step and a longer-term outcome. For the last one, specify the missing record.',
          ar: 'ميّز بين القرار الملاحظ والخطوة المتفق عليها والنتيجة البعيدة. حدّد السجل الناقص لإثبات النتيجة الأخيرة.',
        },
        preSample: {
          en: 'It priced three schedules. It couldn’t tell me why someone chose a route or whether that schedule matched their family or work commitments.',
          ar: 'احتسب الجدول تكلفة ثلاثة مواعيد تنقل. لم يبيّن سبب اختيار شخص لمسار أو مدى ملاءمته لالتزاماته الأسرية أو المهنية.',
        },
        postSample: {
          en: 'I saw the brief go out and heard both partners agree to include starters and finishers next time. My term ended before the next return. I can’t establish adoption or job outcomes from this.',
          ar: 'شهدت تعميم المذكرة وسمعت الشريكين يتفقان على تسجيل أعداد من بدؤوا ومن أنهوا التدريب في المرة التالية. انتهت فترة تدريبي قبل التقرير التالي، ولذلك لا يمكنني إثبات التطبيق اللاحق أو نتائج التوظيف.',
        },
        ref: 'next',
        probeSample: {
          en: 'A dated return from the next cycle would verify adoption; follow-up employment records would be necessary for a jobs claim.',
          ar: 'يمكن التحقق من تطبيق التغيير عبر تقرير مؤرّخ للدورة التالية. أما ادعاء تحسن التوظيف فيتطلب سجلات متابعة للتوظيف.',
        },
        probe: { en: 'What follow-up record would answer the question?', ar: 'ما سجل المتابعة الذي يساعد على الإجابة؟' },
      },
    },
    ratings: [
      {
        value: 4, ref: 'work:handoff',
        why: { en: 'The brief gives a busy programme officer both counts, explains the correction in plain English, and ends with one decision the partners can act on.', ar: 'تقدم المذكرة العددين وتشرح التصحيح بوضوح وتختم بقرار يمكن للشريكين العمل به.' },
        gap: { en: 'Oral presentation and networking need separate evidence.', ar: 'يتطلب العرض الشفوي وبناء العلاقات أدلة منفصلة.' },
      },
      {
        value: 4, ref: 'post:measure',
        why: { en: 'Omar catches a change in denominator across sources, verifies the replacement count, recalculates both rates and identifies claims the comparison cannot support.', ar: 'لاحظ عمر تغير المقام وتحقق من العدد البديل وأعاد حساب النسب وحدد ما لا يمكن المقارنة أن تثبته.' },
        gap: { en: 'One exercise cannot establish consistency across placements.', ar: 'لا يثبت تمرين واحد ثبات الأداء في مواقف أخرى.' },
      },
      {
        value: 4, ref: 'work:counts',
        why: { en: 'The worked sheet retains the original finishers row and a labelled starter comparison with numerator, denominator, source and period. Only aggregate counts appear in the shared brief.', ar: 'يحتفظ جدول العمل بالسجل الأصلي ومقارنة موثقة لمن بدؤوا مع البسط والمقام والمصدر والفترة. لا تتضمن المذكرة المشتركة سوى أعداد مجمعة.' },
        gap: { en: 'A fresh file or observed task would test independent digital performance.', ar: 'يمكن اختبار الاستقلالية بملف جديد أو مهمة ملاحظة.' },
      },
      {
        value: 3, ref: 'work:resume',
        why: { en: 'Omar contacts the coordinator, uses the reply and contributes a revised brief to a shared meeting. The officer and partners retain their own decisions.', ar: 'تواصل عمر مع المنسق واستخدم الرد وأضاف المذكرة المعدلة إلى اجتماع مشترك. وظلت قرارات المسؤول والشركاء ضمن صلاحياتهم.' },
        gap: { en: 'The record supplies little evidence of sustained consensus-building or facilitation.', ar: 'أدلة بناء التوافق المستمر أو تيسير العمل محدودة.' },
      },
      {
        value: 3, ref: 'post:own',
        why: { en: 'Omar removes the ranking, owns his draft error and explains his reasons to the officer. He respects the officer’s release authority.', ar: 'أزال عمر الترتيب وتحمّل مسؤولية الخطأ وشرح أسبابه للمسؤولة واحترم صلاحيتها في التعميم.' },
        gap: { en: 'A second decision under pressure or a corroborating observer could strengthen this judgement.', ar: 'قد يقوّي التقييم قرار ثانٍ تحت الضغط أو ملاحظة مستقلة.' },
      },
      {
        value: 3, ref: 'work:next',
        why: { en: 'Omar corrects the brief, tells the officer what changed, and limits his impact claim to what he saw by the end of his term.', ar: 'صحّح عمر المذكرة وأبلغ المسؤولة بالتغيير وحصر ادعاء الأثر في ما لاحظه قبل انتهاء تدريبه.' },
        gap: { en: 'The pack covers a single work episode. A supervisor could check the consistency of follow-through.', ar: 'يتناول الملف واقعة واحدة؛ يمكن للمشرف التحقق من استمرارية المتابعة.' },
      },
      {
        value: 3, ref: 'post:limit',
        why: { en: 'Omar names his first error and changes his next briefing practice to check the population before drafting a conclusion.', ar: 'سمّى عمر خطأه الأول وعدّل طريقة إعداد المذكرة اللاحقة ليبدأ بالتحقق من المجموعة قبل استنتاج النتيجة.' },
        gap: { en: 'Independent evidence of repeated use or helping a colleague learn would support a higher band.', ar: 'قد يدعم مستوى أعلى دليل مستقل على تكرار السلوك أو مساعدة زميل على التعلم.' },
      },
    ],
  },
  marian: {
    id: 'marian',
    name: { en: 'Marian Mansour', ar: 'ماريان منصور' },
    role: { en: 'Logistics Operations Co-op · Dubai', ar: 'تدريب تعاوني في عمليات الخدمات اللوجستية · دبي' },
    context: {
      en: 'Marian works a fictional dispatch handover. A shipment is delayed and a customer needs a reliable update.',
      ar: 'تشارك ماريان في تسليم مناوبة افتراضية ضمن قسم الإرسال. تأخرت شحنة ويحتاج العميل إلى تحديث موثوق.',
    },
    evidence: [
      {
        id: 'check',
        title: { en: 'Practice record · handoff checklist', ar: 'سجل تدريبي · قائمة تسليم المناوبة' },
        text: {
          en: 'In the fictional example, 10 of 50 records were incomplete before the checklist and 4 of 50 after it.',
          ar: 'في المثال الافتراضي كان 10 من أصل 50 سجلاً ناقصاً قبل استخدام القائمة ثم 4 من أصل 50 بعدها.',
        },
        limit: {
          en: 'These counts show completeness in two samples. Delivery speed and cause were not measured.',
          ar: 'توضح الأعداد اكتمال السجلات في عينتين. لم تقس سرعة التسليم أو العلاقة السببية.',
        },
      },
      {
        id: 'dispatch',
        title: { en: 'Practice record · dispatch call', ar: 'سجل تدريبي · اتصال بقسم الإرسال' },
        text: {
          en: 'The rehearsal log records a shipment reference check and a request to dispatch for a confirmed timestamp and next update.',
          ar: 'يشير سجل التدريب إلى التحقق من رقم مرجع الشحنة وطلب توقيت مؤكد وتحديث تالٍ من قسم الإرسال.',
        },
        limit: {
          en: 'The record is authored for this scenario and gives no guaranteed delivery time.',
          ar: 'أُعد هذا السجل خصيصاً للسيناريو ولا يتضمن موعد تسليم مضموناً.',
        },
      },
      {
        id: 'shift',
        title: { en: 'Practice record · shift handoff', ar: 'سجل تدريبي · تسليم المناوبة' },
        text: {
          en: 'The outgoing learner documents the escalation, the owner of the next update and an agreed customer contact time.',
          ar: 'توثق المتدربة عند نهاية المناوبة التصعيد والمسؤول عن التحديث التالي ووقت التواصل المتفق عليه مع العميل.',
        },
        limit: {
          en: 'A customer contact time is recorded separately from the delivery time.',
          ar: 'وقت التواصل مع العميل مستقل عن وقت تسليم الشحنة.',
        },
      },
    ],
    tasks: {
      measure: {
        pre: { en: 'How would you check whether handoff records are complete across two shifts?', ar: 'كيف تتحققين من اكتمال سجلات التسليم بين مناوبتين؟' },
        post: { en: 'What changed between the two handoff samples? What did you measure?', ar: 'ماذا تغير بين عينتي تسليم المناوبة؟ وماذا قستِ؟' },
        hint: {
          en: 'Keep the sample size and the definition of an incomplete record beside each percentage.',
          ar: 'سجلي حجم العينة وتعريف السجل الناقص بجانب كل نسبة.',
        },
        preSample: {
          en: 'I would define the required fields and compare equally sized samples.',
          ar: 'سأحدد الحقول المطلوبة وأقارن عينتين متساويتين في الحجم.',
        },
        postSample: {
          en: 'Incomplete records fell from 10/50 to 4/50, or from 20% to 8%. The measure was missing fields in the two samples.',
          ar: 'تراجع عدد السجلات الناقصة من 10 من 50 إلى 4 من 50، أي من 20٪ إلى 8٪. وكان المقياس هو الحقول الناقصة في العينتين.',
        },
        ref: 'check',
        probeSample: {
          en: 'The checklist contains the counts. It does not include elapsed delivery times or a comparison group.',
          ar: 'تضم القائمة الأعداد ولا تتضمن أزمنة تسليم أو مجموعة للمقارنة.',
        },
        probe: { en: 'Which part of this claim can an evaluator check independently?', ar: 'أي جزء من هذا الادعاء يستطيع المقيّم التحقق منه بصورة مستقلة؟' },
      },
      clarify: {
        pre: { en: 'A customer asks when a delayed shipment will arrive. What do you verify before replying?', ar: 'يسأل عميل عن موعد وصول شحنة متأخرة. ما الذي تتحققين منه قبل الرد؟' },
        post: { en: 'Which information did you verify with dispatch, and what could you tell the customer?', ar: 'ما المعلومات التي تحققتِ منها مع قسم الإرسال؟ وماذا استطعتِ إبلاغ العميل؟' },
        hint: {
          en: 'Verify the shipment reference and timestamp. Promise a time for your next update only if you can meet it.',
          ar: 'تحققي من رقم الشحنة والتوقيت. التزمي بموعد تحديث يمكنك الوفاء به.',
        },
        preSample: {
          en: 'I would check the shipment reference and last scan and contact dispatch for the next reliable update.',
          ar: 'سأتحقق من مرجع الشحنة وآخر مسح وأتصل بقسم الإرسال للحصول على التحديث التالي الموثوق.',
        },
        postSample: {
          en: 'I checked the reference and requested the latest timestamp from dispatch. I gave the customer the next contact time and left the delivery estimate open.',
          ar: 'تحققت من المرجع وطلبت أحدث وقت من قسم الإرسال. أعطيت العميل موعد التواصل التالي وتركت وقت التسليم مفتوحاً.',
        },
        ref: 'dispatch',
        probeSample: {
          en: 'The rehearsal log documents the reference check. It cannot verify an arrival time.',
          ar: 'يوثق سجل التدريب التحقق من المرجع. ولا يمكنه تأكيد وقت الوصول.',
        },
        probe: { en: 'Which part of this claim can an evaluator check independently?', ar: 'أي جزء من هذا الادعاء يستطيع المقيّم التحقق منه بصورة مستقلة؟' },
      },
      own: {
        pre: { en: 'A shipment is still unresolved when you finish your shift. Which step is yours and who owns the next action?', ar: 'تنتهي مناوبتك وما زالت شحنة دون حل. ما خطوتك ومن يتولى الإجراء التالي؟' },
        post: { en: 'Name what you recorded yourself and the handoff another person needed to accept.', ar: 'اذكري ما سجّلته بنفسك وما كان على شخص آخر تسلمه.' },
        hint: {
          en: 'Make the escalation owner, next check and customer contact time explicit.',
          ar: 'حددي مسؤول التصعيد وموعد التحقق التالي ووقت التواصل مع العميل.',
        },
        preSample: {
          en: 'I can record the issue and next update, then confirm which dispatcher will own it.',
          ar: 'يمكنني تسجيل المشكلة والتحديث التالي ثم تأكيد المرسل الذي سيتابعها.',
        },
        postSample: {
          en: 'I documented the escalation and who would contact the customer. Dispatch retained authority over the delivery estimate.',
          ar: 'وثقت التصعيد والمسؤول عن التواصل مع العميل. وظلت صلاحية تحديد موعد التسليم لدى قسم الإرسال.',
        },
        ref: 'shift',
        probeSample: {
          en: 'The handoff records the next contact owner. It does not show the shipment arriving.',
          ar: 'يذكر سجل التسليم مسؤول التواصل التالي ولا يثبت وصول الشحنة.',
        },
        probe: { en: 'Which part of this claim can an evaluator check independently?', ar: 'أي جزء من هذا الادعاء يستطيع المقيّم التحقق منه بصورة مستقلة؟' },
      },
      limit: {
        pre: { en: 'A shorter checklist appears to help. What would you need before claiming it makes deliveries faster?', ar: 'يبدو أن قائمة التحقق الأقصر تساعد. ما الذي تحتاجينه قبل القول إنها تسرع التسليم؟' },
        post: { en: 'Did the checklist cause faster deliveries? How would you test that claim?', ar: 'هل تسببت القائمة في تسريع التسليم؟ كيف تختبرين هذا الادعاء؟' },
        hint: {
          en: 'Define the outcome separately from the process measure, then find an appropriate comparison.',
          ar: 'عرّفي النتيجة بصورة منفصلة عن مقياس سير العمل، ثم اختاري مقارنة مناسبة.',
        },
        preSample: {
          en: 'I would need shipment timestamps and comparable groups. Complete notes are useful but do not measure delivery speed.',
          ar: 'أحتاج إلى توقيتات الشحنات ومجموعات قابلة للمقارنة. اكتمال السجلات مهم لكنه لا يقيس سرعة التسليم.',
        },
        postSample: {
          en: 'The two samples support a difference in missing fields. I would need dispatch and arrival times, a suitable comparison and agreement on the test to investigate delivery speed.',
          ar: 'تدعم العينتان وجود فرق في الحقول الناقصة. ولدراسة سرعة التسليم أحتاج إلى توقيتات الإرسال والوصول ومقارنة مناسبة واتفاق على الاختبار.',
        },
        ref: 'check',
        probeSample: {
          en: 'The record has no timing data. A future comparison would still need to account for route and workload.',
          ar: 'لا يتضمن السجل بيانات زمنية. كما يجب أن تراعي المقارنة المقبلة المسار وحجم العمل.',
        },
        probe: { en: 'Which part of this claim can an evaluator check independently?', ar: 'أي جزء من هذا الادعاء يستطيع المقيّم التحقق منه بصورة مستقلة؟' },
      },
    },
    ratings: [
      { value: 3, ref: 'post:clarify', why: { en: 'Marian verifies a reference and communicates the next update.', ar: 'تحققت ماريان من المرجع وحددت التحديث التالي.' } },
      { value: 4, ref: 'post:limit', why: { en: 'She separates record completeness from delivery performance and identifies the missing comparison.', ar: 'ميّزت بين اكتمال السجلات وأداء التسليم وحددت المقارنة الناقصة.' } },
      { value: 3, ref: 'post:measure', why: { en: 'She correctly interprets the two sample proportions.', ar: 'فسّرت نسبتي العينتين بصورة صحيحة.' } },
      { value: 3, ref: 'work:shift', why: { en: 'A named next action makes the shift handoff checkable.', ar: 'يجعل تحديد الإجراء التالي تسليم المناوبة قابلاً للتحقق.' } },
      { value: 2, ref: 'post:own', why: { en: 'She escalates appropriately. Broader leadership is not evidenced in this episode.', ar: 'صعّدت المسألة بصورة ملائمة. ولا يقدّم هذا الموقف دليلاً على قيادة أوسع.' } },
      { value: 3, ref: 'work:dispatch', why: { en: 'She avoids promising an unconfirmed delivery time.', ar: 'تجنبت الوعد بوقت تسليم غير مؤكد.' } },
      { value: 'IE', ref: 'none', why: { en: 'A specific career-development action is missing from this short exchange.', ar: 'لا يتضمن هذا التبادل القصير إجراءً محدداً للتطور المهني.' } },
    ],
  },
};
