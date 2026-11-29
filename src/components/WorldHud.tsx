import { ZONES } from '../content/zones';
import type { Reality, ZoneId } from '../content/types';
import type { AvatarPersona, BoardHudSummary, CameraMode, EngineTelemetry, LightingPreset } from '../lib/kpis';
import { CAMPUS_RADIUS, visibleZonesForReality } from '../world/navigation';

interface Props {
  activeZone: ZoneId;
  reality: Reality;
  cameraMode: CameraMode;
  lighting: LightingPreset;
  avatar: AvatarPersona;
  visitedZones: ZoneId[];
  showTelemetry: boolean;
  telemetry: EngineTelemetry | null;
  boardHud?: BoardHudSummary;
  onCameraMode: (m: CameraMode) => void;
  onLighting: (l: LightingPreset) => void;
  onAvatar: (a: AvatarPersona) => void;
  onSelectZone: (id: ZoneId) => void;
  onInteractZone: (id: ZoneId) => void;
  onOpenLifeBoard?: () => void;
}

export function WorldHud({
  activeZone,
  reality,
  cameraMode,
  lighting,
  avatar,
  visitedZones,
  showTelemetry,
  telemetry,
  boardHud,
  onCameraMode,
  onLighting,
  onAvatar,
  onSelectZone,
  onInteractZone,
  onOpenLifeBoard,
}: Props) {
  const visibleZones = visibleZonesForReality(reality);
  const nearZoneObj = telemetry?.nearZone ? ZONES.find((z) => z.id === telemetry.nearZone) : null;
  const ax = telemetry?.avatarPos[0] ?? -10.5;
  const az = telemetry?.avatarPos[1] ?? -8.2;
  const headingDeg = telemetry ? (telemetry.avatarHeading * 180) / Math.PI : 0;

  return (
    <div className="world-hud">
      <div className="world-hud__rig" role="toolbar" aria-label="Simulation camera, avatar, and lighting">
        <div className="hud-group" role="group" aria-label="Camera mode">
          {([
            ['orbit', 'Orbit'],
            ['follow', 'Follow'],
            ['cinematic', 'Tour'],
          ] as [CameraMode, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={cameraMode === id ? 'is-active' : ''}
              onClick={() => onCameraMode(id)}
              aria-pressed={cameraMode === id}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="hud-group" role="group" aria-label="Avatar persona">
          {([
            ['omar', 'Omar'],
            ['marian', 'Marian'],
          ] as [AvatarPersona, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={avatar === id ? 'is-active' : ''}
              onClick={() => onAvatar(id)}
              aria-pressed={avatar === id}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="hud-group" role="group" aria-label="Lighting preset">
          {([
            ['night', 'Night'],
            ['dusk', 'Dusk'],
            ['day', 'Day'],
          ] as [LightingPreset, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={lighting === id ? 'is-active' : ''}
              onClick={() => onLighting(id)}
              aria-pressed={lighting === id}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {boardHud && onOpenLifeBoard && (
        <button
          type="button"
          className="hud-life-pill"
          onClick={onOpenLifeBoard}
          title="Open Career Life Board & Sims Co-op in Workbench"
        >
          <span className="plumbob-diamond" style={{ backgroundColor: boardHud.moodColorHex }} />
          <span>Lv {boardHud.currentLevel}/5</span>
          <span>· {boardHud.focusHours}h</span>
          <span>· {boardHud.stipend} {boardHud.currency}</span>
          <span>· {boardHud.moodLabelEn}</span>
        </button>
      )}

      <div className="world-minimap" aria-label="Interactive campus minimap">
        <svg viewBox="-50 -50 100 100" role="img" aria-label="Campus island map with clickable station nodes">
          <circle cx="0" cy="0" r={CAMPUS_RADIUS} className="minimap-island" />
          <circle cx="0" cy="0" r="26" className="minimap-plaza" />
          <circle cx="0" cy="0" r="3.2" className="minimap-monument" />
          {visibleZones.map((z) => (
            <line key={`line-${z.id}`} x1="0" y1="0" x2={z.position[0]} y2={z.position[1]} className="minimap-road" />
          ))}
          {visibleZones.map((z) => {
            const isActive = z.id === activeZone;
            const visited = visitedZones.includes(z.id);
            return (
              <g
                key={z.id}
                className={`minimap-node${isActive ? ' is-active' : ''}${visited ? ' is-visited' : ''}`}
                onClick={() => onSelectZone(z.id)}
              >
                <title>{`${z.code} · ${z.station} (click to walk here)`}</title>
                <circle cx={z.position[0]} cy={z.position[1]} r={isActive ? 4.4 : 3.2} fill={z.accent} />
                <text x={z.position[0]} y={z.position[1] - 5.4} textAnchor="middle">{z.index}</text>
              </g>
            );
          })}
          <g transform={`translate(${ax}, ${az}) rotate(${-headingDeg})`}>
            <polygon points="0,-3.6 2.4,2.8 0,1.4 -2.4,2.8" className="minimap-avatar" />
          </g>
        </svg>
        <span className="minimap-label">Walkable · {visitedZones.length}/{visibleZones.length} visited</span>
      </div>

      {nearZoneObj && (
        <button
          type="button"
          className="world-prompt"
          onClick={() => onInteractZone(nearZoneObj.id)}
        >
          <span>At {nearZoneObj.code} · {nearZoneObj.station}</span>
          <strong>Press [E] or click to open Workbench ↓</strong>
        </button>
      )}

      {showTelemetry && telemetry && (
        <div className="world-telemetry" aria-live="off">
          <span><strong>{telemetry.fps}</strong> FPS</span>
          <span>{telemetry.frameTimeMs} ms (p99 {telemetry.p99FrameMs} ms)</span>
          <span>{telemetry.drawCalls} draws</span>
          <span>{(telemetry.triangles / 1000).toFixed(1)}k tris</span>
          <span>DPR {telemetry.pixelRatio}</span>
          <span>{telemetry.activeInput}</span>
        </div>
      )}
    </div>
  );
}
