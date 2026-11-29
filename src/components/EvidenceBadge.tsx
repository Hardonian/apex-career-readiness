import type { EvidenceState } from '../content/types';
import { STATE_LABEL } from '../content/evidence';

export function EvidenceBadge({ state, compact = false }: { state: EvidenceState; compact?: boolean }) {
  return <span className={`ev-badge ev-badge--${state}${compact ? ' ev-badge--compact' : ''}`}>{STATE_LABEL[state]}</span>;
}
