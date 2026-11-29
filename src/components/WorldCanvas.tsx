import { useEffect, useRef } from 'react';
import { createWorld, type Quality, type WorldHandle } from '../world/scene';
import type { Reality, ZoneId } from '../content/types';

interface Props {
  activeZone: ZoneId;
  reality: Reality;
  reducedMotion: boolean;
  quality: Quality;
  onSelect: (id: ZoneId) => void;
  onReady: (ok: boolean) => void;
  resetToken: number;
}

export function WorldCanvas({ activeZone, reality, reducedMotion, quality, onSelect, onReady, resetToken }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<WorldHandle | null>(null);
  const selectRef = useRef(onSelect);
  const readyRef = useRef(onReady);
  const firstZoneSync = useRef(true);
  selectRef.current = onSelect;
  readyRef.current = onReady;

  useEffect(() => {
    if (!hostRef.current) return;
    const handle = createWorld(hostRef.current, {
      onSelect: (id) => selectRef.current(id),
      reducedMotion,
      quality,
      reality,
      activeZone,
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
  useEffect(() => { if (resetToken > 0) worldRef.current?.resetView(); }, [resetToken]);

  return <div className="world" ref={hostRef} aria-label="Interactive campus map. Use the zone list for equivalent keyboard navigation." />;
}
