import { MODES } from '../content/modes';
import type { ModeId, Reality } from '../content/types';

interface Props {
  mode: ModeId;
  reality: Reality;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  textMode: boolean;
  compactStage: boolean;
  soundEnabled: boolean;
  quality: 'high' | 'low';
  onMode: (m: ModeId) => void;
  onReality: (r: Reality) => void;
  onToggleTheme: () => void;
  onReducedMotion: () => void;
  onTextMode: () => void;
  onCompactStage: () => void;
  onSoundToggle: () => void;
  onQuality: () => void;
  onPrint: () => void;
  onReset: () => void;
  onOpenKpis: () => void;
}

export function TopBar(p: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">APX</span>
        <span className="brand__text">
          <strong>APEX</strong>
          <small>Career readiness intelligence environment</small>
        </span>
        <span className="brand__context">HCT × Ametros × McGraw Hill</span>
      </div>

      <nav className="modes" aria-label="Presentation mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-tab${p.mode === m.id ? ' is-active' : ''}`}
            aria-current={p.mode === m.id ? 'page' : undefined}
            title={m.purpose}
            onClick={() => p.onMode(m.id)}
          >
            <span className="mode-tab__code">{m.code}</span>{m.label}
          </button>
        ))}
      </nav>

      <div className="controls">
        <div className="reality-switch" role="group" aria-label="Reality mode">
          <button className={p.reality === 'current' ? 'is-active' : ''} onClick={() => p.onReality('current')}>Current reality</button>
          <button className={p.reality === 'horizon' ? 'is-active is-horizon' : ''} onClick={() => p.onReality('horizon')}>Future horizon</button>
        </div>
        <div className="control-row">
          <button className="mini-control" onClick={p.onReducedMotion} aria-pressed={p.reducedMotion}>Motion {p.reducedMotion ? 'off' : 'on'}</button>
          <button className="mini-control" onClick={p.onQuality}>Graphics {p.quality === 'high' ? 'high' : 'low'}</button>
          <button
            className={`mini-control${p.compactStage ? ' is-active' : ''}`}
            onClick={p.onCompactStage}
            disabled={p.textMode}
            aria-pressed={p.compactStage}
            title={p.textMode ? 'Available in 3D campus view' : 'Toggle compact 3D stage height so the workbench stays above the fold'}
          >
            {p.compactStage ? 'Full stage' : 'Compact stage'}
          </button>
          <button className={`mini-control${p.textMode ? ' is-active' : ''}`} onClick={p.onTextMode} aria-pressed={p.textMode}>Text mode</button>
          <button className={`mini-control${p.soundEnabled ? ' is-active' : ''}`} onClick={p.onSoundToggle} aria-pressed={p.soundEnabled}>
            Sound {p.soundEnabled ? 'on' : 'off'}
          </button>
          <button className={`mini-control${p.theme === 'light' ? ' is-active' : ''}`} onClick={p.onToggleTheme} aria-pressed={p.theme === 'light'}>
            Theme {p.theme === 'light' ? 'light' : 'dark'}
          </button>
          <button className="mini-control" onClick={p.onPrint}>Print brief</button>
          <button className="mini-control" onClick={p.onOpenKpis}>KPIs &amp; Milestones</button>
          <button className="mini-control" onClick={p.onReset}>Reset view</button>
        </div>
      </div>
    </header>
  );
}
