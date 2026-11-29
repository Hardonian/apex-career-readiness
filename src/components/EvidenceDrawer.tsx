import { useEffect } from 'react';
import { getEvidenceUsage } from '../lib/evidenceGraph';
import type { ZoneId } from '../content/types';
import { EvidenceBadge } from './EvidenceBadge';

interface Props {
  evidenceId: string | null;
  onClose: () => void;
  onSelectZone: (id: ZoneId) => void;
}

function extractUrl(source: string): string | null {
  const match = source.match(/https:\/\/[^\s)]+/);
  return match ? match[0] : null;
}

export function EvidenceDrawer({ evidenceId, onClose, onSelectZone }: Props) {
  useEffect(() => {
    if (!evidenceId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [evidenceId, onClose]);

  if (!evidenceId) return null;

  const usage = getEvidenceUsage(evidenceId);
  const ev = usage.evidence;
  const sourceUrl = ev ? extractUrl(ev.source) : null;

  return (
    <div
      className="ev-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="ev-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ev-drawer-title"
      >
        <div className="ev-drawer__head">
          <div>
            <span className="eyebrow">Evidence provenance inspector</span>
            <h2 id="ev-drawer-title">{evidenceId}</h2>
          </div>
          <button type="button" className="mini-control" onClick={onClose} aria-label="Close evidence inspector">
            Close (Esc)
          </button>
        </div>

        {!ev ? (
          <p className="muted">No evidence record found for <code>{evidenceId}</code>.</p>
        ) : (
          <div className="ev-drawer__body">
            <div className="ev-drawer__meta">
              <EvidenceBadge state={ev.state} />
              {ev.verifiedOn && <span className="ev-drawer__date">Checked {ev.verifiedOn}</span>}
            </div>

            <div className="ev-drawer__section">
              <h3>Claim</h3>
              <p className="ev-drawer__claim">{ev.claim}</p>
            </div>

            <div className="ev-drawer__section">
              <h3>Verification detail</h3>
              <p>{ev.detail}</p>
            </div>

            <div className="ev-drawer__section">
              <h3>Authoritative source</h3>
              <p className="ev-drawer__source">{ev.source}</p>
              {sourceUrl && (
                <a className="outline-link" href={sourceUrl} target="_blank" rel="noreferrer">
                  Open source reference ↗
                </a>
              )}
            </div>

            <div className="ev-drawer__section">
              <h3>Referenced across APEX</h3>
              {usage.zones.length === 0 &&
                usage.gates.length === 0 &&
                usage.questions.length === 0 &&
                usage.journeyStages.length === 0 &&
                !usage.illustrativeScorecard && (
                  <p className="muted">Tracked in the evidence register; not directly linked to a zone or gate.</p>
                )}

              {usage.zones.length > 0 && (
                <div className="ev-drawer__group">
                  <span className="label">Campus zones (click to focus)</span>
                  <div className="ev-drawer__links">
                    {usage.zones.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        className="mini-control"
                        onClick={() => onSelectZone(z.id)}
                      >
                        {z.code} · {z.shortTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {usage.gates.length > 0 && (
                <div className="ev-drawer__group">
                  <span className="label">Pilot gates</span>
                  <ul>
                    {usage.gates.map((g) => (
                      <li key={g.id}><code>{g.id}</code> — {g.title} ({g.status.replace('-', ' ')})</li>
                    ))}
                  </ul>
                </div>
              )}

              {usage.questions.length > 0 && (
                <div className="ev-drawer__group">
                  <span className="label">Executive questions</span>
                  <ul>
                    {usage.questions.map((q) => (
                      <li key={q.id}>{q.question}</li>
                    ))}
                  </ul>
                </div>
              )}

              {usage.journeyStages.length > 0 && (
                <div className="ev-drawer__group">
                  <span className="label">Learner journey stages</span>
                  <ul>
                    {usage.journeyStages.map((s) => (
                      <li key={`${s.journeyId}-${s.stageStep}`}>
                        <strong>{s.journeyName}</strong> · Stage {String(s.stageStep).padStart(2, '0')} ({s.stageTitle})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {usage.illustrativeScorecard && (
                <div className="ev-drawer__group">
                  <span className="label">Worked demonstration exhibit</span>
                  <p className="muted">Cited by Omar Haddad illustrative faculty rehearsal scorecard (24 of 28, non-authoritative).</p>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
