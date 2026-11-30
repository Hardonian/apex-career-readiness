# Design System & Spatial Architecture

Source implementation: [`src/styles.css`](../src/styles.css), [`src/world/scene.ts`](../src/world/scene.ts), [`src/components/CareerLifeBoard.tsx`](../src/components/CareerLifeBoard.tsx).

## 1. Visual Tokens, Dual Themes & Surface Language

- **Dark Obsidian (`[data-theme="dark"]`, default stage):** Deep obsidian/slate ground (`#0B0E12`), surface `#11161B`, ink `#E9E5DD` (`15.4:1` contrast), warm brass accent (`#E0A458`), teal verification/navigation highlights (`#4FB8B0`), sage success (`#7FB069`), and coral warning (`#E07A5F`).
- **Daylight Archival (`[data-theme="light"]`, Executive & Print):** Light paper ground (`#F5F2EB`), elevated white surface (`#FFFFFF`), dark ink `#161C22` (`14.8:1` contrast), amber accent `#9A5F16`, and clean `@media print` brief rules hiding chrome for executive handouts.
- **Horizon separation:** Future Horizon elements use a distinct cool sky-blue accent (`#7FB8D4`), dedicated badges, and dimmed/hidden visibility in `Current Reality` so exploratory concepts never inherit shipped-product styling.

## 2. 3D Campus Graphics (`src/world/scene.ts`)

- **Sky Dome & `PMREMGenerator` Reflections:** Procedural atmospheric canvas sky (`night`, `dusk`, `day` presets) mapped to a `BackSide` sphere and baked via `PMREMGenerator` into `scene.environment` for real specular reflections on glass and water.
- **Lit Pavilion Facades:** Procedural 256×256 cladding & illuminated window textures (`map` + `emissiveMap`) applied to zone shells, paired with accent light strips and point lights.
- **Landscaping & Avatar:** Central reflecting water basin with stone curb, 2-tier instanced trees, glowing pathway bollards, drifting ambient light motes, and an articulated walkable avatar crowned by a dual-layer mood-tinted Plumbob crystal.

## 3. Serpentine Career Life Map & Sims Equilibrium

- **5-Level Serpentine Map:** `L1`–`L5` bands alternate direction (`L2`, `L4` reversed on desktop) linked by SVG turn connectors that light up as levels complete, with a pulsing avatar pawn + Plumbob on the active tile.
- **Sims Equilibrium HUD:** Radial mood-tinted panel glow, 4 need meters (`Energy`, `Composure`, `Connection`, `Confidence`) with 40% / 65% threshold ticks, micro-actions, and weekly Life Spins.

## 4. Accessibility, RTL & Performance Parity

- **Bilingual EN / AR:** Full `dir="rtl"` layout mirroring on the Career Life Map and Rehearsal Studio while preserving logical serpentine direction.
- **Accessibility & Fallbacks:** Reduced-motion mode disables camera/mote/Plumbob animation; Low-graphics mode disables shadows and caps DPR at `1`; WebGL failure automatically switches to equivalent `TextFallback`.
