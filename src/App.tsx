import { lazy, Suspense, useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
const WorldCanvas = lazy(() => import('./components/WorldCanvas').then((m) => ({ default: m.WorldCanvas })));
import { ZonePanel } from './components/ZonePanel';
import { TextFallback } from './components/TextFallback';
import { Workbench } from './components/Workbench';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { MODES } from './content/modes';
import { GATE_BASELINE } from './content/gates';
import { EVIDENCE } from './content/evidence';
import { ZONES } from './content/zones';
import { VAULT_RECEIPT } from './content/learners';
import { SCENARIOS, type CommercialInputs, type ScenarioId } from './lib/commercial';
import type { ModeId, Reality, ZoneId } from './content/types';

const VALID_MODES = new Set<ModeId>(MODES.map((m) => m.id));
const VALID_ZONES = new Set<ZoneId>(ZONES.map((z) => z.id));
const VALID_EVIDENCE = new Set<string>(EVIDENCE.map((e) => e.id));

function readInitialState(): { mode: ModeId; reality: Reality; zone: ZoneId; ev: string | null } {
  if (typeof window === 'undefined') return { mode: 'executive', reality: 'current', zone: 'arrival', ev: null };
  const params = new URLSearchParams(window.location.search);
  const rawMode = params.get('mode') as ModeId | null;
  const rawReality = params.get('reality') as Reality | null;
  const rawZone = params.get('zone') as ZoneId | null;
  const rawEv = params.get('ev');
  const reality: Reality = rawReality === 'horizon' ? 'horizon' : 'current';
  const mode: ModeId = rawMode && VALID_MODES.has(rawMode) ? rawMode : 'executive';
  let zone: ZoneId = rawZone && VALID_ZONES.has(rawZone) ? rawZone : 'arrival';
  if (reality === 'current' && zone === 'future') zone = 'arrival';
  const ev = rawEv && VALID_EVIDENCE.has(rawEv) ? rawEv : null;
  return { mode, reality, zone, ev };
}

export function App() {
  const initial = readInitialState();
  const [mode, setMode] = useState<ModeId>(initial.mode);
  const [reality, setReality] = useState<Reality>(initial.reality);
  const [activeZone, setActiveZone] = useState<ZoneId>(initial.zone);
  const [inspectedEvidence, setInspectedEvidence] = useState<string | null>(initial.ev);
  const [compactStage, setCompactStage] = useState(false);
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    params.set('mode', mode);
    params.set('reality', reality);
    params.set('zone', activeZone);
    if (inspectedEvidence) params.set('ev', inspectedEvidence);
    else params.delete('ev');
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [mode, reality, activeZone, inspectedEvidence]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const idx = Number(e.key);
      if (idx >= 1 && idx <= ZONES.length) {
        const target = ZONES[idx - 1];
        if (reality === 'current' && target.reality === 'horizon') return;
        setActiveZone(target.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reality]);

  const handleReality = (next: Reality) => {
    setReality(next);
    if (next === 'current' && activeZone === 'future') {
      setActiveZone('arrival');
    }
  };

  const handleMode = (next: ModeId) => {
    setMode(next);
    if (next === 'future' && reality === 'horizon') {
      setActiveZone('future');
    }
  };

  const handleReset = () => {
    setActiveZone('arrival');
    setResetToken((n) => n + 1);
  };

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
        mode={mode} reality={reality} reducedMotion={reducedMotion} textMode={textMode} compactStage={compactStage} quality={quality}
        onMode={handleMode} onReality={handleReality}
        onReducedMotion={() => setReducedMotion((v) => !v)}
        onTextMode={() => setTextMode((v) => !v)}
        onCompactStage={() => setCompactStage((v) => !v)}
        onQuality={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
        onReset={handleReset}
      />

      <main className={`stage${compactStage && !textMode && webglReady ? ' stage--compact' : ''}`}>
        {textMode || !webglReady ? (
          <TextFallback activeZone={activeZone} reality={reality} onSelect={setActiveZone} onInspectEvidence={setInspectedEvidence} />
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
                <p>Drag to orbit · scroll to zoom · keys 1–6 jump stations · click building or marker to open zone</p>
              </div>
              <a className="world-jump" href="#workbench">Workbench · {modeLabel} ↓</a>
            </div>
            <ZonePanel
              zoneId={activeZone}
              reality={reality}
              onSelect={setActiveZone}
              onInspectEvidence={setInspectedEvidence}
              onOpenMode={(targetMode) => {
                handleMode(targetMode);
                document.getElementById('workbench')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
              }}
            />
          </>
        )}
      </main>

      <div className="workbench" id="workbench">
        <div className="workbench__intro">
          <span className="eyebrow">Workbench · single source of truth</span>
          <p>{MODES.find((m) => m.id === mode)?.purpose}</p>
        </div>
        <Workbench
          mode={mode} reality={reality} activeZone={activeZone} inputs={inputs} scenario={scenario}
          onInputs={setInputs} onScenario={handleScenario} onSelectZone={setActiveZone} onReality={handleReality}
          onSelectMode={handleMode} onInspectEvidence={setInspectedEvidence}
        />
      </div>

      <EvidenceDrawer
        evidenceId={inspectedEvidence}
        onClose={() => setInspectedEvidence(null)}
        onSelectZone={(z) => {
          const target = ZONES.find((item) => item.id === z);
          if (target?.reality === 'horizon' && reality === 'current') setReality('horizon');
          setActiveZone(z);
          setInspectedEvidence(null);
        }}
      />

      <footer className="statusbar">
        <span>APEX · v1.0.0</span>
        <span>Pilot gates <strong>{GATE_BASELINE.verified}/{GATE_BASELINE.total}</strong> verified</span>
        <span>Evidence records <strong>{GATE_BASELINE.recordsVerified}/{GATE_BASELINE.recordsTotal}</strong> verified</span>
        <span>Vault PDFs <strong>{VAULT_RECEIPT.present}/{VAULT_RECEIPT.required}</strong> present</span>
        <span>Register states <strong>{verifiedEvidence}/{EVIDENCE.length}</strong> verified in this build</span>
        <span>Baseline {GATE_BASELINE.asOf} · production readiness not assessed</span>
      </footer>
    </div>
  );
}
