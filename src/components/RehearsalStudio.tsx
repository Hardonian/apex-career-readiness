import { useEffect, useRef, useState } from 'react';
import {
  HCT_DOMAINS,
  RUBRIC_ANCHORS,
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
import {
  addObservation,
  availableStudioRefs,
  canAccessStage,
  computeRubricScore,
  createPracticeSession,
  createSeededExampleSession,
  exportRehearsalCsv,
  exportRehearsalJson,
  fileWorkplaceEvidence,
  lockPhase,
  logCoachingPrompt,
  moderateRubricDomain,
  releaseRehearsalReview,
  resolveObservation,
  saveTaskAnswer,
  studioRefLabel,
  validateSessionRecord,
  type RubricValue,
  type StudioRunMode,
  type StudioSession,
} from '../lib/studioEngine';

const STORAGE_PREFIX = 'apex-rehearsal-studio-v1';

function storageKey(persona: StudioPersonaId): string {
  return `${STORAGE_PREFIX}:${persona}:practice`;
}

function loadPracticeSession(persona: StudioPersonaId): StudioSession {
  if (typeof window === 'undefined') return createPracticeSession(persona, 'practice');
  try {
    const raw = window.localStorage.getItem(storageKey(persona));
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (validateSessionRecord(parsed, persona, 'practice')) return parsed;
    }
  } catch {
    // ignore storage errors and fall back to fresh in-memory session
  }
  return createPracticeSession(persona, 'practice');
}

function persistPracticeSession(session: StudioSession): void {
  if (typeof window === 'undefined' || session.run !== 'practice') return;
  try {
    window.localStorage.setItem(storageKey(session.persona), JSON.stringify(session));
  } catch {
    // ignore storage quota failures
  }
}

