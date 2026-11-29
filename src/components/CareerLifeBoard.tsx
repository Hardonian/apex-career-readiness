import { useEffect, useState } from 'react';
import {
  ALL_BOARD_NODES,
  BOARD_LEVELS,
  CAREER_TRACKS,
  COAT_SWATCHES,
  LIFE_BOARD_PERSONAS,
  READINESS_DIMENSIONS,
  SCHEDULE_RHYTHMS,
  SIMS_MICRO_ACTIONS,
  SOCIO_NEEDS_META,
  type BoardLang,
  type BoardPersonaId,
  type CareerTrackId,
  type CoatSwatch,
  type ReadinessDimensionId,
  type ScheduleRhythmId,
} from '../content/lifeBoard';
import { evidenceById } from '../content/evidence';
import type { Reality, ZoneId } from '../content/types';
import type { BoardHudSummary } from '../lib/kpis';
import {
  activeZoneForBoardState,
  applyPrePersonalization,
  computePersonalizationReport,
  createLifeBoardSession,
  createSeededCompletedBoard,
  drawLifeSpin,
  evaluateMoodState,
  exportLifeBoardCsv,
  exportLifeBoardJson,
  getCurrencyCost,
  nextActiveBoardNode,
  performSimsAction,
  resolveBoardChoice,
  submitPostReflection,
  summarizeBoardForHud,
  validateLifeBoardState,
  type LifeBoardState,
} from '../lib/lifeBoardEngine';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

const STORAGE_PREFIX = 'apex-career-life-board-v1';

function storageKey(persona: BoardPersonaId): string {
  return `${STORAGE_PREFIX}:${persona}`;
}

function loadBoardState(persona: BoardPersonaId): LifeBoardState {
  if (typeof window === 'undefined') return createLifeBoardSession(persona, 'en');
  try {
    const raw = window.localStorage.getItem(storageKey(persona));
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (validateLifeBoardState(parsed)) return parsed;
    }
  } catch {
    // ignore storage failures and start a clean interactive run
  }
  return createLifeBoardSession(persona, 'en');
}

