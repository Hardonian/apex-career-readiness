import { lazy, Suspense, useEffect, useState } from 'react';
import { DOCUMENTS, JOURNEYS, VAULT_RECEIPT, RECOVERED_DOCUMENTS, ILLUSTRATIVE_ASSESSMENT, DEMO_COUNTS } from '../content/learners';
import { FIELDWORK_PAGES_URLS, FILM_ROOM_MEDIA, publishedDocUrl, recoveredDocUrl } from '../content/media';
import { evidenceById } from '../content/evidence';
import type { Reality, ZoneId } from '../content/types';
import type { AvatarPersona, BoardHudSummary } from '../lib/kpis';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

const RehearsalStudio = lazy(() => import('./RehearsalStudio').then((m) => ({ default: m.RehearsalStudio })));
const CareerLifeBoard = lazy(() => import('./CareerLifeBoard').then((m) => ({ default: m.CareerLifeBoard })));
const RolePackReader = lazy(() => import('./RolePackReader').then((m) => ({ default: m.RolePackReader })));

type LearnerTab = 'studio' | 'board' | 'rolepacks' | 'evidence';

interface Props {
  reality?: Reality;
  persona?: AvatarPersona;
  openBoardToken?: number;
  onPersonaChange?: (p: AvatarPersona) => void;
  onSyncHud?: (summary: BoardHudSummary) => void;
  onWalkZone?: (z: ZoneId) => void;
  onChoiceSound?: () => void;
  onLevelUpSound?: () => void;
  onInspectEvidence: (id: string) => void;
}