function triggerDownload(content: string, mime: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function RehearsalStudio() {
  const [personaId, setPersonaId] = useState<StudioPersonaId>('omar');
  const [runMode, setRunMode] = useState<StudioRunMode>('example');
  const [lang, setLang] = useState<StudioLang>('en');
  const [activeStage, setActiveStage] = useState<StudioStage>('review');
  const [activeTask, setActiveTask] = useState<StudioTaskId>('measure');
  const [session, setSession] = useState<StudioSession>(() => createSeededExampleSession('omar', 'en'));
  const [statusMsg, setStatusMsg] = useState('');

  // Form inputs for active task
  const [answerDraft, setAnswerDraft] = useState('');
  const [refDraft, setRefDraft] = useState('');
  const [challengeDraft, setChallengeDraft] = useState('');
  const [selectedWork, setSelectedWork] = useState<string[]>([]);

  // Moderation drafts keyed by domainId
  const [modScore, setModScore] = useState<Record<string, string>>({});
  const [modRef, setModRef] = useState<Record<string, string>>({});
  const [modWhy, setModWhy] = useState<Record<string, string>>({});
  const [releaseReason, setReleaseReason] = useState('');

  // Observation form
  const [obsSource, setObsSource] = useState<'live' | 'replay'>('live');
  const [obsRef, setObsRef] = useState('session');
  const [obsOffset, setObsOffset] = useState('0');
  const [obsNote, setObsNote] = useState('');
  const [obsResolution, setObsResolution] = useState<Record<string, string>>({});

  // Optional local media recorder (device-only)
  const [consent, setConsent] = useState(false);
  const [withCamera, setWithCamera] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordError, setRecordError] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const T = (en: string, ar: string) => (lang === 'ar' ? ar : en);
  const persona = STUDIO_PERSONAS[personaId];

  // Switch session cleanly when persona, runMode, or example language changes
  useEffect(() => {
    if (runMode === 'example') {
      const seeded = createSeededExampleSession(personaId, lang);
      setSession(seeded);
      setActiveStage('review');
      setSelectedWork(seeded.work);
    } else {
      const loaded = loadPracticeSession(personaId);
      setSession(loaded);
      setActiveStage(loaded.stage);
      setSelectedWork(loaded.work);
    }
    setActiveTask('measure');
    setStatusMsg('');
  }, [personaId, runMode, lang]);

  // Sync draft fields when switching task or stage
  useEffect(() => {
    if (activeStage === 'baseline') {
      setAnswerDraft(session.pre[activeTask]?.text ?? '');
    } else if (activeStage === 'debrief') {
      const rec = session.post[activeTask];
      setAnswerDraft(rec?.text ?? '');
      setRefDraft(rec?.ref ?? (session.work[0] ?? 'unverified'));
      setChallengeDraft(rec?.challenge ?? '');
    }
  }, [activeStage, activeTask, session]);

  // Cleanup recorder streams & object URLs on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const applyUpdate = (res: { ok: true; session: StudioSession } | { ok: false; error: string }, successNote?: string) => {
    if (!res.ok) {
      setStatusMsg(res.error);
      return false;
    }
    setSession(res.session);
    persistPracticeSession(res.session);
    if (successNote) setStatusMsg(successNote);
    return true;
  };

  const handleSaveAnswer = (phase: 'pre' | 'post') => {
    const res = saveTaskAnswer(session, phase, activeTask, answerDraft, lang, refDraft, challengeDraft);
    if (res.ok && applyUpdate(res, T('Response saved locally.', 'تم حفظ الإجابة محلياً.'))) {
      const idx = STUDIO_TASKS.findIndex((t) => t.id === activeTask);
      const next = STUDIO_TASKS[idx + 1];
      if (next && !res.session[phase][next.id]) {
        setActiveTask(next.id);
      }
    }
  };

  const handleLockPhase = (phase: 'pre' | 'post') => {
    const res = lockPhase(session, phase);
    if (applyUpdate(res, phase === 'pre' ? T('Baseline locked; placement & coaching unlocked.', 'تم تثبيت التقييم القبلي.') : T('Debrief locked; faculty moderation unlocked.', 'تم تثبيت المراجعة البعدية.'))) {
      setActiveStage(phase === 'pre' ? 'placement' : 'review');
    }
  };

  const handleFileEvidence = () => {
    const res = fileWorkplaceEvidence(session, selectedWork);
    if (applyUpdate(res, T('Workplace evidence filed.', 'تم حفظ ملف أدلة التدريب.'))) {
      setActiveStage('debrief');
      setActiveTask('measure');
    }
  };

  const handleModerate = (domainId: DomainId) => {
    const rawScore = modScore[domainId] ?? String(session.rubric[domainId]?.value ?? '');
    const value: RubricValue = rawScore === 'IE' ? 'IE' : (Number(rawScore) as 0 | 1 | 2 | 3 | 4);
    const ref = modRef[domainId] ?? (value === 'IE' ? 'none' : availableStudioRefs(session)[0] ?? 'none');
    const why = modWhy[domainId] ?? '';
    const res = moderateRubricDomain(session, domainId, value, ref, why, 'faculty', lang);
    if (applyUpdate(res, T('Faculty decision recorded.', 'تم تسجيل قرار المُقيّم.'))) {
      setModWhy((prev) => ({ ...prev, [domainId]: '' }));
    }
  };

  const handleResetPractice = () => {
    const fresh = createPracticeSession(personaId, 'practice');
    setSession(fresh);
    persistPracticeSession(fresh);
    setActiveStage('baseline');
    setActiveTask('measure');
    setSelectedWork([]);
    setStatusMsg(T('Practice session reset.', 'تمت إعادة ضبط جلسة التدريب.'));
  };

  const canCapture =
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const startLocalRecording = async () => {
    setRecordError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withCamera });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        const blob = new Blob(chunks, { type: rec.mimeType || (withCamera ? 'video/webm' : 'audio/webm') });
        setRecordedUrl(URL.createObjectURL(blob));
        setRecording(false);
      };
      rec.start();
      setRecording(true);
      timeoutRef.current = window.setTimeout(() => {
        if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      }, 300_000);
    } catch {
      setRecordError(T('Device permission denied or unavailable. Continue in text mode.', 'تعذر الوصول إلى جهاز التسجيل. تابع بوضع النص.'));
    }
  };

  const stopLocalRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  const score = computeRubricScore(session);
  const refs = availableStudioRefs(session);
  const phase: 'pre' | 'post' | null = activeStage === 'baseline' ? 'pre' : activeStage === 'debrief' ? 'post' : null;
  const phaseLocked = phase ? Boolean(phase === 'pre' ? session.preAt : session.postAt) : false;
  const phaseDoneCount = phase ? Object.keys(session[phase]).length : 0;

  return (
    <section className="studio-shell" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <div className="studio-header">
        <div>
          <span className="eyebrow">
            {runMode === 'example'
              ? T('Worked faculty rehearsal · pre-seeded example', 'مثال عرض محلول · معبأ مسبقاً')
              : T('Interactive learner & assessor practice · saved in browser', 'تدريب تفاعلي للمتعلم والمُقيّم · محفوظ في المتصفح')}
          </span>
          <h3>{persona.name[lang]} — {persona.role[lang]}</h3>
        </div>
        <div className="studio-controls">
          <div className="gate-filters" role="group" aria-label="Persona">
            {(['omar', 'marian'] as StudioPersonaId[]).map((id) => (
              <button key={id} type="button" className={personaId === id ? 'is-active' : ''} onClick={() => setPersonaId(id)}>
                {STUDIO_PERSONAS[id].name[lang]}
              </button>
            ))}
          </div>
          <div className="gate-filters" role="group" aria-label="Session mode">
            <button type="button" className={runMode === 'practice' ? 'is-active' : ''} onClick={() => setRunMode('practice')}>
              {T('My practice', 'تدريبي')}
            </button>
            <button type="button" className={runMode === 'example' ? 'is-active' : ''} onClick={() => setRunMode('example')}>
              {T('Worked example', 'مثال العرض')}
            </button>
          </div>
          <div className="gate-filters" role="group" aria-label="Language">
            <button type="button" className={lang === 'en' ? 'is-active' : ''} onClick={() => setLang('en')}>English</button>
            <button type="button" className={lang === 'ar' ? 'is-active' : ''} onClick={() => setLang('ar')}>العربية</button>
          </div>
        </div>
      </div>

      <nav className="studio-stages" aria-label={T('Rehearsal workflow stages', 'مراحل التدريب')}>
        {STUDIO_STAGES.map((st, idx) => {
          const unlocked = canAccessStage(session, st);
          const isCurrent = activeStage === st;
          return (
            <button
              key={st}
              type="button"
              className={`studio-stage-btn${isCurrent ? ' is-active' : ''}${!unlocked ? ' is-locked' : ''}`}
              onClick={() => setActiveStage(st)}
            >
              <span className="studio-stage-num">{idx + 1}</span>
              <span>{STAGE_LABELS[st][lang]}</span>
              {!unlocked && <small>{T('Locked', 'مقفل')}</small>}
            </button>
          );
        })}
      </nav>

      {statusMsg && <p className="studio-status" role="status" aria-live="polite">{statusMsg}</p>}

      {!canAccessStage(session, activeStage) ? (
        <div className="studio-panel">
          <h4>{T('This stage requires completing an earlier step first', 'تحتاج هذه المحطة إلى إكمال المرحلة السابقة أولاً')}</h4>
          <p className="muted">
            {T(
              'Complete and lock the previous stage in My practice, or switch to Worked example to inspect a full end-to-end learner + faculty moderation record.',
              'أكمل المرحلة السابقة وثبّتها في «تدريبي»، أو انتقل إلى «مثال العرض» لاستعراض جلسة مكتملة.'
            )}
          </p>
          <div className="studio-actions">
            <button type="button" className="mini-control" onClick={() => setActiveStage(!session.preAt ? 'baseline' : !session.placementAt ? 'placement' : 'debrief')}>
              {T('Go to current unlocked stage', 'الانتقال إلى المرحلة المتاحة')}
            </button>
            <button type="button" className="mini-control" onClick={() => setRunMode('example')}>
              {T('Open worked example', 'فتح مثال العرض')}
            </button>
          </div>
        </div>
      ) : activeStage === 'baseline' || activeStage === 'debrief' ? (
        <div className="studio-panel">
          <div className="studio-panel__head">
            <div>
              <h4>{activeStage === 'baseline' ? T('Uncoached baseline (4 prompts)', 'التقييم القبلي دون توجيه (4 أسئلة)') : T('Post-placement debrief with evidence citations', 'المراجعة البعدية مع ربط الأدلة')}</h4>
              <p className="muted">
                {activeStage === 'baseline'
                  ? T('Answer all four questions using pre-placement facts. Coaching unlocks only after the baseline is locked.', 'أجب عن الأسئلة الأربعة من ملف ما قبل التدريب. يفتح التوجيه بعد تثبيت الإجابات.')
                  : T('Reference a filed workplace excerpt (or mark unverified) and name what an evaluator can verify independently.', 'استند إلى مقتطف من مكان العمل وحدد ما يمكن للمُقيّم التحقق منه بصورة مستقلة.')}
              </p>
            </div>
            <span className="count-block">
              <strong>{phaseDoneCount} / 4</strong>
              <span>{phaseLocked ? T('Locked', 'مثبّت') : T('Saved', 'محفوظ')}</span>
            </span>
          </div>

          <div className="studio-taskbar" role="group" aria-label={T('Interview tasks', 'أسئلة المقابلة')}>
            {STUDIO_TASKS.map((t, i) => {
              const answered = Boolean(phase && session[phase][t.id]);
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`mini-control${activeTask === t.id ? ' is-active' : ''}`}
                  onClick={() => setActiveTask(t.id)}
                >
                  {i + 1} · {t.name[lang]} {answered ? '✓' : ''}
                </button>
              );
            })}
          </div>

          <div className="studio-question">
            <p className="studio-prompt">
              {activeStage === 'baseline' ? persona.tasks[activeTask].pre[lang] : persona.tasks[activeTask].post[lang]}
            </p>
            {phaseLocked && phase ? (
              <div className="studio-locked-answer">
                <blockquote dir="auto">{session[phase][activeTask]?.text}</blockquote>
                {phase === 'post' && session.post[activeTask] && (
                  <>
                    <p><strong>{T('Supporting source', 'المصدر المستند إليه')}:</strong> {studioRefLabel(session, session.post[activeTask]!.ref ?? 'unverified', lang)}</p>
                    <p dir="auto"><strong>{T('Verification check', 'سؤال التحقق')}:</strong> {session.post[activeTask]!.challenge}</p>
                  </>
                )}
              </div>
            ) : (
              <form
                className="studio-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveAnswer(phase!);
                }}
              >
                <label>
                  <span>{T('Learner response', 'إجابة المتعلم')}</span>
                  <textarea
                    dir="auto"
                    rows={4}
                    required
                    maxLength={1200}
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder={T('Write your response using concrete facts and explicit evidence limits…', 'اكتب إجابتك استناداً إلى الوقائع وحدود الأدلة…')}
                  />
                </label>

                {activeStage === 'debrief' && (
                  <>
                    <label>
                      <span>{T('Supporting workplace excerpt', 'مقتطف الدليل الداعم')}</span>
                      <select value={refDraft} onChange={(e) => setRefDraft(e.target.value)} required>
                        {session.work.map((wId) => (
                          <option key={wId} value={wId}>
                            {persona.evidence.find((e) => e.id === wId)?.title[lang] ?? wId}
                          </option>
                        ))}
                        <option value="unverified">{T('Evidence missing / outcome unverified', 'الدليل مفقود / النتيجة غير متحققة')}</option>
                      </select>
                    </label>
                    <label>
                      <span>{persona.tasks[activeTask].probe[lang]}</span>
                      <textarea
                        dir="auto"
                        rows={2}
                        required
                        maxLength={1200}
                        value={challengeDraft}
                        onChange={(e) => setChallengeDraft(e.target.value)}
                        placeholder={T('Name what an independent reviewer could verify or what record is still missing…', 'حدّد ما يمكن التحقق منه بصورة مستقلة أو السجل الناقص…')}
                      />
                    </label>
                  </>
                )}

                <div className="studio-actions">
                  <button type="submit" className="mini-control is-active">
                    {T('Save response', 'حفظ الإجابة')}
                  </button>
                  {!phaseLocked && phaseDoneCount === 4 && (
                    <button type="button" className="mini-control" onClick={() => handleLockPhase(phase!)}>
                      {activeStage === 'baseline'
                        ? T('Lock baseline & unlock coaching →', 'تثبيت التقييم القبلي وفتح التوجيه ←')
                        : T('Lock debrief & open faculty review →', 'تثبيت المراجعة البعدية وفتح التقييم ←')}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      ) : activeStage === 'placement' ? (
        <div className="studio-panel">
          <h4>{T('Field evidence & guided coaching prompts', 'أدلة التدريب الميداني والتوجيه')}</h4>
          <p className="muted">{persona.context[lang]}</p>

          <div className="studio-evidence-list">
            {persona.evidence.map((ev) => {
              const checked = selectedWork.includes(ev.id);
              return (
                <label key={ev.id} className={`studio-ev-card${checked ? ' is-selected' : ''}`}>
                  <input
                    type="checkbox"
                    disabled={Boolean(session.placementAt)}
                    checked={checked}
                    onChange={() =>
                      setSelectedWork((prev) =>
                        prev.includes(ev.id) ? prev.filter((x) => x !== ev.id) : [...prev, ev.id]
                      )
                    }
                  />
                  <div>
                    <strong>{ev.title[lang]}</strong>
                    <p>{ev.text[lang]}</p>
                    <small>{T('Evidence limit', 'حدود الدليل')}: {ev.limit[lang]}</small>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="studio-actions">
            {!session.placementAt ? (
              <button type="button" className="mini-control is-active" onClick={handleFileEvidence}>
                {selectedWork.length === 0
                  ? T('File explicit evidence gap & open debrief →', 'تسجيل نقص الأدلة والانتقال للمراجعة ←')
                  : T(`File ${selectedWork.length} excerpt(s) & open debrief →`, `حفظ ${selectedWork.length} مقتطفات والانتقال للمراجعة ←`)}
              </button>
            ) : (
              <button type="button" className="mini-control" onClick={() => setActiveStage('debrief')}>
                {T('Continue to post-placement debrief →', 'المتابعة إلى المراجعة البعدية ←')}
              </button>
            )}
          </div>

          <details className="disclosure" open>
            <summary>{T('Guided coaching hints (unlocked after baseline lock · logged separately)', 'إرشادات التوجيه بعد تثبيت التقييم القبلي')}</summary>
            <div className="studio-coach-grid">
              {STUDIO_TASKS.map((t) => {
                const seen = session.coaching.some((c) => c.id === t.id);
                return (
                  <div className="studio-coach-card" key={t.id}>
                    <strong>{t.name[lang]}</strong>
                    {seen || runMode === 'example' ? (
                      <p>{persona.tasks[t.id].hint[lang]}</p>
                    ) : (
                      <button
                        type="button"
                        className="mini-control"
                        onClick={() => applyUpdate(logCoachingPrompt(session, t.id, lang))}
                      >
                        {T('Reveal coaching prompt', 'عرض إرشاد التوجيه')}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        </div>
      ) : (
        <div className="studio-panel">
          <div className="studio-scorebar">
            <div>
              <span className="eyebrow">{STUDIO_RUBRIC_LABEL}</span>
              <h4>
                {score.possible > 0 ? `${score.points} / ${score.possible}` : '—'} · {score.scored}/{score.domains}{' '}
                {T('domains scored', 'مجالات مُقيّمة')}
                {score.insufficient > 0 ? ` · ${score.insufficient} ${T('insufficient evidence (IE)', 'أدلة غير كافية')}` : ''}
              </h4>
            </div>
            <span className={session.release ? 'nature nature--operational' : 'nature nature--exploratory'}>
              {session.release ? T('Released locally', 'معتمد محلياً') : T('In faculty moderation', 'قيد مراجعة المُقيّم')}
            </span>
          </div>

          <details className="disclosure">
            <summary>{T('Compare matched baseline vs. post-placement answers (4 tasks)', 'مقارنة إجابات التقييم القبلي وما بعد التدريب')}</summary>
            <div className="studio-compare-list">
              {STUDIO_TASKS.map((t) => (
                <article key={t.id} className="studio-compare-item">
                  <h5>{t.name[lang]}</h5>
                  <p><strong>{T('Baseline', 'القبلي')}:</strong> {session.pre[t.id]?.text ?? '—'}</p>
                  <p><strong>{T('Post-placement', 'البعدي')}:</strong> {session.post[t.id]?.text ?? '—'}</p>
                  <p><strong>{T('Challenge', 'التحقق')}:</strong> {session.post[t.id]?.challenge ?? '—'}</p>
                </article>
              ))}
            </div>
          </details>

          <div className="studio-domains">
            {HCT_DOMAINS.map((dom, idx) => {
              const dec = session.rubric[dom.id];
              const exampleRow = persona.ratings[idx];
              const currentScoreVal = modScore[dom.id] ?? (dec ? String(dec.value) : '');
              const currentRefVal = modRef[dom.id] ?? dec?.ref ?? (refs[0] ? `work:${session.work[0]}` : 'none');
              const historyForDom = session.history.filter((h) => h.domainId === dom.id);

              return (
                <article key={dom.id} className="studio-domain">
                  <div className="studio-domain__head">
                    <div>
                      <strong>{dom.name[lang]}</strong>
                      <small>{T('Sampled criterion', 'المعيار المختار')}: {dom.criterion[lang]}</small>
                    </div>
                    <span className="studio-domain__badge">
                      {dec ? (dec.value === 'IE' ? 'IE' : `${dec.value} / 4`) : T('Unreviewed', 'بانتظار التقييم')}
                    </span>
                  </div>

                  {dec && (
                    <div className="studio-domain__current">
                      <p dir="auto">{dec.why}</p>
                      <small>
                        {studioRefLabel(session, dec.ref, lang)} ·{' '}
                        {dec.actor === 'illustrative' ? T('Scripted worked example', 'مثال عرض') : T('Faculty override', 'قرار المُقيّم')}
                      </small>
                    </div>
                  )}

                  {runMode === 'example' && exampleRow?.gap && (
                    <p className="studio-domain__gap">{T('Evidence limit', 'حدود الدليل')}: {exampleRow.gap[lang]}</p>
                  )}

                  {!session.release && (
                    <form
                      className="studio-domain__form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleModerate(dom.id);
                      }}
                    >
                      <select
                        aria-label={`${dom.name[lang]} band`}
                        value={currentScoreVal}
                        onChange={(e) => setModScore((p) => ({ ...p, [dom.id]: e.target.value }))}
                        required
                      >
                        <option value="">{T('Band…', 'المستوى…')}</option>
                        {RUBRIC_ANCHORS.map((a, v) => (
                          <option key={v} value={String(v)}>{v} · {a[lang]}</option>
                        ))}
                        <option value="IE">IE · {T('Insufficient evidence', 'أدلة غير كافية')}</option>
                      </select>

                      <select
                        aria-label={`${dom.name[lang]} excerpt`}
                        value={currentScoreVal === 'IE' ? 'none' : currentRefVal}
                        onChange={(e) => setModRef((p) => ({ ...p, [dom.id]: e.target.value }))}
                      >
                        <option value="none">{T('No supporting excerpt', 'لا يوجد مقتطف')}</option>
                        {refs.map((r) => (
                          <option key={r} value={r}>{studioRefLabel(session, r, lang)}</option>
                        ))}
                      </select>

                      <input
                        type="text"
                        dir="auto"
                        required
                        maxLength={600}
                        value={modWhy[dom.id] ?? ''}
                        onChange={(e) => setModWhy((p) => ({ ...p, [dom.id]: e.target.value }))}
                        placeholder={T('Faculty override rationale…', 'سبب قرار المُقيّم…')}
                      />
                      <button type="submit" className="mini-control">
                        {dec ? T('Record override', 'تسجيل التعديل') : T('Save judgement', 'حفظ التقييم')}
                      </button>
                    </form>
                  )}

                  {historyForDom.length > 0 && (
                    <ol className="studio-history">
                      {historyForDom.map((h, i) => (
                        <li key={`${h.at}-${i}`}>
                          <strong>{h.before ? `${h.before.value} → ` : ''}{h.after.value}</strong> · {h.after.actor} — {h.after.why}
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>

          {!session.release ? (
            <form
              className="studio-release"
              onSubmit={(e) => {
                e.preventDefault();
                if (applyUpdate(releaseRehearsalReview(session, releaseReason), T('Local faculty review released.', 'تم اعتماد المراجعة محلياً.'))) {
                  setReleaseReason('');
                }
              }}
            >
              <h5>{T('Local faculty release (device rehearsal only)', 'اعتماد المراجعة محلياً (للتدريب فقط)')}</h5>
              <p className="muted">
                {T(
                  'Requires all 7 domains reviewed and all observations resolved. Blackboard AGS grade return still requires tested institutional integration (G-03, G-05).',
                  'يتطلب تقييم المجالات السبعة ومعالجة الملاحظات. إرسال الدرجات إلى بلاكبورد يتطلب تكاملاً معتمداً.'
                )}
              </p>
              <div className="studio-actions">
                <input
                  type="text"
                  dir="auto"
                  required
                  maxLength={600}
                  value={releaseReason}
                  onChange={(e) => setReleaseReason(e.target.value)}
                  placeholder={T('Faculty release summary note…', 'ملاحظة اعتماد المُقيّم…')}
                />
                <button type="submit" className="mini-control is-active">
                  {T('Release local review', 'اعتماد المراجعة محلياً')}
                </button>
              </div>
            </form>
          ) : (
            <div className="notice">
              <strong>{T('Released locally by rehearsal faculty', 'تم الاعتماد محلياً')}</strong> — {session.release.reason} ({session.release.at.slice(0, 10)})
            </div>
          )}
        </div>
      )}

      <div className="studio-extras">
        <details className="disclosure">
          <summary>{T(`Facilitator live & replay observations (${session.flags.length})`, `ملاحظات الميسّر المباشرة ومن التسجيل (${session.flags.length})`)}</summary>
          {!session.release && (
            <form
              className="studio-obs-form"
              onSubmit={(e) => {
                e.preventDefault();
                const offsetNum = obsSource === 'replay' ? Number(obsOffset) : null;
                if (applyUpdate(addObservation(session, activeStage, obsSource, obsRef, obsNote, offsetNum), T('Observation logged.', 'تم تسجيل الملاحظة.'))) {
                  setObsNote('');
                }
              }}
            >
              <select value={obsSource} onChange={(e) => setObsSource(e.target.value as 'live' | 'replay')}>
                <option value="live">{T('Live / now', 'مباشر / الآن')}</option>
                <option value="replay">{T('Replay timestamp', 'إعادة تشغيل')}</option>
              </select>
              <select value={obsRef} onChange={(e) => setObsRef(e.target.value)}>
                <option value="session">{T('Session as a whole', 'الجلسة ككل')}</option>
                {refs.map((r) => <option key={r} value={r}>{studioRefLabel(session, r, lang)}</option>)}
              </select>
              {obsSource === 'replay' && (
                <input
                  type="number"
                  min={0}
                  max={359999}
                  value={obsOffset}
                  onChange={(e) => setObsOffset(e.target.value)}
                  placeholder="sec"
                  aria-label="Replay offset seconds"
                />
              )}
              <input
                type="text"
                dir="auto"
                required
                maxLength={600}
                value={obsNote}
                onChange={(e) => setObsNote(e.target.value)}
                placeholder={T('Neutral observation (fictional details only)…', 'ملاحظة موضوعية…')}
              />
              <button type="submit" className="mini-control">{T('Log', 'تسجيل')}</button>
            </form>
          )}
          {session.flags.length > 0 && (
            <ol className="studio-history">
              {session.flags.map((f) => (
                <li key={f.id}>
                  <strong>{f.source}{f.offset != null ? ` @ ${f.offset}s` : ''}</strong> ({f.stage}) — {f.note}
                  {f.resolution ? (
                    <span className="muted"> · {T('Resolved', 'تمت المعالجة')}: {f.resolution.why}</span>
                  ) : (
                    !session.release && (
                      <div className="studio-actions">
                        <input
                          type="text"
                          value={obsResolution[f.id] ?? ''}
                          onChange={(e) => setObsResolution((p) => ({ ...p, [f.id]: e.target.value }))}
                          placeholder={T('Faculty disposition…', 'قرار المعالجة…')}
                        />
                        <button
                          type="button"
                          className="mini-control"
                          onClick={() => applyUpdate(resolveObservation(session, f.id, obsResolution[f.id] ?? ''), T('Observation resolved.', 'تمت معالجة الملاحظة.'))}
                        >
                          {T('Resolve', 'معالجة')}
                        </button>
                      </div>
                    )
                  )}
                </li>
              ))}
            </ol>
          )}
        </details>

        <details className="disclosure">
          <summary>{T('Optional local self-practice recorder (stays on your device)', 'مسجّل التدريب المحلي الاختياري (يبقى على جهازك)')}</summary>
          {!canCapture ? (
            <p className="muted">{T('Browser media capture requires a secure context and MediaRecorder support. Continue in text mode.', 'يتطلب التسجيل متصفحاً داعماً في سياق آمن. تابع بوضع النص.')}</p>
          ) : (
            <div className="studio-recorder">
              <label className="studio-check">
                <input type="checkbox" checked={withCamera} onChange={(e) => setWithCamera(e.target.checked)} disabled={recording} />
                <span>{T('Include camera video (audio-only by default)', 'تضمين فيديو الكاميرا')}</span>
              </label>
              <label className="studio-check">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={recording} />
                <span>{T('Everyone in this rehearsal consents to local browser-only recording (max 5 min, zero upload).', 'يوافق المشاركون على التسجيل المحلي داخل المتصفح فقط.')}</span>
              </label>
              <div className="studio-actions">
                {!recording ? (
                  <button type="button" className="mini-control is-active" disabled={!consent} onClick={startLocalRecording}>
                    {T('Start local recording', 'بدء التسجيل المحلي')}
                  </button>
                ) : (
                  <button type="button" className="mini-control" onClick={stopLocalRecording}>
                    {T('Stop recording', 'إيقاف التسجيل')}
                  </button>
                )}
              </div>
              {recordError && <p className="muted">{recordError}</p>}
              {recordedUrl && (
                <div className="studio-playback">
                  {withCamera ? <video controls src={recordedUrl} /> : <audio controls src={recordedUrl} />}
                  <div className="studio-actions">
                    <a className="outline-link" href={recordedUrl} download={`apex-rehearsal-${personaId}.webm`}>
                      {T('Download recording', 'تنزيل التسجيل')}
                    </a>
                    <button
                      type="button"
                      className="mini-control"
                      onClick={() => {
                        URL.revokeObjectURL(recordedUrl);
                        setRecordedUrl(null);
                      }}
                    >
                      {T('Delete recording', 'حذف التسجيل')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </details>
      </div>

      <div className="studio-footer">
        <div className="studio-actions">
          <button type="button" className="mini-control" onClick={() => triggerDownload(exportRehearsalJson(session), 'application/json;charset=utf-8', `apex-rehearsal-${personaId}-${runMode}.json`)}>
            {T('Export JSON', 'تصدير JSON')}
          </button>
          <button type="button" className="mini-control" onClick={() => triggerDownload(exportRehearsalCsv(session), 'text/csv;charset=utf-8', `apex-rehearsal-${personaId}-${runMode}.csv`)}>
            {T('Export CSV', 'تصدير CSV')}
          </button>
          {runMode === 'practice' && (
            <button type="button" className="mini-control" onClick={handleResetPractice}>
              {T('Reset my practice', 'إعادة ضبط تدريبي')}
            </button>
          )}
        </div>
        <small className="muted">
          {T('All persona records are fictional rehearsals; no Yuta API call or Gate G-05 closure occurs here.', 'جميع السجلات تدريبية افتراضية ولا تمثل تقييماً مؤسسياً.')}
        </small>
      </div>
    </section>
  );
}
