import { DOCUMENTS, JOURNEYS } from '../content/learners';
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
      </div>
      <div className="notice notice--warn">
        <strong>No scores are displayed.</strong> The originating request asked for a competency score, but no approved rubric,
        calibration result or source document is available. Every assessment step is therefore shown as source-required rather
        than inventing a percentage.
      </div>

      <div className="doc-grid">
        {DOCUMENTS.map((d) => (
          <div className="doc-slot" key={d.file}>
            <span className="doc-slot__status">Source required</span>
            <strong>{d.label}</strong>
            <code>{d.file}</code>
            <p>{d.use}</p>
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
      </div>
    </section>
  );
}
