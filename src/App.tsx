import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
const WorldCanvas = lazy(() => import('./components/WorldCanvas').then((m) => ({ default: m.WorldCanvas })));
import { ZonePanel } from './components/ZonePanel';
import { TextFallback } from './components/TextFallback';
import { Workbench } from './components/Workbench';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { WorldHud } from './components/WorldHud';
import { KpiMilestoneModal } from './components/KpiMilestoneModal';
import { MODES } from './content/modes';
import { GATE_BASELINE } from './content/gates';
import { EVIDENCE } from './content/evidence';
import { ZONES } from './content/zones';
import { VAULT_RECEIPT } from './content/learners';
import { SCENARIOS, type CommercialInputs, type ScenarioId } from './lib/commercial';
import { SoundController } from './lib/sound';
import {
  defaultBoardHudSummary,
  type AvatarPersona,
  type BoardHudSummary,
  type CameraMode,
  type EngineTelemetry,
  type LightingPreset,
} from './lib/kpis';
import type { ModeId, Reality, ZoneId } from './content/types';

const VALID_MODES = new Set<ModeId>(MODES.map((m) => m.id));
const VALID_ZONES = new Set<ZoneId>(ZONES.map((z) => z.id));
const VALID_EVIDENCE = new Set<string>(EVIDENCE.map((e) => e.id));

