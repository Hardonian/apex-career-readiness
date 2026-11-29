import { ZONES } from '../content/zones';
import { evidenceById } from '../content/evidence';
import { isCurrent } from '../content/evidence';
import type { Reality, ZoneId } from '../content/types';
import { EvidenceBadge } from './EvidenceBadge';

const LIVE = 'https://hct-ametros-readiness.hardonia.chatgpt.site';

export function ZonePanel({ zoneId, reality, onSelect }: { zoneId: ZoneId; reality: Reality; onSelect: (id: ZoneId) => void }) {
  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  const capabilities = zone.capabilities.filter((c) => reality === 'horizon' || isCurrent(c.state));

  return (
    <aside className="zone-panel" aria-live="polite">
      <div className="zone-panel__head">
        <span className="zone-panel__code" style={{ color: zone.accent }}>{zone.code}</span>
        <span className="zone-panel__station">Station · {zone.station}</span>
      </div>
      <h2>{zone.title}</h2>
      <p className="zone-panel__summary">{zone.summary}</p>

      <div className="panel-section">
        <h3>Capability states</h3>
        <ul className="cap-list">
          {capabilities.map((c) => (
            <li key={c.label}>
              <div className="cap-list__row"><span>{c.label}</span><EvidenceBadge state={c.state} compact /></div>
              <p>{c.note}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel-section qa">
        <h3>{zone.question}</h3>
        <p>{zone.answer}</p>
      </div>

      <div className="panel-section">
        <h3>Evidence</h3>
        <ul className="evidence-links">
          {zone.evidenceIds.map((id) => {
            const ev = evidenceById(id);
            if (!ev) return null;
            return (
              <li key={id}>
                <span className="evidence-links__id">{id}</span>
                <span><EvidenceBadge state={ev.state} compact /> {ev.claim}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="panel-section">
        <h3>Source</h3>
        <div className="link-row">
          <a href={LIVE + '/campus/'} target="_blank" rel="noreferrer">Live campus ↗</a>
          <a href={LIVE + '/campus/#cinema'} target="_blank" rel="noreferrer">Film room ↗</a>
          <a href={LIVE + '/workspace'} target="_blank" rel="noreferrer">Pilot workspace ↗</a>
        </div>
      </div>

      <div className="zone-nav" aria-label="Zones">
        {ZONES.map((z) => {
          const disabled = reality === 'current' && z.reality === 'horizon';
          return (
            <button
              key={z.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(z.id)}
              className={z.id === zone.id ? 'is-active' : ''}
              title={disabled ? `Switch to Future horizon to inspect ${z.title}` : z.title}
              aria-label={disabled ? `${z.title} (Future horizon only)` : z.title}
            >
              {String(z.index).padStart(2, '0')}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
