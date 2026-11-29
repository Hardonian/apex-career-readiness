import { ZONES } from '../content/zones';
import { GATES, GATE_BASELINE } from '../content/gates';
import { EVIDENCE, STATE_LABEL } from '../content/evidence';
import type { Reality } from '../content/types';
import type { ZoneId } from '../content/types';

export function TextFallback({ reality, onSelect }: { reality: Reality; onSelect: (id: ZoneId) => void }) {
  return (
    <div className="text-fallback">
      <div className="text-fallback__intro">
        <span className="eyebrow">Equivalent non-3D access</span>
        <h2>All essential information, without rendering</h2>
        <p>The same source data drives this view and the 3D world. No strategic claim or evidence state differs between them.</p>
      </div>
      <div className="text-fallback__grid">
        {ZONES.filter((z) => reality === 'horizon' || z.reality !== 'horizon').map((z) => (
          <section key={z.id} className="text-card">
            <span className="text-card__code" style={{ color: z.accent }}>{z.code}</span>
            <h3>{z.title}</h3>
            <p>{z.summary}</p>
            <button className="text-link" onClick={() => onSelect(z.id)}>Select zone</button>
            <ul>
              {z.capabilities.filter((c) => reality === 'horizon' || !['illustrative', 'planned'].includes(c.state)).map((c) => (
                <li key={c.label}><strong>{c.label}</strong> — {STATE_LABEL[c.state]}. {c.note}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="text-card text-card--wide">
        <h3>Pilot gates · {GATE_BASELINE.verified}/{GATE_BASELINE.total} verified</h3>
        <ol>
          {GATES.map((g) => (
            <li key={g.id}>{g.title} — {g.status}, owner {g.owner ?? 'not assigned'}. Outstanding: {g.outstandingAction}</li>
          ))}
        </ol>
      </section>
      <section className="text-card text-card--wide">
        <h3>Evidence register</h3>
        <ul>{EVIDENCE.map((e) => <li key={e.id}><strong>{e.id}</strong> · {STATE_LABEL[e.state]} · {e.claim} <em>{e.source}</em></li>)}</ul>
      </section>
    </div>
  );
}