const ZONE_TO_MODE: Record<ZoneId, ModeId> = {
  arrival: 'executive',
  learner: 'learner',
  'yuta-lab': 'demo',
  workplace: 'learner',
  enterprise: 'executive',
  future: 'future',
};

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
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [lighting, setLighting] = useState<LightingPreset>('night');
  const [avatar, setAvatar] = useState<AvatarPersona>('omar');
  const [boardHud, setBoardHud] = useState<BoardHudSummary>(() => defaultBoardHudSummary('omar'));
  const [openBoardToken, setOpenBoardToken] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [kpiModalOpen, setKpiModalOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<EngineTelemetry | null>(null);
  const [visitedZones, setVisitedZones] = useState<ZoneId[]>([initial.zone]);
  const [visitedModes, setVisitedModes] = useState<ModeId[]>([initial.mode]);
  const soundRef = useRef<SoundController | null>(null);
  if (!soundRef.current) soundRef.current = new SoundController();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [quality, setQuality] = useState<'high' | 'low'>('high');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [textMode, setTextMode] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [scenario, setScenario] = useState<ScenarioId>('base');
  const [inputs, setInputs] = useState<CommercialInputs>({ ...SCENARIOS.base });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      soundRef.current?.dispose();
    };
  }, []);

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

  const markVisitedZone = (z: ZoneId) => {
    setVisitedZones((prev) => (prev.includes(z) ? prev : [...prev, z]));
  };

  const handleSelectZone = (z: ZoneId) => {
    setActiveZone(z);
    markVisitedZone(z);
    soundRef.current?.playClick();
  };

  const handleArriveZone = (z: ZoneId) => {
    setVisitedZones((prev) => {
      if (!prev.includes(z)) soundRef.current?.playArrive();
      return prev.includes(z) ? prev : [...prev, z];
    });
  };

  const handleInteractZone = (z: ZoneId) => {
    handleSelectZone(z);
    const targetMode = ZONE_TO_MODE[z];
    handleMode(targetMode);
    document.getElementById('workbench')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleReality = (next: Reality) => {
    setReality(next);
    soundRef.current?.playModeSwitch();
    if (next === 'current' && activeZone === 'future') {
      setActiveZone('arrival');
    }
  };

  const handleMode = (next: ModeId) => {
    setMode(next);
    setVisitedModes((prev) => (prev.includes(next) ? prev : [...prev, next]));
    soundRef.current?.playModeSwitch();
    if (next === 'future' && reality === 'horizon') {
      setActiveZone('future');
    }
  };

  const handleReset = () => {
    setActiveZone('arrival');
    setCameraMode('orbit');
    setResetToken((n) => n + 1);
    soundRef.current?.playClick();
  };

  const handleSoundToggle = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundRef.current?.setEnabled(next);
  };

  const handleScenario = (s: ScenarioId) => {
    setScenario(s);
    setInputs({ ...SCENARIOS[s] });
  };

  const handleAvatarChange = (next: AvatarPersona) => {
    setAvatar(next);
    setBoardHud((prev) => (prev.persona === next ? prev : defaultBoardHudSummary(next)));
    soundRef.current?.playClick();
  };

  const handleOpenLifeBoard = () => {
    handleMode('learner');
    setOpenBoardToken((n) => n + 1);
    window.setTimeout(() => {
      document.getElementById('workbench')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }, 40);
  };

  const modeLabel = MODES.find((m) => m.id === mode)?.label ?? '';
  const verifiedEvidence = EVIDENCE.filter((e) => e.state === 'verified').length;

  return (
    <div className={`app${reality === 'horizon' ? ' app--horizon' : ''}`}>
      <a className="skip-link" href="#workbench">Skip to content</a>
      <TopBar
        mode={mode} reality={reality} theme={theme} reducedMotion={reducedMotion} textMode={textMode} compactStage={compactStage} soundEnabled={soundEnabled} quality={quality}
        onMode={handleMode} onReality={handleReality}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onReducedMotion={() => setReducedMotion((v) => !v)}
        onTextMode={() => setTextMode((v) => !v)}
        onCompactStage={() => setCompactStage((v) => !v)}
        onSoundToggle={handleSoundToggle}
        onQuality={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
        onPrint={() => window.print()}
        onReset={handleReset}
        onOpenKpis={() => setKpiModalOpen(true)}
      />

      <main className={`stage${compactStage && !textMode && webglReady ? ' stage--compact' : ''}`}>
        {textMode || !webglReady ? (
          <TextFallback activeZone={activeZone} reality={reality} onSelect={handleSelectZone} onInspectEvidence={setInspectedEvidence} />
        ) : (
          <>
            <div className="stage__world" data-lighting={lighting}>
              <Suspense fallback={<div className="world-loading">Preparing campus view…</div>}>
                <WorldCanvas
                  activeZone={activeZone} reality={reality} reducedMotion={reducedMotion} quality={quality}
                  cameraMode={cameraMode} lighting={lighting} avatar={avatar}
                  moodColor={boardHud.moodColorHex} coatColor={boardHud.coatHex}
                  onSelect={handleSelectZone} onArriveZone={handleArriveZone} onInteractZone={handleInteractZone}
                  onStepSound={() => soundRef.current?.playStep()} onTelemetry={setTelemetry}
                  onReady={setWebglReady} resetToken={resetToken}
                />
              </Suspense>
              <WorldHud
                activeZone={activeZone} reality={reality} cameraMode={cameraMode} lighting={lighting} avatar={avatar}
                visitedZones={visitedZones} showTelemetry={showTelemetry} telemetry={telemetry}
                boardHud={boardHud}
                onCameraMode={setCameraMode} onLighting={setLighting} onAvatar={handleAvatarChange}
                onSelectZone={handleSelectZone} onInteractZone={handleInteractZone}
                onOpenLifeBoard={handleOpenLifeBoard}
              />
              <div className="world-caption">
                <span className="eyebrow">Campus · {modeLabel}</span>
                <p>WASD or click ground to walk · drag to orbit · keys 1–6 jump stations · [E] enters station</p>
              </div>
              <a className="world-jump" href="#workbench">Workbench · {modeLabel} ↓</a>
            </div>
            <ZonePanel
              zoneId={activeZone}
              reality={reality}
              onSelect={handleSelectZone}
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
          onInputs={setInputs} onScenario={handleScenario} onSelectZone={handleSelectZone} onReality={handleReality}
          onSelectMode={handleMode} onInspectEvidence={setInspectedEvidence}
          theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          persona={avatar} openBoardToken={openBoardToken}
          onPersonaChange={handleAvatarChange}
          onSyncHud={setBoardHud}
          onChoiceSound={() => soundRef.current?.playCardChoice()}
          onLevelUpSound={() => soundRef.current?.playLevelUp()}
        />
      </div>

      <EvidenceDrawer
        evidenceId={inspectedEvidence}
        onClose={() => setInspectedEvidence(null)}
        onSelectZone={(z) => {
          const target = ZONES.find((item) => item.id === z);
          if (target?.reality === 'horizon' && reality === 'current') setReality('horizon');
          handleSelectZone(z);
          setInspectedEvidence(null);
        }}
      />

      <KpiMilestoneModal
        open={kpiModalOpen}
        telemetry={telemetry}
        visitedZones={visitedZones}
        visitedModes={visitedModes}
        showTelemetry={showTelemetry}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        quality={quality}
        onToggleTelemetry={() => setShowTelemetry((v) => !v)}
        onResetExploration={() => {
          setVisitedZones([activeZone]);
          setVisitedModes([mode]);
        }}
        onClose={() => setKpiModalOpen(false)}
      />

      <footer className="statusbar">
        <span>APEX · v1.3.0</span>
        <span>Pilot gates <strong>{GATE_BASELINE.verified}/{GATE_BASELINE.total}</strong> verified</span>
        <span>Evidence records <strong>{GATE_BASELINE.recordsVerified}/{GATE_BASELINE.recordsTotal}</strong> verified</span>
        <span>Vault PDFs <strong>{VAULT_RECEIPT.present}/{VAULT_RECEIPT.required}</strong> present</span>
        <span>Visited <strong>{visitedZones.length}/6</strong> stations</span>
        {telemetry && !textMode && <span>Engine <strong>{telemetry.fps} FPS</strong> · {telemetry.drawCalls} draws</span>}
        <span>Register states <strong>{verifiedEvidence}/{EVIDENCE.length}</strong> verified in this build</span>
        <span>Baseline {GATE_BASELINE.asOf} · production readiness not assessed</span>
      </footer>
    </div>
  );
}
