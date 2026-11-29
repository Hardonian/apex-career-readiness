import { evidenceById } from '../content/evidence';

export function EvidenceChip({
  id,
  onInspect,
  compact = false,
}: {
  id: string;
  onInspect: (id: string) => void;
  compact?: boolean;
}) {
  const ev = evidenceById(id);
  return (
    <button
      type="button"
      className={`ev-chip${compact ? ' ev-chip--compact' : ''}`}
      onClick={() => onInspect(id)}
      title={ev ? `Inspect ${id}: ${ev.claim}` : `Inspect ${id}`}
      aria-label={ev ? `Inspect evidence ${id}: ${ev.claim}` : `Inspect evidence ${id}`}
    >
      {id}
    </button>
  );
}
