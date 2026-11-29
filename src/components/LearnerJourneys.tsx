import { DOCUMENTS, JOURNEYS, VAULT_RECEIPT } from '../content/learners';
import { evidenceById } from '../content/evidence';
import { EvidenceBadge } from './EvidenceBadge';

export function LearnerJourneys() {
  return (
    <section className="work-panel" id="learners">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Authentic learner journeys</span>
          <h2>Preparation → coaching → outcome</h2>
        </div>
        <div className="count-block">
          <strong>{VAULT_RECEIPT.present} / {VAULT_RECEIPT.required}</strong>
          <span>in private vault</span>
        </div>
      </div>
      <div className="notice notice--warn">
        <strong>No scores are displayed.</strong> The originating request asked for a competency score, but no approved rubric,
        calibration result or source document is available. Every assessment step is therefore shown as source-required rather
        than inventing a percentage.
      </div>
      <div className="vault-strip">
        <span>Private vault: <code>{VAULT_RECEIPT.repo}</code></span>
        <span>Receipt: <code>{VAULT_RECEIPT.verifiedAt.slice(0, 10)}</code></span>
        <span>Zero-PII boundary: hashes only · {VAULT_RECEIPT.note}</span>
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
                    return ev ? <span key={id}>{id}: {ev.claim}</span> : null;
                  })}
                </div>
              </li>
            ))}
          </ol>
        </article>
      ))}

      <div className="link-row">
        <a href="https://hct-ametros-readiness.hardonia.chatgpt.site/campus/#cinema" target="_blank" rel="noreferrer">Open authentic film room ↗</a>
        <a href="https://github.com/Hardonian/hct-ametros-fieldwork" target="_blank" rel="noreferrer">Open Fieldwork mirror &amp; fictional rehearsal pack ↗</a>
      </div>
      <p className="assumption-note">
        Fictional Omar Haddad and Marian Mansour PDFs in <code>hct-ametros-fieldwork</code> are public demonstration exhibits only and do not satisfy <code>DOC-01</code>–<code>DOC-06</code> in the private vault.
      </p>
    </section>
  );
}
