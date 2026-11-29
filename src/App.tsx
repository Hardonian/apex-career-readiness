import { lazy, Suspense, useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
const WorldCanvas = lazy(() => import('./components/WorldCanvas').then((m) => ({ default: m.WorldCanvas })));
import { ZonePanel } from './components/ZonePanel';
import { TextFallback } from './components/TextFallback';
import { Workbench } from './components/Workbench';
import { MODES } from './content/modes';
import { GATE_BASELINE } from './content/gates';
import { EVIDENCE } from './content/evidence';
import { SCENARIOS, type CommercialInputs, type ScenarioId } from './lib/commercial';
import type { ModeId, Reality, ZoneId } from './content/types';

export function App() {
  const [mode, setMode] = useState<ModeId>('executive');
  const [reality, setReality] = useState<Reality>('current');
  const [activeZone, setActiveZone] = useState<ZoneId>('arrival');
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [quality, setQuality] = useState<'high' | 'low'>('high');
  const [textMode, setTextMode] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [scenario, setScenario] = useState<ScenarioId>('base');
  const [inputs, setInputs] = useState<CommercialInputs>({ ...SCENARIOS.base });

  useEffect(() => {
    if (!webglReady) setTextMode(true);
  }, [webglReady]);

  const handleScenario = (s: ScenarioId) => {
    setScenario(s);
    setInputs({ ...SCENARIOS[s] });
  };

  const modeLabel = MODES.find((m) => m.id === mode)?.label ?? '';
  const verifiedEvidence = EVIDENCE.filter((e) => e.state === 'verified').length;

  return (
    <div className={`app${reality === 'horizon' ? ' app--horizon' : ''}`}>
      <a className="skip-link" href="#workbench">Skip to content</a>
      <TopBar
        mode={mode} reality={reality} reducedMotion={reducedMotion} textMode={textMode} quality={quality}
        onMode={setMode} onReality={setReality}
        onReducedMotion={() => setReducedMotion((v) => !v)}
        onTextMode={() => setTextMode((v) => !v)}
        onQuality={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
        onReset={() => setResetToken((n) => n + 1)}
      />

      <main className="stage">
        {textMode || !webglReady ? (
          <TextFallback reality={reality} onSelect={setActiveZone} />
        ) : (
          <>
            <div className="stage__world">
              <Suspense fallback={<div className="world-loading">Preparing campus view…</div>}>
                <WorldCanvas
                  activeZone={activeZone} reality={reality} reducedMotion={reducedMotion} quality={quality}
                  onSelect={setActiveZone} onReady={setWebglReady} resetToken={resetToken}
                />
              </Suspense>
              <div className="world-caption">
                <span className="eyebrow">Campus · {modeLabel}</span>
                <p>Drag to orbit · scroll to zoom · arrow keys rotate · click a marker to open a zone</p>
              </div>
            </div>
            <ZonePanel zoneId={activeZone} reality={reality} onSelect={setActiveZone} />
          </>
        )}
      </main>

      <div className="workbench" id="workbench">
        <div className="workbench__intro">
          <span className="eyebrow">Workbench · single source of truth</span>
          <p>{MODES.find((m) => m.id === mode)?.purpose}</p>
        </div>
        <Workbench
          mode={mode} reality={reality} inputs={inputs} scenario={scenario}
          onInputs={setInputs} onScenario={handleScenario}
        />
      </div>

      <footer className="statusbar">
        <span>APEX · v0.1.0</span>
        <span>Pilot gates <strong>{GATE_BASELINE.verified}/{GATE_BASELINE.total}</strong> verified</span>
        <span>Evidence records <strong>{GATE_BASELINE.recordsVerified}/{GATE_BASELINE.recordsTotal}</strong> verified</span>
        <span>Register states <strong>{verifiedEvidence}/{EVIDENCE.length}</strong> verified in this build</span>
        <span>Baseline {GATE_BASELINE.asOf} · production readiness not assessed</span>
      </footer>
    </div>
  );
}
