import { describe, it, expect } from 'vitest';
import {
  addObservation,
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
} from '../lib/studioEngine';
import { HCT_DOMAINS, STUDIO_TASKS } from '../content/rehearsalStudio';

describe('rehearsal studio engine', () => {
  it('enforces stage progression and blocks premature unlocking', () => {
    const s0 = createPracticeSession('omar', 'practice');
    expect(canAccessStage(s0, 'baseline')).toBe(true);
    expect(canAccessStage(s0, 'placement')).toBe(false);
    expect(canAccessStage(s0, 'debrief')).toBe(false);
    expect(canAccessStage(s0, 'review')).toBe(false);

    const earlyLock = lockPhase(s0, 'pre');
    expect(earlyLock.ok).toBe(false);

    const earlyCoach = logCoachingPrompt(s0, 'measure', 'en');
    expect(earlyCoach.ok).toBe(false);
  });

  it('walks through baseline, evidence gap/excerpts, debrief, moderation, observations and release', () => {
    let s = createPracticeSession('marian', 'practice');

    for (const t of STUDIO_TASKS) {
      const saved = saveTaskAnswer(s, 'pre', t.id, `Baseline answer for ${t.id}`, 'en');
      expect(saved.ok).toBe(true);
      if (saved.ok) s = saved.session;
    }

    const lockedPre = lockPhase(s, 'pre');
    expect(lockedPre.ok).toBe(true);
    if (lockedPre.ok) s = lockedPre.session;
    expect(canAccessStage(s, 'placement')).toBe(true);

    // Coaching opens after baseline lock
    const coach = logCoachingPrompt(s, 'measure', 'en');
    expect(coach.ok).toBe(true);
    if (coach.ok) s = coach.session;
    expect(s.coaching).toHaveLength(1);

    // Cannot mutate pre after lock
    const mutateLocked = saveTaskAnswer(s, 'pre', 'measure', 'Changed', 'en');
    expect(mutateLocked.ok).toBe(false);

    // File workplace evidence (explicit gap allowed, or specific excerpts)
    const filed = fileWorkplaceEvidence(s, ['check', 'dispatch']);
    expect(filed.ok).toBe(true);
    if (filed.ok) s = filed.session;
    expect(canAccessStage(s, 'debrief')).toBe(true);

    // Post-placement requires valid ref + challenge
    const badPost = saveTaskAnswer(s, 'post', 'measure', 'Post answer', 'en', 'missing-id', 'Check');
    expect(badPost.ok).toBe(false);

    for (const t of STUDIO_TASKS) {
      const savedPost = saveTaskAnswer(s, 'post', t.id, `Debrief ${t.id}`, 'en', 'check', `Verify ${t.id}`);
      expect(savedPost.ok).toBe(true);
      if (savedPost.ok) s = savedPost.session;
    }
    const lockedPost = lockPhase(s, 'post');
    expect(lockedPost.ok).toBe(true);
    if (lockedPost.ok) s = lockedPost.session;
    expect(canAccessStage(s, 'review')).toBe(true);

    // Log an observation and confirm release is blocked while unresolved
    const flagged = addObservation(s, 'debrief', 'replay', 'work:check', 'Audio unclear on count', 42);
    expect(flagged.ok).toBe(true);
    if (flagged.ok) s = flagged.session;

    HCT_DOMAINS.forEach((d, idx) => {
      const mod = moderateRubricDomain(
        s,
        d.id,
        idx === 6 ? 'IE' : 3,
        idx === 6 ? 'none' : 'work:check',
        'Reviewed excerpt',
        'faculty',
        'en',
      );
      expect(mod.ok).toBe(true);
      if (mod.ok) s = mod.session;
    });

    const blockedRelease = releaseRehearsalReview(s, 'Ready');
    expect(blockedRelease.ok).toBe(false);

    const resolved = resolveObservation(s, s.flags[0].id, 'Verified against transcript');
    expect(resolved.ok).toBe(true);
    if (resolved.ok) s = resolved.session;

    const released = releaseRehearsalReview(s, 'Local faculty moderation complete');
    expect(released.ok).toBe(true);
    if (released.ok) s = released.session;
    expect(s.release?.authority).toBe('local rehearsal faculty');
  });

  it('produces exact worked totals for Omar (24/28) and Marian (18/24 + 1 IE)', () => {
    const omar = createSeededExampleSession('omar', 'en');
    const omarScore = computeRubricScore(omar);
    expect(omarScore).toEqual({
      points: 24,
      possible: 28,
      scored: 7,
      reviewed: 7,
      insufficient: 0,
      domains: 7,
    });

    const marian = createSeededExampleSession('marian', 'ar');
    const marianScore = computeRubricScore(marian);
    expect(marianScore).toEqual({
      points: 18,
      possible: 24,
      scored: 6,
      reviewed: 7,
      insufficient: 1,
      domains: 7,
    });
  });

  it('escapes formula injection characters in CSV exports and produces valid JSON exports', () => {
    let s = createPracticeSession('omar', 'practice');
    const res = saveTaskAnswer(s, 'pre', 'measure', '=cmd|"/C calc"!A0', 'en');
    expect(res.ok).toBe(true);
    if (res.ok) s = res.session;

    const csv = exportRehearsalCsv(s);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain(`"'=cmd|""/C calc""!A0"`);

    const parsed = JSON.parse(exportRehearsalJson(s));
    expect(parsed.persona).toBe('omar');
    expect(parsed.rubric).toContain('HCT');
  });
});
