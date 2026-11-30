import { describe, it, expect } from 'vitest';
import evidenceRegisterMd from '../../docs/EVIDENCE_REGISTER.md?raw';
import indexHtmlRaw from '../../index.html?raw';
import robotsTxtRaw from '../../public/robots.txt?raw';
import { GATES, GATE_BASELINE, gateCounts } from '../content/gates';
import { EVIDENCE, evidenceById, isCurrent } from '../content/evidence';
import { ZONES } from '../content/zones';
import { JOURNEYS, DOCUMENTS, VAULT_RECEIPT, RECOVERED_DOCUMENTS, ILLUSTRATIVE_ASSESSMENT, DEMO_COUNTS } from '../content/learners';
import { PATHWAYS } from '../content/strategy';
import { MODES } from '../content/modes';
import {
  ADJACENT_REPOS,
  DOCUMENT_CROSSWALK,
  PERSONA_CROSSWALK,
  REPOS,
  TECHNICAL_READINESS_SURFACES,
} from '../content/repos';
import { PRESENTER_OPENING, TALKING_POINTS, DO_NOT_SAY } from '../content/presenter';
import { PILLAR_MILESTONES, GTM_PHASES, STAKEHOLDER_MATRIX } from '../content/gtm';
import { HORIZON_MILESTONES, DERIVATIVE_BET_MATRIX } from '../content/horizon';
import { FIELDWORK_PAGES_URLS, FILM_ROOM_MEDIA, publishedDocUrl } from '../content/media';
import { ROLE_PACKS } from '../content/rolePacks';
import { getEvidenceUsage } from '../lib/evidenceGraph';

describe('evidence integrity', () => {
  it('preserves the live 0-of-9 baseline without promotion', () => {
    expect(GATE_BASELINE.verified).toBe(0);
    expect(GATE_BASELINE.total).toBe(9);
    expect(GATE_BASELINE.recordsVerified).toBe(0);
    expect(gateCounts(GATES).verified).toBe(0);
    expect(GATES).toHaveLength(9);
  });

  it('leaves every gate owner unassigned unless confirmed', () => {
    GATES.forEach((g) => expect(g.owner).toBeNull());
  });

  it('resolves every evidence reference used by zones and gates', () => {
    ZONES.forEach((z) => z.evidenceIds.forEach((id) => expect(evidenceById(id), `zone ${z.id} -> ${id}`).toBeDefined()));
    GATES.forEach((g) => expect(evidenceById(g.evidenceRef), `gate ${g.id} -> ${g.evidenceRef}`).toBeDefined());
    JOURNEYS.forEach((j) => j.stages.forEach((s) => s.evidenceIds.forEach((id) => expect(evidenceById(id)).toBeDefined())));
  });

  it('contains no invented assessment score in learner journeys', () => {
    const text = JSON.stringify(JOURNEYS);
    expect(text).not.toMatch(/\d+\s*%/);
    expect(text).not.toMatch(/score\s*[:=]\s*\d/i);
  });

  it('tracks all six source documents as required and synced with vault receipt', () => {
    expect(DOCUMENTS).toHaveLength(6);
    expect(DOCUMENTS.map((d) => d.id)).toEqual(['DOC-01', 'DOC-02', 'DOC-03', 'DOC-04', 'DOC-05', 'DOC-06']);
    expect(DOCUMENTS.every((d) => d.status === 'required')).toBe(true);
    expect(DOCUMENTS.every((d) => d.vaultStatus === 'missing')).toBe(true);
    expect(VAULT_RECEIPT.present).toBe(0);
    expect(VAULT_RECEIPT.required).toBe(6);
    expect(VAULT_RECEIPT.unexpectedFiles).toEqual([]);
  });

  it('keeps corporate development pathways explicitly exploratory', () => {
    expect(PATHWAYS).toHaveLength(7);
    expect(PATHWAYS.filter((p) => p.nature === 'operational')).toHaveLength(1);
    expect(PATHWAYS.find((p) => p.id === 'p7')?.nature).toBe('exploratory');
  });

  it('exposes six modes and six zones with consistent identifiers', () => {
    expect(MODES).toHaveLength(6);
    expect(ZONES).toHaveLength(6);
    expect(new Set(ZONES.map((z) => z.id)).size).toBe(6);
    expect(new Set(MODES.map((m) => m.id)).size).toBe(6);
  });

  it('never marks the live Yuta login or source PDFs as verified', () => {
    expect(EVIDENCE.find((e) => e.id === 'EV-009')?.state).toBe('blocked');
    expect(EVIDENCE.find((e) => e.id === 'EV-007')?.state).toBe('blocked');
    expect(EVIDENCE.find((e) => e.id === 'EV-010')?.state).toBe('blocked');
  });

  it('keeps the recovered mirror traceable without promoting it to validation', () => {
    expect(EVIDENCE.find((e) => e.id === 'EV-015')?.state).toBe('verified');
    expect(EVIDENCE.find((e) => e.id === 'EV-016')?.state).toBe('blocked');
    expect(EVIDENCE.find((e) => e.id === 'EV-008')?.state).toBe('available-unvalidated');
    expect(EVIDENCE.find((e) => e.id === 'EV-008')?.detail).toContain('mirror');
  });

  it('maps three repositories without exposing the private vault URL in public data', () => {
    expect(REPOS).toHaveLength(3);
    expect(REPOS.filter((r) => r.visibility === 'public' && r.url !== null)).toHaveLength(2);
    expect(REPOS.find((r) => r.id === 'vault')?.url).toBeNull();
  });

  it('keeps adjacent Hardonian reference repositories in horizon-only illustrative state without leaking private URLs', () => {
    expect(ADJACENT_REPOS.length).toBeGreaterThanOrEqual(4);
    expect(ADJACENT_REPOS.every((r) => r.reality === 'horizon' && r.state === 'illustrative')).toBe(true);
    expect(ADJACENT_REPOS.filter((r) => r.visibility === 'private').every((r) => r.url === null)).toBe(true);
  });

  it('separates current-reality states from horizon-only states consistently', () => {
    expect(isCurrent('verified')).toBe(true);
    expect(isCurrent('vendor-reported')).toBe(true);
    expect(isCurrent('available-unvalidated')).toBe(true);
    expect(isCurrent('blocked')).toBe(true);
    expect(isCurrent('proposed')).toBe(false);
    expect(isCurrent('planned')).toBe(false);
    expect(isCurrent('illustrative')).toBe(false);
  });

  it('keeps presenter cue content free of invented percentages or scores', () => {
    const presenterText = JSON.stringify({ PRESENTER_OPENING, TALKING_POINTS, DO_NOT_SAY });
    expect(TALKING_POINTS.length).toBeGreaterThan(0);
    expect(DO_NOT_SAY.length).toBeGreaterThan(0);
    expect(presenterText).not.toMatch(/\d+\s*%/);
  });
});

