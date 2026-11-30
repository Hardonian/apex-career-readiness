import { useEffect } from 'react';
import {
  DEV_MILESTONES,
  KPI_TARGETS,
  evaluateTelemetryKpis,
  type EngineTelemetry,
} from '../lib/kpis';
import { GATE_BASELINE } from '../content/gates';
import { MODES } from '../content/modes';
import type { ModeId, ZoneId } from '../content/types';

interface Props {
  open: boolean;
  telemetry: EngineTelemetry | null;
  visitedZones: ZoneId[];
  visitedModes: ModeId[];
  showTelemetry: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  quality: 'high' | 'low';
  onToggleTelemetry: () => void;
  onResetExploration: () => void;
  onClose: () => void;
}

export function KpiMilestoneModal({
  open,
  telemetry,
  visitedZones,
  visitedModes,
  showTelemetry,
  soundEnabled,
  reducedMotion,
  quality,
  onToggleTelemetry,
  onResetExploration,
  onClose,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const kpis = telemetry ? evaluateTelemetryKpis(telemetry) : [];

  return (
    <div
      className="ev-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="ev-drawer kpi-modal" role="dialog" aria-modal="true" aria-labelledby="kpi-modal-title">
        <div className="ev-drawer__head">
          <div>
            <span className="eyebrow">Simulation engineering telemetry &amp; roadmap</span>
            <h2 id="kpi-modal-title">Engine KPIs &amp; Dev Milestones</h2>
          </div>
          <button type="button" className="mini-control" onClick={onClose}>Close (Esc)</button>
        </div>

        <div className="notice">
          <strong>Boundary rule:</strong> These are software &amp; 3D simulation engineering milestones (<code>M1</code>–<code>M12</code>).
          They do <strong>not</strong> promote HCT institutional pilot gates ({GATE_BASELINE.verified}/{GATE_BASELINE.total} verified).
        </div>

        <div className="ev-drawer__section">
          <div className="kpi-head-row">
            <h3>Live 3D Engine KPIs</h3>
            <button type="button" className={`mini-control${showTelemetry ? ' is-active' : ''}`} onClick={onToggleTelemetry}>
              HUD overlay {showTelemetry ? 'on' : 'off'}
            </button>
          </div>
          {!telemetry ? (
            <p className="muted">Switch out of Text mode to inspect live WebGL frame cadence, draw calls, and geometry budgets.</p>
          ) : (
            <div className="kpi-grid">
              {kpis.map((row) => (
                <div key={row.id} className={`kpi-card kpi-card--${row.grade}`}>
                  <span>{row.label}</span>
                  <strong>{row.actual}</strong>
                  <small>{row.target}</small>
                </div>
              ))}
              <div className="kpi-card">
                <span>Active rig &amp; input</span>
                <strong>{telemetry.cameraMode} · {telemetry.lighting}</strong>
                <small>Input: {telemetry.activeInput} · DPR {telemetry.pixelRatio}</small>
              </div>
              <div className="kpi-card">
                <span>Runtime toggles</span>
                <strong>{quality} gfx · {soundEnabled ? 'audio on' : 'muted'}</strong>
                <small>{reducedMotion ? 'Reduced motion active' : 'Full motion active'} · Bundle target ≤ {KPI_TARGETS.initialJsGzipBudgetKb} kB gz</small>
              </div>
            </div>
          )}
        </div>

        <div className="ev-drawer__section">
          <div className="kpi-head-row">
            <h3>Session Exploration Progress</h3>
            <button type="button" className="mini-control" onClick={onResetExploration}>Reset progress</button>
          </div>
          <div className="kpi-grid">
            <div className="kpi-card">
              <span>Campus stations visited</span>
              <strong>{visitedZones.length} / 6</strong>
              <small>Walk with WASD, click ground, or press 1–6</small>
            </div>
            <div className="kpi-card">
              <span>Workbench modes explored</span>
              <strong>{visitedModes.length} / {MODES.length}</strong>
              <small>Executive, Demo, Explore, Technical, Learner, Horizon</small>
            </div>
          </div>
        </div>

        <div className="ev-drawer__section">
          <h3>Development Milestones (M1–M12)</h3>
          <ol className="milestone-list">
            {DEV_MILESTONES.map((m) => (
              <li key={m.id} className="milestone-card">
                <div className="milestone-card__head">
                  <span className="gate__id">{m.id}</span>
                  <strong>{m.title}</strong>
                  <span className="nature nature--operational">{m.status}</span>
                </div>
                <p>{m.deliverables}</p>
                <small>Verified by: <code>{m.verification}</code></small>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
