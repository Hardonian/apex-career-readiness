import { useEffect, useRef } from 'react';
import { createWorld, type Quality, type WorldHandle } from '../world/scene';
import type { Reality, ZoneId } from '../content/types';
import type { AvatarPersona, CameraMode, EngineTelemetry, LightingPreset } from '../lib/kpis';

interface Props {
  activeZone: ZoneId;
  reality: Reality;
  reducedMotion: boolean;
  quality: Quality;
  cameraMode: CameraMode;
  lighting: LightingPreset;
  avatar: AvatarPersona;
  moodColor?: string;
  coatColor?: string;
  onSelect: (id: ZoneId) => void;
  onArriveZone: (id: ZoneId) => void;
  onInteractZone: (id: ZoneId) => void;
  onStepSound: () => void;
  onTelemetry: (t: EngineTelemetry) => void;
  onReady: (ok: boolean) => void;
  resetToken: number;
}

export function WorldCanvas({
  activeZone,
  reality,
  reducedMotion,
  quality,
  cameraMode,
  lighting,
  avatar,
  moodColor,
  coatColor,
  onSelect,
  onArriveZone,
  onInteractZone,
  onStepSound,
  onTelemetry,
  onReady,
  resetToken,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<WorldHandle | null>(null);
  const selectRef = useRef(onSelect);
  const arriveRef = useRef(onArriveZone);
  const interactRef = useRef(onInteractZone);
  const stepRef = useRef(onStepSound);
  const telemetryRef = useRef(onTelemetry);
  const readyRef = useRef(onReady);
  const firstZoneSync = useRef(true);

  selectRef.current = onSelect;
  arriveRef.current = onArriveZone;
  interactRef.current = onInteractZone;
  stepRef.current = onStepSound;
  telemetryRef.current = onTelemetry;
  readyRef.current = onReady;

  useEffect(() => {
    if (!hostRef.current) return;
    const handle = createWorld(hostRef.current, {
      onSelect: (id) => selectRef.current(id),
      onArriveZone: (id) => arriveRef.current(id),
      onInteractZone: (id) => interactRef.current(id),
      onStepSound: () => stepRef.current(),
      onTelemetry: (t) => telemetryRef.current(t),
      reducedMotion,
      quality,
      reality,
      activeZone,
      cameraMode,
      lighting,
      avatar,
    });
    worldRef.current = handle;
    readyRef.current(Boolean(handle));
    return () => { handle?.dispose(); worldRef.current = null; };
    // Scene is created once; subsequent props are applied through the handle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // The scene is created with a wide establishing view. Skip the mount sync so
    // the first frame does not zoom into the default zone.
    if (firstZoneSync.current) { firstZoneSync.current = false; return; }
    worldRef.current?.setActiveZone(activeZone);
  }, [activeZone]);
  useEffect(() => { worldRef.current?.setReality(reality); }, [reality]);
  useEffect(() => { worldRef.current?.setReducedMotion(reducedMotion); }, [reducedMotion]);
  useEffect(() => { worldRef.current?.setQuality(quality); }, [quality]);
  useEffect(() => { worldRef.current?.setCameraMode(cameraMode); }, [cameraMode]);
  useEffect(() => { worldRef.current?.setLighting(lighting); }, [lighting]);
  useEffect(() => { worldRef.current?.setAvatarPersona(avatar); }, [avatar]);
  useEffect(() => {
    worldRef.current?.setAvatarAppearance(avatar, moodColor, coatColor);
  }, [avatar, moodColor, coatColor]);
  useEffect(() => { if (resetToken > 0) worldRef.current?.resetView(); }, [resetToken]);

  return <div className="world" ref={hostRef} aria-label="Interactive 3D campus. Use WASD, click to walk, keys 1–6, or the zone panel for equivalent navigation." />;
}