describe('recovered shipped-pack facts', () => {
  it('keeps the illustrative scorecard documented with all of its caveats', () => {
    expect(ILLUSTRATIVE_ASSESSMENT.score).toBe('24 of 28');
    expect(ILLUSTRATIVE_ASSESSMENT.percentage).toBe('85.7%');
    expect(ILLUSTRATIVE_ASSESSMENT.caveats.length).toBeGreaterThanOrEqual(5);
    const caveats = ILLUSTRATIVE_ASSESSMENT.caveats.join(' ');
    expect(caveats).toMatch(/no Yuta grade/i);
    expect(caveats).toMatch(/no HCT assessment/i);
    expect(caveats).toMatch(/faculty retain assessment authority/i);
    expect(caveats).toMatch(/no independent supervisor record/i);
    ILLUSTRATIVE_ASSESSMENT.evidenceIds.forEach((id) => expect(evidenceById(id), id).toBeDefined());
  });

  it('separates recovered exhibit filenames from the six vault slots', () => {
    expect(RECOVERED_DOCUMENTS).toHaveLength(12);
    expect(RECOVERED_DOCUMENTS.some((d) => d.file === 'omar-07-scorecard.pdf')).toBe(true);
    expect(RECOVERED_DOCUMENTS.some((d) => d.file === '01_Pre_Job_Description.pdf')).toBe(false);
    expect(DOCUMENTS.map((d) => d.file)).not.toContain('omar-07-scorecard.pdf');
    expect(EVIDENCE.find((e) => e.id === 'EV-021')?.state).toBe('blocked');
  });

  it('records fictional denominator data with only comparable rows marked', () => {
    expect(DEMO_COUNTS).toHaveLength(3);
    expect(DEMO_COUNTS.filter((c) => c.comparable)).toHaveLength(2);
    expect(DEMO_COUNTS.find((c) => c.percent === '90%')?.comparable).toBe(false);
  });

  it('keeps Marian, the adapted learner, distinct from Mariam, the archive guide', () => {
    expect(JOURNEYS.map((j) => j.id)).toContain('marian');
    expect(JOURNEYS.find((j) => j.id === 'marian')?.name).toBe('Marian Mansour');
    expect(EVIDENCE.find((e) => e.id === 'EV-019')?.state).toBe('verified');
  });

  it('marks recovered artifacts as verified without promoting live access or the placeholder slots', () => {
    ['EV-017', 'EV-018', 'EV-019', 'EV-020'].forEach((id) => expect(evidenceById(id)?.state, id).toBe('verified'));
    expect(evidenceById('EV-009')?.state).toBe('blocked');
    expect(evidenceById('EV-007')?.state).toBe('blocked');
    expect(gateCounts(GATES).verified).toBe(0);
  });

  it('keeps docs/EVIDENCE_REGISTER.md synchronized with all EVIDENCE IDs', () => {
    EVIDENCE.forEach((ev) => {
      expect(evidenceRegisterMd, `${ev.id} missing from docs/EVIDENCE_REGISTER.md`).toContain(ev.id);
    });
  });

  it('exposes complete film room media metadata, role packs, and evidence reverse-index', () => {
    expect(FILM_ROOM_MEDIA).toHaveLength(3);
    expect(FILM_ROOM_MEDIA.every((m) => m.state === 'available-unvalidated' && m.evidenceId === 'EV-008')).toBe(true);
    expect(FILM_ROOM_MEDIA.every((m) => m.transcriptUrl.startsWith('https://'))).toBe(true);

    expect(ROLE_PACKS).toHaveLength(2);
    expect(ROLE_PACKS.every((p) => p.documents.length === 4)).toBe(true);

    const usage = getEvidenceUsage('EV-002');
    expect(usage.evidence?.id).toBe('EV-002');
    expect(usage.gates.map((g) => g.id)).toContain('G-01');
    expect(usage.zones.map((z) => z.id)).toContain('enterprise');

    const mariamStage1 = JOURNEYS.find((j) => j.id === 'mariam')?.stages[0];
    expect(mariamStage1?.description).toContain('Fieldwork mirror');
  });

  it('covers all six program pillars and keeps GTM phases proposed without invented scores', () => {
    expect(PILLAR_MILESTONES.map((m) => m.pillar)).toEqual([
      'Technical',
      'Strategy',
      'Content',
      'Design',
      'Infra',
      'GTM',
    ]);
    PILLAR_MILESTONES.forEach((m) =>
      m.evidenceIds.forEach((id) => expect(evidenceById(id), `${m.id} -> ${id}`).toBeDefined()),
    );
    expect(GTM_PHASES.every((p) => p.state === 'proposed')).toBe(true);
    expect(STAKEHOLDER_MATRIX.length).toBeGreaterThanOrEqual(5);
    expect(JSON.stringify({ GTM_PHASES, STAKEHOLDER_MATRIX })).not.toMatch(/score\s*[:=]\s*\d/i);
  });

  it('isolates H1-H3 horizon milestones and derivative bets as horizon-only illustrative concepts', () => {
    expect(HORIZON_MILESTONES).toHaveLength(6);
    expect(new Set(HORIZON_MILESTONES.map((h) => h.horizon))).toEqual(
      new Set(['H1 · 2027', 'H2 · 2028', 'H3 · 2029+']),
    );
    expect(HORIZON_MILESTONES.every((h) => h.reality === 'horizon' && h.state === 'illustrative')).toBe(true);
    expect(DERIVATIVE_BET_MATRIX.every((b) => b.reality === 'horizon' && b.state === 'illustrative')).toBe(true);
    expect(JSON.stringify({ HORIZON_MILESTONES, DERIVATIVE_BET_MATRIX })).not.toMatch(/score\s*[:=]\s*\d/i);
  });

  it('aligns Fieldwork mediaShard hashes, crosswalks, published Pages links, and noindex hygiene', () => {
    expect(FILM_ROOM_MEDIA.every((m) => /^[0-9a-f]{64}$/.test(m.sha256) && m.sha256.startsWith(m.sha256Prefix))).toBe(true);
    expect(FILM_ROOM_MEDIA.every((m) => m.mirrorCinemaUrl.startsWith(FIELDWORK_PAGES_URLS.hub))).toBe(true);
    expect(publishedDocUrl('omar-01-role.pdf')).toBe(
      'https://hardonian.github.io/hct-ametros-fieldwork/site/campus/files/omar-01-role.pdf',
    );

    expect(DOCUMENT_CROSSWALK.map((d) => d.vaultDocId)).toEqual(['DOC-01', 'DOC-02', 'DOC-03', 'DOC-04', 'DOC-05', 'DOC-06']);
    expect(DOCUMENT_CROSSWALK.every((d) => d.rehearsalFictionalOnly && !d.satisfiesVaultSlot)).toBe(true);
    expect(PERSONA_CROSSWALK.map((p) => p.id)).toEqual(['omar', 'marian', 'mariam-ahmed']);
    expect(TECHNICAL_READINESS_SURFACES.find((s) => s.id === 'private-vault')?.url).toBeNull();
    expect(JSON.stringify({ DOCUMENT_CROSSWALK, PERSONA_CROSSWALK, TECHNICAL_READINESS_SURFACES })).not.toContain(
      'https://github.com/Hardonian/apex-readiness-evidence',
    );

    expect(indexHtmlRaw.toLowerCase()).toContain('noindex,nofollow');
    expect(robotsTxtRaw).toContain('Disallow: /');
  });
});

