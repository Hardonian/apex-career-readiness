import { ZONES } from '../content/zones';
import { GATES, GATE_BASELINE } from '../content/gates';
import { EVIDENCE, STATE_LABEL, isCurrent } from '../content/evidence';
import type { Reality, ZoneId } from '../content/types';
import { EvidenceChip } from './EvidenceChip';

export function TextFallback({
  activeZone,
  reality,
  onSelect,
  onInspectEvidence,
}: {
  activeZone: ZoneId;
  reality: Reality;
  onSelect: (id: ZoneId) => void;
  onInspectEvidence: (id: string) => void;
}) {
  const visibleZones = ZONES.filter((z) => reality === 'horizon' || z.reality !== 'horizon');
  const visibleEvidence = EVIDENCE.filter((e) => reality === 'horizon' || isCurrent(e.state));

  return (
    <div className="text-fallback">
      <div className="text-fallback__intro">
        <span className="eyebrow">Equivalent non-3D access</span>
        <h2>All essential information, without rendering</h2>
        <p>The same source data drives this view and the 3D world. No strategic claim or evidence state differs between them.</p>
      </div>
      <div className="text-fallback__grid">
        {visibleZones.map((z) => {
          const isActive = z.id === activeZone;
          return (
            <section key={z.id} className={`text-card${isActive ? ' text-card--active' : ''}`}>
              <div className="text-card__head">
                <span className="text-card__code" style={{ color: z.accent }}>{z.code}</span>
                <span className="text-card__station">Station · {z.station}</span>
              </div>
              <h3>{z.title}</h3>
              <p>{z.summary}</p>
              <button type="button" className="text-link" onClick={() => onSelect(z.id)} aria-pressed={isActive}>
                {isActive ? 'Focused zone' : 'Select zone'}
              </button>
              <ul>
                {z.capabilities.filter((c) => reality === 'horizon' || isCurrent(c.state)).map((c) => (
                  <li key={c.label}><strong>{c.label}</strong> — {STATE_LABEL[c.state]}. {c.note}</li>
                ))}
              </ul>
              <div className="text-card__qa">
                <strong>{z.question}</strong>
                <p>{z.answer}</p>
                <span className="text-card__refs">
                  Evidence:{' '}
                  {z.evidenceIds.map((id) => (
                    <EvidenceChip key={id} id={id} onInspect={onInspectEvidence} compact />
                  ))}
                </span>
              </div>
            </section>
          );
        })}
      </div>
      <section className="text-card text-card--wide">
        <h3>Pilot gates · {GATE_BASELINE.verified}/{GATE_BASELINE.total} verified</h3>
        <ol>
          {GATES.map((g) => (
            <li key={g.id}><strong>{g.id}</strong> · {g.title} — {g.status}, owner {g.owner ?? 'not assigned'}. Outstanding: {g.outstandingAction}</li>
          ))}
        </ol>
      </section>
      <section className="text-card text-card--wide">
        <h3>Evidence register ({visibleEvidence.length} shown in {reality === 'horizon' ? 'Future horizon' : 'Current reality'})</h3>
        <ul>
          {visibleEvidence.map((e) => (
            <li key={e.id}>
              <EvidenceChip id={e.id} onInspect={onInspectEvidence} compact /> · {STATE_LABEL[e.state]} · {e.claim} <em>{e.source}</em>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
