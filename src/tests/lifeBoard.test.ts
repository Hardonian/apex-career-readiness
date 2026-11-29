import { describe, it, expect } from 'vitest';
import { GATES, GATE_BASELINE } from '../content/gates';
import { ALL_BOARD_NODES, BOARD_LEVELS } from '../content/lifeBoard';
import {
  applyPrePersonalization,
  computePersonalizationReport,
  createLifeBoardSession,
  createSeededCompletedBoard,
  drawLifeSpin,
  evaluateMoodState,
  exportLifeBoardCsv,
  exportLifeBoardJson,
  nextActiveBoardNode,
  performSimsAction,
  resolveBoardChoice,
  submitPostReflection,
  validateLifeBoardState,
} from '../lib/lifeBoardEngine';

describe('career life board & sims socio-emotional engine', () => {
  it('personalizes pre-placement track, coat swatch, and schedule rhythm for Omar (CAD) and Marian (AED)', () => {
    const omar0 = createLifeBoardSession('omar', 'en');
    const omarPre = applyPrePersonalization(omar0, {
      handle: 'Omar · Toronto',
      coatHex: '#5fa8d3',
      track: 'partnerships-data',
      rhythm: 'working-learner',
      preRatings: {
        'evidence-literacy': 2,
        'bilingual-comm': 2,
        'boundary-clarity': 3,
        'pressure-composure': 2,
        'career-direction': 2,
      },
      goalNote: 'Double check denominators every week.',
    });

    expect(omarPre.preLocked).toBe(true);
    expect(omarPre.coatHex).toBe('#5fa8d3');
    expect(omarPre.focusHours).toBe(10); // working-learner rhythm
    expect(omarPre.stipend).toBe(420 + 140); // base CAD + working-learner bonus
    expect(omarPre.needs.confidence).toBe(72);

    const marian0 = createLifeBoardSession('marian', 'ar');
    const marianPre = applyPrePersonalization(marian0, {
      handle: 'ماريان · دبي',
      coatHex: '#7fb069',
      track: 'logistics-service',
      rhythm: 'commuter-caregiver',
      preRatings: {
        'evidence-literacy': 2,
        'bilingual-comm': 3,
        'boundary-clarity': 2,
        'pressure-composure': 2,
        'career-direction': 2,
      },
      goalNote: 'الحفاظ على هدوء التسليم.',
    });

    expect(marianPre.focusHours).toBe(11);
    expect(marianPre.stipend).toBe(1200 + 180); // base AED + commuter cushion
    expect(marianPre.needs.belonging).toBe(80);
  });

  it('enforces sequential 5-level progression, level-up replenishment, and non-blocking overtime strain', () => {
    expect(BOARD_LEVELS).toHaveLength(5);
    expect(ALL_BOARD_NODES).toHaveLength(15);

    let s = applyPrePersonalization(createLifeBoardSession('omar'), {
      handle: 'Omar',
      coatHex: '#E0A458',
      track: 'partnerships-data',
      rhythm: 'working-learner', // 10 focus hours / level
      preRatings: {
        'evidence-literacy': 2,
        'bilingual-comm': 2,
        'boundary-clarity': 2,
        'pressure-composure': 2,
        'career-direction': 2,
      },
      goalNote: '',
    });

    // Cannot skip ahead to Level 2
    const skip = resolveBoardChoice(s, 'L2-N1', ALL_BOARD_NODES[3].choices[0].id);
    expect(skip.ok).toBe(false);

    // Spend hours with a drill (-2h -> 8h left), then force overtime on tile 3 after depleting hours
    const drill = performSimsAction(s, 'skill-terminology-drill');
    expect(drill.ok).toBe(true);
    if (drill.ok) s = drill.state;
    expect(s.focusHours).toBe(8);

    // Resolve L1-N1 (3h -> 5h left), L1-N2 (3h -> 2h left)
    const r1 = resolveBoardChoice(s, 'L1-N1', ALL_BOARD_NODES[0].choices[0].id);
    expect(r1.ok).toBe(true);
    if (r1.ok) s = r1.state;

    // Drain last 2 hours via rest-unplug so L1-N3 triggers overtime strain without soft-locking
    const rest = performSimsAction(s, 'rest-unplug');
    expect(rest.ok).toBe(true);
    if (rest.ok) s = rest.state;

    const r2 = resolveBoardChoice(s, 'L1-N2', ALL_BOARD_NODES[1].choices[0].id);
    expect(r2.ok).toBe(true);
    if (r2.ok) s = r2.state;
    expect(s.focusHours).toBe(0);

    const r3 = resolveBoardChoice(s, 'L1-N3', ALL_BOARD_NODES[2].choices[0].id);
    expect(r3.ok).toBe(true);
    if (r3.ok) {
      expect(r3.leveledUp).toBe(true);
      s = r3.state;
    }
    // Leveled up to 2 with replenished hours & stipend
    expect(s.currentLevel).toBe(2);
    expect(s.focusHours).toBe(10);
    expect(s.completedNodes[2].overtime).toBe(true);
    expect(nextActiveBoardNode(s)?.id).toBe('L2-N1');
  });

  it('enforces once-per-level Sims buffer & Life Spin limits and evaluates all 4 mood states', () => {
    expect(evaluateMoodState({ energy: 80, composure: 78, confidence: 76, belonging: 74 }).mood).toBe('thriving');
    expect(evaluateMoodState({ energy: 60, composure: 55, confidence: 58, belonging: 52 }).mood).toBe('steady');
    expect(evaluateMoodState({ energy: 35, composure: 70, confidence: 70, belonging: 70 }).mood).toBe('stretched');
    expect(evaluateMoodState({ energy: 15, composure: 70, confidence: 70, belonging: 70 }).mood).toBe('burnout-risk');

    let s = applyPrePersonalization(createLifeBoardSession('marian'), {
      handle: 'Marian',
      coatHex: '#a897c8',
      track: 'logistics-service',
      rhythm: 'campus-fellow',
      preRatings: {
        'evidence-literacy': 2,
        'bilingual-comm': 2,
        'boundary-clarity': 2,
        'pressure-composure': 2,
        'career-direction': 2,
      },
      goalNote: '',
    });

    const buf1 = performSimsAction(s, 'transit-meal-buffer');
    expect(buf1.ok).toBe(true);
    if (buf1.ok) s = buf1.state;
    expect(s.focusHours).toBe(16);

    const buf2 = performSimsAction(s, 'transit-meal-buffer');
    expect(buf2.ok).toBe(false);

    const spin1 = drawLifeSpin(s);
    expect(spin1.ok).toBe(true);
    if (spin1.ok) s = spin1.state;
    expect(s.lastSpin).not.toBeNull();

    const spin2 = drawLifeSpin(s);
    expect(spin2.ok).toBe(false);
  });

  it('completes full 15-tile seeded runs, computes Pre->Post deltas, escapes CSV, and leaves HCT pilot gates untouched', () => {
    const omarDone = createSeededCompletedBoard('omar', 'en');
    expect(omarDone.boardCompleted).toBe(true);
    expect(omarDone.postLocked).toBe(true);
    expect(omarDone.completedNodes).toHaveLength(15);
    expect(validateLifeBoardState(omarDone)).toBe(true);

    const report = computePersonalizationReport(omarDone);
    expect(report.groundedChoicesCount).toBe(15);
    expect(report.actionPlan).toHaveLength(3);
    expect(report.dimensions.every((d) => d.delta > 0)).toBe(true);

    // Formula-injection safety in CSV + valid JSON
    const injected = submitPostReflection(omarDone, omarDone.postRatings, '=HYPERLINK("http://evil.example","bad")');
    expect(injected.ok).toBe(true);
    const finalState = injected.ok ? injected.state : omarDone;

    const csv = exportLifeBoardCsv(finalState);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.example"",""bad"")"`);

    const json = JSON.parse(exportLifeBoardJson(finalState));
    expect(json.persona).toBe('omar');
    expect(json.boardCompleted).toBe(true);

    // Institutional baseline remains strictly 0/9 and owner: null
    expect(GATE_BASELINE.verified).toBe(0);
    expect(GATE_BASELINE.total).toBe(9);
    expect(GATES.every((g) => g.status === 'not-verified' && g.owner === null)).toBe(true);
  });
});
