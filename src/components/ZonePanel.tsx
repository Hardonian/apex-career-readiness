import { ZONES } from '../content/zones';
import { evidenceById, isCurrent } from '../content/evidence';
import { FIELDWORK_PAGES_URLS } from '../content/media';
import type { ModeId, Reality, ZoneId } from '../content/types';
import { EvidenceBadge } from './EvidenceBadge';
import { EvidenceChip } from './EvidenceChip';

const LIVE = 'https://hct-ametros-readiness.hardonia.chatgpt.site';

const ZONE_WORKBENCH_TARGET: Record<ZoneId, { mode: ModeId; label: string }> = {
  arrival: { mode: 'executive', label: 'Open Executive decision ↓' },
  learner: { mode: 'learner', label: 'Open Learner & Studio workbench ↓' },
  'yuta-lab': { mode: 'demo', label: 'Open Film Room & Presenter route ↓' },
  workplace: { mode: 'learner', label: 'Open Workplace Role Packs ↓' },
  enterprise: { mode: 'executive', label: 'Open Commercial & Playbook ↓' },
  future: { mode: 'future', label: 'Open Future Horizon ↓' },
};

export function ZonePanel({
  zoneId,
  reality,
  onSelect,
  onInspectEvidence,
  onOpenMode,
}: {
  zoneId: ZoneId;
  reality: Reality;
  onSelect: (id: ZoneId) => void;
  onInspectEvidence: (id: string) => void;
  onOpenMode: (mode: ModeId) => void;
}) {
  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  const capabilities = zone.capabilities.filter((c) => reality === 'horizon' || isCurrent(c.state));
  const cta = ZONE_WORKBENCH_TARGET[zone.id];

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
                <EvidenceChip id={id} onInspect={onInspectEvidence} compact />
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
          <a href={FIELDWORK_PAGES_URLS.campus} target="_blank" rel="noreferrer">Mirror campus (0-404) ↗</a>
          <a href={FIELDWORK_PAGES_URLS.portable} target="_blank" rel="noreferrer">Portable pack ↗</a>
          <a href={LIVE + '/workspace'} target="_blank" rel="noreferrer">Pilot workspace ↗</a>
        </div>
      </div>

      <button type="button" className="zone-cta" onClick={() => onOpenMode(cta.mode)}>
        {cta.label}
      </button>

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
