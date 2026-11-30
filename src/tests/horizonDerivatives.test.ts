import { describe, it, expect } from 'vitest';
import { GATES, GATE_BASELINE } from '../content/gates';
import { APEX_CONTENT } from '../content/export';
import { REGIONAL_SKILL_CLUSTERS } from '../content/horizon';
import { SCENARIOS } from '../lib/commercial';
import {
  computeClusterSkillGaps,
  DEFAULT_REAL_OPTIONS,
  DEFAULT_WORK_CONTROLS,
  evaluateStrategicRealOptions,
  evaluateWorkSandboxState,
  exportHorizonCsv,
  exportHorizonDossierMarkdown,
  mintIllustrativeClrCredential,
  sha256Hex,
  tamperClrCredential,
  verifyClrCredentialIntegrity,
} from '../lib/horizonDerivatives';

describe('horizon strategic & derivative sandboxes (M10-M12)', () => {
  it('computes exact NIST FIPS 180-4 SHA-256 digests synchronously in the browser', () => {
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('mints M10 CLR 2.0 credentials, excludes Marian IE domains, and detects payload tampering', () => {
    const omar = mintIllustrativeClrCredential('omar', true);
    expect(omar.credential.credentialSubject.achievements).toHaveLength(7);
    expect(omar.excludedDomains).toHaveLength(0);
    expect(omar.credential.credentialSubject.supervisorSignalSha256).toHaveLength(64);
    expect(verifyClrCredentialIntegrity(omar.credential, omar.payloadSha256).valid).toBe(true);

    const marian = mintIllustrativeClrCredential('marian', false);
    expect(marian.credential.credentialSubject.achievements).toHaveLength(6);
    expect(marian.excludedDomains).toHaveLength(1);
    expect(marian.credential.alignmentGuard.officialEquivalence).toBe(false);
    expect(verifyClrCredentialIntegrity(marian.credential, marian.payloadSha256).valid).toBe(true);

    const altered = tamperClrCredential(marian.credential);
    const check = verifyClrCredentialIntegrity(altered, marian.payloadSha256);
    expect(check.valid).toBe(false);
    expect(check.reason).toContain('TAMPER DETECTED');
  });

  it('evaluates M11 WorkWorld operational invariants and flags governance/PII breaches', () => {
    const partial = evaluateWorkSandboxState('omar', DEFAULT_WORK_CONTROLS);
    expect(partial.passedCount).toBe(3);
    expect(partial.operationalStatus).toBe('partial-risk');

    const clean = evaluateWorkSandboxState('marian', {
      reconcileDiscrepancy: true,
      holdEscalationBoundary: true,
      redactPersonalIdentifiers: true,
      logAuditCallback: true,
    });
    expect(clean.passedCount).toBe(4);
    expect(clean.operationalStatus).toBe('verified-clean');

    const piiBreach = evaluateWorkSandboxState('marian', {
      reconcileDiscrepancy: true,
      holdEscalationBoundary: true,
      redactPersonalIdentifiers: false,
      logAuditCallback: true,
    });
    expect(piiBreach.operationalStatus).toBe('governance-breach');
  });

  it('prices M12 staged gate real-options positively, enforces k>=25 skill-gap privacy, and guards institutional baselines', () => {
    const baseVal = evaluateStrategicRealOptions(DEFAULT_REAL_OPTIONS, SCENARIOS.base);
    expect(baseVal.killSwitchOptionValueUsd).toBeGreaterThan(0);
    expect(baseVal.pilotOutlayUsd).toBeLessThan(baseVal.unstaged3YrCommitmentRiskUsd);

    const higherProbVal = evaluateStrategicRealOptions(
      { ...DEFAULT_REAL_OPTIONS, pilotSuccessProb: 0.85 },
      SCENARIOS.base,
    );
    expect(higherProbVal.stagedExpectedNpvUsd).toBeGreaterThan(baseVal.stagedExpectedNpvUsd);

    const gaps = computeClusterSkillGaps(REGIONAL_SKILL_CLUSTERS[1].id);
    expect(gaps.kAnonymousFloor).toBe(25);
    expect(gaps.rows).toHaveLength(7);

    const minted = mintIllustrativeClrCredential('omar', true);
    const work = evaluateWorkSandboxState('omar', {
      reconcileDiscrepancy: true,
      holdEscalationBoundary: true,
      redactPersonalIdentifiers: true,
      logAuditCallback: true,
    });
    const csv = exportHorizonCsv(DEFAULT_REAL_OPTIONS, baseVal, gaps);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const md = exportHorizonDossierMarkdown(DEFAULT_REAL_OPTIONS, baseVal, gaps, minted, work);
    expect(md).toContain('0 / 9 verified');

    // Institutional pilot baseline invariant check
    expect(GATE_BASELINE.verified).toBe(0);
    expect(GATES.every((g) => g.status === 'not-verified' && g.owner === null)).toBe(true);
    expect(JSON.stringify(APEX_CONTENT)).not.toContain('https://github.com/Hardonian/apex-readiness-evidence');
  });
});
