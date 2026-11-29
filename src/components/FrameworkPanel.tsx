import {
  FRAMEWORKS, NACE_COMPETENCIES, VALUE_RUBRICS, CROSSWALK, UNMAPPED_NACE,
  LEVEL_NOTE, FRAMEWORK_GUARD, FRAMEWORK_EVIDENCE_IDS, VALUE_COUNT_NOTE,
} from '../content/frameworks';
import { evidenceById } from '../content/evidence';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

export function FrameworkPanel({
  compact = false,
  onInspectEvidence,
}: {
  compact?: boolean;
  onInspectEvidence?: (id: string) => void;
}) {
  return (
    <section className={`work-panel framework-panel${compact ? ' framework-panel--compact' : ''}`} id="frameworks">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Recognised frameworks · primary sources</span>
          <h2>{compact ? 'Assessment vocabulary' : 'Industry-recognised frameworks and crosswalk'}</h2>
        </div>
      </div>

      <div className="notice notice--warn"><strong>{FRAMEWORK_GUARD}</strong></div>

      {!compact && (
        <div className="framework-grid">
          {FRAMEWORKS.map((f) => (
            <article className="framework-card" key={f.id}>
              <div className="framework-card__head">
                <h3>{f.name}</h3>
                <EvidenceBadge state={f.state} compact />
              </div>
              <p className="framework-card__owner">{f.owner}</p>
              <p>{f.purpose}</p>
              <dl>
                <dt>Version</dt><dd>{f.version}</dd>
                <dt>Adoption</dt><dd>{f.adoption}</dd>
                <dt>Use terms</dt><dd>{f.licence}</dd>
                <dt>Source</dt><dd><a href={f.sourceUrl} target="_blank" rel="noreferrer">Primary page ↗</a> · accessed {f.accessedOn}</dd>
              </dl>
            </article>
          ))}
        </div>
      )}

      {!compact && (
        <>
          <div className="work-panel__head subhead"><div>
            <span className="eyebrow">NACE · eight competencies</span>
            <h3>Paraphrased names and definitions</h3>
          </div></div>
          <div className="competency-grid">
            {NACE_COMPETENCIES.map((c) => (
              <div className="competency" key={c.id}>
                <span className="competency__id">{c.id}</span>
                <strong>{c.name}</strong>
                <p>{c.summary}</p>
                {c.underReview && <span className="competency__flag">Under review by NACE</span>}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="work-panel__head subhead"><div>
        <span className="eyebrow">Analytic crosswalk · our mapping, not an endorsement</span>
        <h3>Illustrative HCT domains → recognised frameworks</h3>
      </div></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Illustrative domain</th><th>NACE</th><th>AAC&U VALUE</th><th>Evidence limit</th></tr></thead>
          <tbody>
            {CROSSWALK.map((c) => (
              <tr key={c.domain}>
                <td><strong>{c.domain}</strong></td>
                <td>{c.nace.join(', ')}</td>
                <td>{c.value.join(', ')}</td>
                <td>{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="framework-gaps">
        <div>
          <span className="eyebrow">Not sampled</span>
          <p><strong>{UNMAPPED_NACE.competency}</strong> — {UNMAPPED_NACE.reason}</p>
        </div>
        <div>
          <span className="eyebrow">Performance levels</span>
          <p>{LEVEL_NOTE.illustrative} {LEVEL_NOTE.recognised} <strong>{LEVEL_NOTE.guard}</strong></p>
        </div>
      </div>

      {!compact && (
        <div className="framework-refs">
          <span className="eyebrow">AAC&U VALUE · {VALUE_RUBRICS.length} named rubrics</span>
          <p>{VALUE_RUBRICS.join(' · ')}</p>
          <p className="assumption-note">{VALUE_COUNT_NOTE}</p>
          <div className="assessment-block__refs">
            {FRAMEWORK_EVIDENCE_IDS.map((id) => {
              const ev = evidenceById(id);
              if (!ev) return null;
              return (
                <span key={id} className="ref-inline">
                  {onInspectEvidence ? <EvidenceChip id={id} onInspect={onInspectEvidence} compact /> : <code>{id}</code>}
                  <span>{ev.claim}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