function saveBoardState(state: LifeBoardState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(state.persona), JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function downloadBlob(content: string, mime: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

interface Props {
  persona?: BoardPersonaId;
  reality?: Reality;
  onPersonaChange?: (p: BoardPersonaId) => void;
  onSyncHud?: (summary: BoardHudSummary) => void;
  onWalkZone?: (z: ZoneId) => void;
  onInspectEvidence?: (id: string) => void;
  onChoiceSound?: () => void;
  onLevelUpSound?: () => void;
}

export function CareerLifeBoard({
  persona: controlledPersona,
  reality = 'current',
  onPersonaChange,
  onSyncHud,
  onWalkZone,
  onInspectEvidence,
  onChoiceSound,
  onLevelUpSound,
}: Props) {
  const [personaId, setPersonaId] = useState<BoardPersonaId>(controlledPersona ?? 'omar');
  const [runMode, setRunMode] = useState<'interactive' | 'demo'>('interactive');
  const [state, setState] = useState<LifeBoardState>(() => loadBoardState(controlledPersona ?? 'omar'));
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState('');

  // Editable Pre-Placement draft before locking
  const [handleDraft, setHandleDraft] = useState(state.handle);
  const [coatDraft, setCoatDraft] = useState<CoatSwatch>(state.coatHex);
  const [trackDraft, setTrackDraft] = useState<CareerTrackId>(state.track);
  const [rhythmDraft, setRhythmDraft] = useState<ScheduleRhythmId>(state.rhythm);
  const [preDraft, setPreDraft] = useState<Record<ReadinessDimensionId, number>>(state.preRatings);
  const [goalDraft, setGoalDraft] = useState(state.goalNote);

  // Editable Post-Placement draft after completing all 15 tiles
  const [postDraft, setPostDraft] = useState<Record<ReadinessDimensionId, number>>(state.postRatings);
  const [reflectionDraft, setReflectionDraft] = useState(state.reflectionNote);

  // Sync if HUD avatar persona selector changes
  useEffect(() => {
    if (controlledPersona && controlledPersona !== personaId) {
      handleSwitchPersona(controlledPersona);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledPersona]);

  const syncDraftsFromState = (s: LifeBoardState) => {
    setHandleDraft(s.handle);
    setCoatDraft(s.coatHex);
    setTrackDraft(s.track);
    setRhythmDraft(s.rhythm);
    setPreDraft({ ...s.preRatings });
    setGoalDraft(s.goalNote);
    setPostDraft({ ...s.postRatings });
    setReflectionDraft(s.reflectionNote);
  };

  useEffect(() => {
    onSyncHud?.(summarizeBoardForHud(state, reality));
    if (runMode === 'interactive') {
      saveBoardState(state);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reality, runMode]);

  const lang: BoardLang = state.lang;
  const T = (en: string, ar: string) => (lang === 'ar' ? ar : en);
  const cfg = LIFE_BOARD_PERSONAS[state.persona];
  const moodEval = evaluateMoodState(state.needs);
  const report = computePersonalizationReport(state);
  const activeNode = nextActiveBoardNode(state);
  const inspectedNode = inspectedNodeId
    ? ALL_BOARD_NODES.find((n) => n.id === inspectedNodeId) ?? null
    : null;
  const displayNode = inspectedNode ?? activeNode;

  const handleSwitchPersona = (next: BoardPersonaId) => {
    setPersonaId(next);
    onPersonaChange?.(next);
    const loaded = runMode === 'demo' ? createSeededCompletedBoard(next, lang) : loadBoardState(next);
    setState({ ...loaded, lang });
    syncDraftsFromState(loaded);
    setInspectedNodeId(null);
    setStatusNote('');
  };

  const handleToggleDemo = (mode: 'interactive' | 'demo') => {
    setRunMode(mode);
    const loaded =
      mode === 'demo'
        ? createSeededCompletedBoard(personaId, lang)
        : loadBoardState(personaId);
    setState({ ...loaded, lang });
    syncDraftsFromState(loaded);
    setInspectedNodeId(null);
    setStatusNote(
      mode === 'demo'
        ? T('Loaded completed 5-level worked playthrough (illustrative).', 'تم تحميل مثال مكتمل لخمس مراحل للتجربة.')
        : T('Returned to your interactive local run.', 'تمت العودة إلى جلستك التفاعلية.'),
    );
  };

  const handleResetRun = () => {
    setRunMode('interactive');
    const fresh = createLifeBoardSession(personaId, lang);
    setState(fresh);
    syncDraftsFromState(fresh);
    setInspectedNodeId(null);
    saveBoardState(fresh);
    setStatusNote(T('Started a clean Level 1 co-op run.', 'بدأت دورة جديدة من المرحلة الأولى.'));
  };

  const handleLanguage = (nextLang: BoardLang) => {
    setState((prev) => ({
      ...prev,
      lang: nextLang,
      handle:
        prev.handle === LIFE_BOARD_PERSONAS[prev.persona].name.en ||
        prev.handle === LIFE_BOARD_PERSONAS[prev.persona].name.ar
          ? LIFE_BOARD_PERSONAS[prev.persona].name[nextLang]
          : prev.handle,
    }));
  };

  const handleLockPre = () => {
    const next = applyPrePersonalization(state, {
      handle: handleDraft,
      coatHex: coatDraft,
      track: trackDraft,
      rhythm: rhythmDraft,
      preRatings: preDraft,
      goalNote: goalDraft,
    });
    setState(next);
    setPostDraft({ ...next.preRatings });
    onChoiceSound?.();
    onWalkZone?.(activeZoneForBoardState(next, reality));
    setStatusNote(T('Pre-Placement profile locked! Level 1 begins on the campus arrival tile.', 'تم اعتماد الملف القبلي وبدء المرحلة الأولى.'));
  };

  const handleSimsAction = (actionId: (typeof SIMS_MICRO_ACTIONS)[number]['id']) => {
    const res = performSimsAction(state, actionId);
    if (!res.ok) {
      setStatusNote(res.error);
      return;
    }
    setState(res.state);
    onChoiceSound?.();
    setStatusNote('');
  };

  const handleDrawSpin = () => {
    const res = drawLifeSpin(state);
    if (!res.ok) {
      setStatusNote(res.error);
      return;
    }
    setState(res.state);
    onChoiceSound?.();
    setStatusNote('');
  };

  const handleChooseTileOption = (nodeId: string, choiceId: string) => {
    const res = resolveBoardChoice(state, nodeId, choiceId);
    if (!res.ok) {
      setStatusNote(res.error);
      return;
    }
    setState(res.state);
    setInspectedNodeId(null);
    setStatusNote('');
    if (res.leveledUp) {
      onLevelUpSound?.();
      onWalkZone?.(activeZoneForBoardState(res.state, reality));
    } else {
      onChoiceSound?.();
    }
    if (res.state.boardCompleted) {
      onLevelUpSound?.();
      setPostDraft({ ...res.state.postRatings });
    }
  };

  const handleLockPost = () => {
    const res = submitPostReflection(state, postDraft, reflectionDraft);
    if (!res.ok) {
      setStatusNote(res.error);
      return;
    }
    setState(res.state);
    onLevelUpSound?.();
    setStatusNote(T('Post-Placement personalization report saved locally.', 'تم حفظ تقرير التخصيص البعدي محليًا.'));
  };

  const completedMap = new Map(state.completedNodes.map((c) => [c.nodeId, c]));

  return (
    <div className="life-board" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="notice notice--warn life-board__notice">
        <div>
          <strong>{T('Practice Simulation · Illustrative Learner Rehearsal', 'محاكاة تدريبية · تجربة تعلّم استرشادية')}</strong>{' '}
          {T(
            'Combines a 5-level co-op board sequence with weekly Focus Hours, living stipend management, Sims socio-emotional equilibrium, and Pre→Post personalization. Not an HCT grade, psychometric assessment, or validated pilot gate.',
            'تجمع بين مسار تتابعي من ٥ مراحل وإدارة ساعات التركيز والمخصص المالي ومؤشرات التوازن الانفعالي (Sims) وخطة التخصيص القبلية والبعدية. ليست درجة رسمية أو تقييمًا سريريًا.',
          )}
        </div>
        <div className="life-board__badges">
          <EvidenceBadge state="illustrative" compact />
          {cfg.evidenceIds.map((evId) => {
            const exists = evidenceById(evId);
            return exists && onInspectEvidence ? (
              <EvidenceChip key={evId} id={evId} onInspect={onInspectEvidence} compact />
            ) : null;
          })}
        </div>
      </div>

      {/* Controls Strip */}
      <div className="life-board__controls" role="toolbar" aria-label="Career Life Board controls">
        <div className="hud-group" role="group" aria-label="Learner co-op case">
          {(['omar', 'marian'] as BoardPersonaId[]).map((pid) => {
            const p = LIFE_BOARD_PERSONAS[pid];
            return (
              <button
                key={pid}
                type="button"
                className={personaId === pid ? 'is-active' : ''}
                onClick={() => handleSwitchPersona(pid)}
                aria-pressed={personaId === pid}
              >
                {p.name[lang]} · {p.currency}
              </button>
            );
          })}
        </div>

        <div className="hud-group" role="group" aria-label="Board language">
          <button type="button" className={lang === 'en' ? 'is-active' : ''} onClick={() => handleLanguage('en')}>
            English
          </button>
          <button type="button" className={lang === 'ar' ? 'is-active' : ''} onClick={() => handleLanguage('ar')}>
            العربية
          </button>
        </div>

        <div className="hud-group" role="group" aria-label="Playthrough mode">
          <button type="button" className={runMode === 'interactive' ? 'is-active' : ''} onClick={() => handleToggleDemo('interactive')}>
            {T('Interactive Run', 'تجربة تفاعلية')}
          </button>
          <button type="button" className={runMode === 'demo' ? 'is-active' : ''} onClick={() => handleToggleDemo('demo')}>
            {T('5-Level Worked Demo', 'مثال ٥ مراحل مكتمل')}
          </button>
          <button type="button" onClick={handleResetRun}>
            {T('Reset Level 1', 'إعادة الضبط')}
          </button>
        </div>

        <div className="hud-group">
          <button
            type="button"
            onClick={() => onWalkZone?.(activeZoneForBoardState(state, reality))}
            title="Move the 3D campus avatar to the station for your current board level"
          >
            {T('Walk 3D Avatar → Station', 'توجيه المجسّم للمحطة')}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                exportLifeBoardJson(state),
                'application/json',
                `apex-life-board-${state.persona}.json`,
              )
            }
          >
            JSON
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                exportLifeBoardCsv(state),
                'text/csv;charset=utf-8',
                `apex-life-board-${state.persona}.csv`,
              )
            }
          >
            CSV
          </button>
        </div>
      </div>

      {statusNote && (
        <div className="notice" role="status">
          {statusNote}
        </div>
      )}

      {/* Stage 1: Pre-Placement Personalization Intake */}
      <section className="life-board__panel">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">
              {T('Step A · Pre-Placement Avatar & Life Rhythm Personalization', 'الخطوة أ · تخصيص الهوية وإيقاع الحياة قبل التدريب')}
            </span>
            <h3>
              {cfg.name[lang]} — {cfg.org[lang]}
            </h3>
          </div>
          {state.preLocked ? (
            <button type="button" className="mini-control" onClick={handleResetRun}>
              {T('Unlock / Reconfigure', 'إعادة التخصيص')}
            </button>
          ) : (
            <span className="pill">{T('Editable before Level 1 lock', 'قابل للتعديل قبل القفل')}</span>
          )}
        </div>

        {!state.preLocked ? (
          <div className="life-board__intake">
            <div className="intake-row">
              <label className="field-block">
                <span>{T('Avatar display handle', 'اسم المتدرب الظاهر')}</span>
                <input
                  type="text"
                  value={handleDraft}
                  maxLength={40}
                  onChange={(e) => setHandleDraft(e.target.value)}
                />
              </label>

              <div className="field-block">
                <span>{T('3D Avatar Coat Color', 'لون سترة المجسّم ثلاثي الأبعاد')}</span>
                <div className="swatch-row">
                  {COAT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`swatch-btn${coatDraft === hex ? ' is-selected' : ''}`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select coat color ${hex}`}
                      aria-pressed={coatDraft === hex}
                      onClick={() => setCoatDraft(hex)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="field-block">
              <span>{T('1 · Choose Career Track Emphasis', '١ · اختر مسار التركيز المهني')}</span>
              <div className="intake-cards">
                {CAREER_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    className={`choice-card${trackDraft === track.id ? ' is-active' : ''}`}
                    onClick={() => setTrackDraft(track.id)}
                  >
                    <strong>{track.title[lang]}</strong>
                    <span>{track.summary[lang]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-block">
              <span>{T('2 · Select Authentic Co-op Schedule & Financial Rhythm', '٢ · اختر إيقاع الوقت والمصاريف الواقعي')}</span>
              <div className="intake-cards">
                {SCHEDULE_RHYTHMS.map((rhy) => (
                  <button
                    key={rhy.id}
                    type="button"
                    className={`choice-card${rhythmDraft === rhy.id ? ' is-active' : ''}`}
                    onClick={() => setRhythmDraft(rhy.id)}
                  >
                    <strong>{rhy.title[lang]}</strong>
                    <span>{rhy.detail[lang]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-block">
              <span>{T('3 · Pre-Placement Baseline Self-Rating (t0 · 1 to 5)', '٣ · التقييم الذاتي القبلي قبل البدء (١ إلى ٥)')}</span>
              <div className="rating-grid">
                {READINESS_DIMENSIONS.map((dim) => (
                  <label className="rating-row" key={dim.id}>
                    <div>
                      <strong>{dim.title[lang]}</strong>
                      <small>{dim.question[lang]}</small>
                    </div>
                    <select
                      value={preDraft[dim.id]}
                      onChange={(e) =>
                        setPreDraft((prev) => ({ ...prev, [dim.id]: Number(e.target.value) }))
                      }
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n} / 5</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            <label className="field-block">
              <span>{T('4 · Personal Co-op Readiness Intention (optional)', '٤ · هدفك الشخصي من هذا الفصل التعاوني (اختياري)')}</span>
              <input
                type="text"
                value={goalDraft}
                maxLength={140}
                placeholder={T('e.g., Verify every count denominator and protect rest before calls', 'مثال: التحقق من كل مقام إحصائي وتنظيم فترات الراحة')}
                onChange={(e) => setGoalDraft(e.target.value)}
              />
            </label>

            <div className="intake-actions">
              <button type="button" className="mini-control is-active" onClick={handleLockPre}>
                {T('Lock Pre-Profile & Enter Level 1 →', 'اعتماد الملف القبلي وبدء المرحلة ١ ←')}
              </button>
            </div>
          </div>
        ) : (
          <div className="locked-profile-strip">
            <span className="swatch-dot" style={{ backgroundColor: state.coatHex }} />
            <strong>{state.handle}</strong>
            <span>{CAREER_TRACKS.find((t) => t.id === state.track)?.title[lang]}</span>
            <span>{SCHEDULE_RHYTHMS.find((r) => r.id === state.rhythm)?.title[lang]}</span>
            {state.goalNote && <em>“{state.goalNote}”</em>}
          </div>
        )}
      </section>

      {/* Stage 2: Sims Socio-Emotional & Economy Strip */}
      <section
        className="life-board__panel sims-panel"
        style={{ '--mood-glow': moodEval.colorHex } as React.CSSProperties}
      >
        <div className="sims-economy-head">
          <div className="resource-pills">
            <span className="res-pill res-pill--level">
              {T(`Level ${state.currentLevel} / 5`, `المرحلة ${state.currentLevel} / ٥`)}
            </span>
            <span className={`res-pill${state.focusHours <= 2 ? ' is-low' : ''}`}>
              {T('Focus Hours:', 'ساعات التركيز:')} <strong>{state.focusHours}h</strong>
            </span>
            <span className="res-pill">
              {T('Living Stipend:', 'المخصص المتاح:')} <strong>{state.stipend} {cfg.currency}</strong>
            </span>
            <span className="res-pill">
              {T('Readiness Credits:', 'رصيد الجاهزية:')} <strong>{state.readinessCredits}</strong>
            </span>
          </div>

          <div className="plumbob-pill" style={{ borderColor: moodEval.colorHex }}>
            <span className="plumbob-diamond" style={{ backgroundColor: moodEval.colorHex }} />
            <span>
              {T('Sims Equilibrium:', 'حالة التوازن:')} <strong>{moodEval.label[lang]}</strong>
            </span>
          </div>
        </div>

        {moodEval.recoveryHint && (
          <div className="notice notice--warn">{moodEval.recoveryHint[lang]}</div>
        )}

        <div className="sims-bars">
          {SOCIO_NEEDS_META.map((meta) => {
            const val = state.needs[meta.id];
            const barClass =
              val >= 65 ? 'is-good' : val >= 40 ? 'is-mid' : 'is-warn';
            return (
              <div className="sims-need" key={meta.id}>
                <div className="sims-need__top">
                  <span>{meta.label[lang]}</span>
                  <strong>{val} / 100</strong>
                </div>
                <div className="sims-need__track">
                  <div className={`sims-need__fill ${barClass}`} style={{ width: `${val}%` }} />
                </div>
                <small>{meta.cue[lang]}</small>
              </div>
            );
          })}
        </div>

        <div className="sims-actions-row">
          {SIMS_MICRO_ACTIONS.map((act) => {
            const disabled =
              !state.preLocked ||
              state.boardCompleted ||
              (act.oncePerLevel && state.bufferUsedInLevel) ||
              state.stipend < getCurrencyCost(act.costCad, act.costAed, cfg.currency) ||
              state.focusHours + act.hoursDelta < 0;
            return (
              <button
                key={act.id}
                type="button"
                className="sims-action-btn"
                disabled={disabled}
                onClick={() => handleSimsAction(act.id)}
              >
                <strong>{act.title[lang]}</strong>
                <small>{act.effectHint[lang]}</small>
              </button>
            );
          })}
          <button
            type="button"
            className="sims-action-btn sims-action-btn--spin"
            disabled={!state.preLocked || state.boardCompleted || state.spinUsedInLevel}
            onClick={handleDrawSpin}
          >
            <strong>{T('Draw Weekly Life Spin', 'سحب بطاقة أسبوعية')}</strong>
            <small>
              {state.spinUsedInLevel
                ? T('Drawn this level · resets next level', 'تم السحب في هذه المرحلة')
                : T('1x per level · realistic scheduling surprise', 'مرة كل مرحلة · متغير ميداني واقعي')}
            </small>
          </button>
        </div>

        {(state.lastSpin || state.lastFeedback) && (
          <div className={`board-feedback${state.lastFeedbackOvertime ? ' is-overtime' : ''}`}>
            {state.lastSpin && (
              <div className="board-feedback__spin">
                <strong>{T('Life Spin:', 'متغير الأسبوع:')} {state.lastSpin.title[lang]}</strong> — {state.lastSpin.detail[lang]}
              </div>
            )}
            {state.lastFeedback && (
              <div>
                <strong>{T('Latest feedback:', 'النتيجة الأخيرة:')}</strong> {state.lastFeedback[lang]}
                {state.lastFeedbackOvertime && (
                  <span className="overtime-tag">
                    {' '}({T('Overtime strain applied: -10 Energy, -8 Composure', 'إجهاد عمل إضافي: -١٠ طاقة، -٨ اتزان')})
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Stage 3: 5-Level Sequential Life Map & Active Dilemma Card */}
      <section className="life-board__panel">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">{T('Step B · 5-Level Serpentine Career Life Map (15 Tiles)', 'الخطوة ب · خريطة المسار المهني المتدرجة من ٥ مراحل (١٥ محطة)')}</span>
            <h3>{T(`${state.completedNodes.length} of ${ALL_BOARD_NODES.length} tiles resolved`, `تم إنجاز ${state.completedNodes.length} من ${ALL_BOARD_NODES.length} محطة`)}</h3>
          </div>
          <div className="life-map__progress" aria-label="Board progress">
            <div
              className="life-map__progress-fill"
              style={{ width: `${Math.round((state.completedNodes.length / ALL_BOARD_NODES.length) * 100)}%` }}
            />
          </div>
        </div>

        <div className="life-map">
          {BOARD_LEVELS.map((lvl, lvlIdx) => {
            const isCurrentLevel = !state.boardCompleted && state.currentLevel === lvl.level;
            const isLevelDone = state.currentLevel > lvl.level || state.boardCompleted;
            const levelDoneCount = lvl.nodes.filter((n) => completedMap.has(n.id)).length;
            const isReversed = lvlIdx % 2 === 1;
            const showTurnConnector = lvlIdx < BOARD_LEVELS.length - 1;
            const turnSide = isReversed ? 'left' : 'right';

            return (
              <div key={lvl.level} className="life-map__band">
                <div
                  className={`board-level${isCurrentLevel ? ' is-current' : ''}${isLevelDone ? ' is-done' : ''}${isReversed ? ' board-level--reverse' : ''}`}
                >
                  <div className="board-level__head">
                    <span className="board-level__emblem">L{lvl.level}</span>
                    <div className="board-level__meta">
                      <strong>{lvl.title[lang]}</strong>
                      <small>{lvl.weeks[lang]} · {levelDoneCount}/{lvl.nodes.length}</small>
                    </div>
                    <button
                      type="button"
                      className="board-level__zone"
                      onClick={() => onWalkZone?.(reality === 'horizon' && lvl.horizonZoneId ? lvl.horizonZoneId : lvl.zoneId)}
                    >
                      {T('Walk 3D Station', 'توجيه للمحطة')} →
                    </button>
                  </div>
                  <div className="board-level__tiles">
                    {lvl.nodes.map((node, tileIdx) => {
                      const done = completedMap.get(node.id);
                      const isNext = state.preLocked && !state.boardCompleted && activeNode?.id === node.id;
                      const isInspected = displayNode?.id === node.id;
                      const globalStep = lvlIdx * 3 + tileIdx + 1;
                      const statusIcon = done
                        ? done.quality === 'grounded'
                          ? '✓'
                          : done.quality === 'stretched'
                            ? '⚡'
                            : '⚠'
                        : String(globalStep);

                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`board-tile${done ? ` is-${done.quality}` : ''}${isNext ? ' is-next' : ''}${isInspected ? ' is-inspected' : ''}`}
                          onClick={() => setInspectedNodeId(node.id)}
                        >
                          <div className="board-tile__top">
                            <span className={`tile-step-badge${done ? ` is-${done.quality}` : isNext ? ' is-next' : ''}`}>
                              {statusIcon}
                            </span>
                            <span className="tile-id-label">{node.id}</span>
                            {isNext && (
                              <span className="avatar-pawn" title={state.handle}>
                                <span className="plumbob-diamond" style={{ color: moodEval.colorHex, backgroundColor: moodEval.colorHex }} />
                                <span className="avatar-token" style={{ backgroundColor: state.coatHex }} />
                              </span>
                            )}
                            {done && <span className="tile-badge">{done.quality}</span>}
                          </div>
                          <strong>{node.title[lang]}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {showTurnConnector && (
                  <div className={`board-turn-connector is-${turnSide}${isLevelDone ? ' is-lit' : ''}`} aria-hidden="true">
                    <svg viewBox="0 0 120 26" preserveAspectRatio="none">
                      <path
                        d={turnSide === 'right' ? 'M 96 0 C 96 14, 96 12, 96 26' : 'M 24 0 C 24 14, 24 12, 24 26'}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeDasharray={isLevelDone ? undefined : '5 5'}
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {displayNode && (
          <div className="active-tile-card">
            <div className="active-tile-card__head">
              <div>
                <span className="eyebrow">
                  {displayNode.id} · {T(`Level ${displayNode.level}`, `المرحلة ${displayNode.level}`)}
                </span>
                <h4>{displayNode.title[lang]}</h4>
              </div>
              {inspectedNodeId && activeNode && inspectedNodeId !== activeNode.id && (
                <button type="button" className="mini-control" onClick={() => setInspectedNodeId(null)}>
                  {T('Jump back to active tile', 'العودة للمحطة الحالية')}
                </button>
              )}
            </div>
            <p>{displayNode.prompt[lang]}</p>
            <p className="persona-cue">
              <strong>{cfg.name[lang]}:</strong> {displayNode.personaContext[state.persona][lang]}
            </p>

            {completedMap.has(displayNode.id) ? (
              <div className="notice">
                {T('Completed choice:', 'القرار المختار:')}{' '}
                <code>{completedMap.get(displayNode.id)?.choiceId}</code> (
                {completedMap.get(displayNode.id)?.quality})
              </div>
            ) : !state.preLocked ? (
              <div className="notice">
                {T('Lock your Pre-Placement profile in Step A above to unlock this tile.', 'يرجى اعتماد الملف القبلي في الخطوة أ أعلاه لفتح هذه المحطة.')}
              </div>
            ) : activeNode?.id === displayNode.id ? (
              <div className="tile-choices">
                {displayNode.choices.map((ch) => {
                  const cost = getCurrencyCost(ch.costCad, ch.costAed, cfg.currency);
                  const cantAfford = state.stipend < cost;
                  const wouldOvertime = state.focusHours < ch.hoursCost;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      className="tile-choice-btn"
                      disabled={cantAfford}
                      onClick={() => handleChooseTileOption(displayNode.id, ch.id)}
                    >
                      <strong>{ch.label[lang]}</strong>
                      <div className="tile-choice-meta">
                        <span>{ch.hoursCost}h {wouldOvertime ? T('(overtime strain)', '(إجهاد إضافي)') : ''}</span>
                        <span>{cost > 0 ? `${cost} ${cfg.currency}` : T('0 spend', 'بدون رسوم')}</span>
                        <span>+{ch.creditDelta} cr</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="notice">
                {T(`Upcoming sequential tile — resolve ${activeNode?.id ?? ''} first.`, `محطة قادمة — أكمل المحطة ${activeNode?.id ?? ''} أولاً.`)}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Stage 4: Pre -> Post Career-Readiness Personalization Report */}
      <section className="life-board__panel">
        <div className="work-panel__head">
          <div>
            <span className="eyebrow">
              {T('Step C · Pre → Post Career Readiness Personalization Synthesis', 'الخطوة ج · خلاصة التخصيص المهني بين التقييم القبلي والبعدي')}
            </span>
            <h3>
              {T(
                `${report.groundedChoicesCount} / ${ALL_BOARD_NODES.length} grounded evidence-disciplined choices`,
                `${report.groundedChoicesCount} من ${ALL_BOARD_NODES.length} قرارات منضبطة بالأدلة`,
              )}
            </h3>
          </div>
          {state.postLocked && <EvidenceBadge state="illustrative" compact />}
        </div>

        {state.boardCompleted && !state.postLocked && (
          <div className="post-reflection-box">
            <h4>{T('Complete Your Post-Placement Self-Rating (t1 · 1 to 5)', 'أكمل التقييم الذاتي البعدي بعد انتهاء المراحل الخمس (١ إلى ٥)')}</h4>
            <div className="rating-grid">
              {READINESS_DIMENSIONS.map((dim) => (
                <label className="rating-row" key={`post-${dim.id}`}>
                  <div>
                    <strong>{dim.title[lang]}</strong>
                    <small>{T(`Pre rating was ${state.preRatings[dim.id]}/5`, `التقييم القبلي: ${state.preRatings[dim.id]}/٥`)}</small>
                  </div>
                  <select
                    value={postDraft[dim.id]}
                    onChange={(e) =>
                      setPostDraft((prev) => ({ ...prev, [dim.id]: Number(e.target.value) }))
                    }
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} / 5</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <label className="field-block">
              <span>{T('Post-Placement Reflection Note', 'ملاحظة التأمل البعدية')}</span>
              <input
                type="text"
                value={reflectionDraft}
                maxLength={180}
                placeholder={T('What shifted most between Day 1 and Week 16?', 'ما أبرز ما تغيّر بين الأسبوع الأول والأسبوع ١٦؟')}
                onChange={(e) => setReflectionDraft(e.target.value)}
              />
            </label>
            <button type="button" className="mini-control is-active" onClick={handleLockPost}>
              {T('Generate Pre → Post Personalization Plan', 'توليد خطة التخصيص البعدية')}
            </button>
          </div>
        )}

        <div className="delta-bars">
          {report.dimensions.map((d) => (
            <div className={`delta-row${d.isPriority ? ' is-priority' : ''}`} key={d.id}>
              <div className="delta-row__meta">
                <strong>
                  {d.title[lang]} {d.isPriority && <span className="priority-tag">{T('Track Priority', 'أولوية المسار')}</span>}
                </strong>
                <small>{d.naceTag} · {T(`${d.groundedCount} grounded tiles`, `${d.groundedCount} قرارات منضبطة`)}</small>
              </div>
              <div className="delta-row__values">
                <span>Pre {d.pre}/5</span>
                <span>→</span>
                <span>Post {d.post}/5</span>
                <strong className={d.delta > 0 ? 'delta-pos' : ''}>
                  {d.delta >= 0 ? `+${d.delta}` : d.delta}
                </strong>
              </div>
            </div>
          ))}
        </div>

        <div className="action-plan-box">
          <h4>{T('Tailored Next-Term Career Action Plan', 'خطة التطوير الشخصي للفصل القادم')}</h4>
          <ul>
            {report.actionPlan.map((step, i) => (
              <li key={i}>{step[lang]}</li>
            ))}
          </ul>
          {state.reflectionNote && (
            <p className="assumption-note">
              <strong>{T('Learner reflection:', 'تأمل المتدرب:')}</strong> “{state.reflectionNote}”
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