export function LearnerJourneys({
  reality = 'current',
  persona,
  openBoardToken = 0,
  onPersonaChange,
  onSyncHud,
  onWalkZone,
  onChoiceSound,
  onLevelUpSound,
  onInspectEvidence,
}: Props) {
  const [tab, setTab] = useState<LearnerTab>(openBoardToken > 0 ? 'board' : 'studio');

  useEffect(() => {
    if (openBoardToken > 0) setTab('board');
  }, [openBoardToken]);

  return (
    <section className="work-panel" id="learners">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Learner &amp; faculty readiness studio</span>
          <h2>Preparation → coaching → outcome</h2>
        </div>
        <div className="count-block">
          <strong>{VAULT_RECEIPT.present} / {VAULT_RECEIPT.required}</strong>
          <span>in private vault</span>
        </div>
      </div>

      <div className="subnav-tabs" role="tablist" aria-label="Learner mode sections">
        <button type="button" role="tab" aria-selected={tab === 'studio'} className={tab === 'studio' ? 'is-active' : ''} onClick={() => setTab('studio')}>
          01 · Interactive Rehearsal &amp; Faculty Studio
        </button>
        <button type="button" role="tab" aria-selected={tab === 'board'} className={tab === 'board' ? 'is-active' : ''} onClick={() => setTab('board')}>
          02 · Career Life Board &amp; Sims Co-op
        </button>
        <button type="button" role="tab" aria-selected={tab === 'rolepacks'} className={tab === 'rolepacks' ? 'is-active' : ''} onClick={() => setTab('rolepacks')}>
          03 · Role Packs &amp; Pre/Post Comparator
        </button>
        <button type="button" role="tab" aria-selected={tab === 'evidence'} className={tab === 'evidence' ? 'is-active' : ''} onClick={() => setTab('evidence')}>
          04 · Vault Slots, Exhibits &amp; Journey Maps
        </button>
      </div>

      {tab === 'studio' ? (
        <Suspense fallback={<div className="notice">Loading bilingual rehearsal studio…</div>}>
          <RehearsalStudio />
        </Suspense>
      ) : tab === 'board' ? (
        <Suspense fallback={<div className="notice">Loading Career Life Board &amp; Sims engine…</div>}>
          <CareerLifeBoard
            persona={persona}
            reality={reality}
            onPersonaChange={onPersonaChange}
            onSyncHud={onSyncHud}
            onWalkZone={onWalkZone}
            onChoiceSound={onChoiceSound}
            onLevelUpSound={onLevelUpSound}
            onInspectEvidence={onInspectEvidence}
          />
        </Suspense>
      ) : tab === 'rolepacks' ? (
        <Suspense fallback={<div className="notice">Loading role-pack comparator…</div>}>
          <RolePackReader />
        </Suspense>
      ) : (
        <>
          <div className="notice notice--warn">
            <strong>Source material recovered, not validated.</strong> Omar and Marian document sets, three videos with captions and
            transcripts, and a worked scorecard were recovered from the shipped presentation pack. The pack explicitly states that
            all names, figures and responses are fictional and that no Yuta or HCT grade was generated. The six named vault slots
            remain source-required.
          </div>
          <div className="vault-strip">
            <span>Private vault: <code>{VAULT_RECEIPT.repo}</code></span>
            <span>Receipt: <code>{VAULT_RECEIPT.verifiedAt.slice(0, 10)}</code></span>
            <span>Zero-PII boundary: hashes only · {VAULT_RECEIPT.note}</span>
          </div>

      <section className="assessment-block">
        <div className="assessment-block__head">
          <div>
            <span className="eyebrow">{ILLUSTRATIVE_ASSESSMENT.label} · {ILLUSTRATIVE_ASSESSMENT.learner}</span>
            <h3>{ILLUSTRATIVE_ASSESSMENT.score} <span>({ILLUSTRATIVE_ASSESSMENT.percentage})</span></h3>
          </div>
          <EvidenceBadge state="available-unvalidated" compact />
        </div>
        <p>{ILLUSTRATIVE_ASSESSMENT.basis}</p>
        <ul className="caveat-list">{ILLUSTRATIVE_ASSESSMENT.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
        <div className="assessment-block__refs">
          {ILLUSTRATIVE_ASSESSMENT.evidenceIds.map((id) => {
            const ev = evidenceById(id);
            return ev ? (
              <span key={id} className="ref-inline">
                <EvidenceChip id={id} onInspect={onInspectEvidence} compact />
                <span>{ev.claim}</span>
              </span>
            ) : null;
          })}
        </div>
      </section>

      <div className="work-panel__head subhead"><div>
        <span className="eyebrow">Fictional demonstration data · recovered CSV</span>
        <h3>The denominator comparison</h3>
      </div></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Site</th><th>Period</th><th>Group counted</th><th>Completed</th><th>Denominator</th><th>Rate</th><th>Comparable</th></tr></thead>
          <tbody>
            {DEMO_COUNTS.map((c) => (
              <tr key={`${c.site}-${c.group}`}>
                <td><strong>{c.site}</strong></td><td>{c.period}</td><td>{c.group}</td>
                <td>{c.completed}</td><td>{c.denominator}</td><td>{c.percent}</td>
                <td><span className={c.comparable ? 'nature nature--operational' : 'nature nature--exploratory'}>{c.comparable ? 'comparable' : 'not comparable'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="assumption-note">The 90% figure counts finishers; the 72% figure counts starters. Only same-denominator rows support a comparison. All figures are fictional demonstration data.</p>

      <div className="work-panel__head subhead"><div>
        <span className="eyebrow">Recovered from the shipped pack</span>
        <h3>Demonstration documents in the mirror</h3>
      </div></div>
      <div className="doc-grid">
        {RECOVERED_DOCUMENTS.map((d) => (
          <div className="doc-slot" key={d.file}>
            <span className="doc-slot__status doc-slot__status--ok">Recovered</span>
            <strong>{d.label}</strong><code>{d.file}</code>
            <div className="link-row">
              <a className="doc-slot__link" href={publishedDocUrl(d.file)} target="_blank" rel="noreferrer">Open published PDF ↗</a>
              <a className="doc-slot__link" href={recoveredDocUrl(d.file)} target="_blank" rel="noreferrer">GitHub blob ↗</a>
            </div>
          </div>
        ))}
      </div>

      <div className="work-panel__head subhead"><div>
        <span className="eyebrow">Film room recordings &amp; transcripts · EV-008</span>
        <h3>Demonstrated video &amp; transcript provenance</h3>
      </div></div>
      <div className="media-grid">
        {FILM_ROOM_MEDIA.map((m) => (
          <article className="media-card" key={m.id}>
            <div className="media-card__top">
              <EvidenceChip id={m.evidenceId} onInspect={onInspectEvidence} compact />
              <EvidenceBadge state={m.state} compact />
            </div>
            <h4>{m.title}</h4>
            <p>{m.role}</p>
            <div className="media-card__files">
              <code>{m.video}</code>
              <code>{m.captions}</code>
              {m.chapters && <code>{m.chapters}</code>}
              <code>sha256:{m.sha256Prefix}…</code>
            </div>
            <div className="media-card__links">
              <a href={m.liveUrl} target="_blank" rel="noreferrer">Watch in Film Room ↗</a>
              <a href={m.mirrorCinemaUrl} target="_blank" rel="noreferrer">Mirror Film Room ↗</a>
              <a href={m.mirrorTranscriptUrl} target="_blank" rel="noreferrer">Raw transcript ({m.transcript}) ↗</a>
              <a href={m.transcriptUrl} target="_blank" rel="noreferrer">GitHub blob ↗</a>
            </div>
          </article>
        ))}
      </div>

      <div className="doc-grid">
        {DOCUMENTS.map((d) => (
          <div className={`doc-slot${d.vaultStatus === 'present' ? ' is-present' : ''}`} key={d.file}>
            <div className="doc-slot__top">
              <span className="doc-slot__id">{d.id}</span>
              <span className="doc-slot__status">
                {d.vaultStatus === 'present' ? 'Present in vault' : d.vaultStatus === 'missing' ? 'Source required' : d.vaultStatus}
              </span>
            </div>
            <strong>{d.label}</strong>
            <code>{d.file}</code>
            <p>{d.use}</p>
            <span className="doc-slot__hash">
              {d.sha256 ? `SHA-256 ${d.sha256.slice(0, 12)}…${d.hashLocked ? ' · locked' : ''}` : 'SHA-256: awaiting source PDF'}
            </span>
          </div>
        ))}
      </div>

      {JOURNEYS.map((j) => (
        <article className="journey" key={j.id}>
          <div className="journey__head">
            <h3>{j.name}</h3>
            <span>{j.language}</span>
          </div>
          <p className="journey__context">{j.context}</p>
          <p className="journey__source">Source: {j.source}</p>
          <ol className="stage-list">
            {j.stages.map((s) => (
              <li key={s.id} className="stage">
                <div className="stage__top">
                  <span className="stage__step">{String(s.step).padStart(2, '0')}</span>
                  <strong>{s.title}</strong>
                  <EvidenceBadge state={s.state} compact />
                </div>
                <p>{s.description}</p>
                {s.documents.length > 0 && <div className="stage__docs">{s.documents.map((d) => <code key={d}>{d}</code>)}</div>}
                <div className="stage__evidence">
                  {s.evidenceIds.map((id) => {
                    const ev = evidenceById(id);
                    return ev ? (
                      <span key={id} className="ref-inline">
                        <EvidenceChip id={id} onInspect={onInspectEvidence} compact />
                        <span>{ev.claim}</span>
                      </span>
                    ) : null;
                  })}
                </div>
              </li>
            ))}
          </ol>
        </article>
      ))}

      <div className="link-row">
        <a href="https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema" target="_blank" rel="noreferrer">Open authentic film room ↗</a>
        <a href={FIELDWORK_PAGES_URLS.cinema} target="_blank" rel="noreferrer">Open zero-404 Fieldwork Film Room (Pages) ↗</a>
        <a href={FIELDWORK_PAGES_URLS.portable} target="_blank" rel="noreferrer">Open portable rehearsal pack (Pages) ↗</a>
        <a href="https://github.com/Hardonian/hct-ametros-fieldwork" target="_blank" rel="noreferrer">Fieldwork mirror repo ↗</a>
      </div>
      <p className="assumption-note">
        Recovered fictional Omar Haddad and Marian Mansour PDFs in <code>hct-ametros-fieldwork</code> and byte-exact
        <code>apex-fieldwork-mirror</code> are demonstration exhibits only and do not satisfy <code>DOC-01</code>–<code>DOC-06</code>
        in the private vault. Mariam is the archive guide; Marian is the adapted learner.
      </p>
        </>
      )}
    </section>
  );
}
