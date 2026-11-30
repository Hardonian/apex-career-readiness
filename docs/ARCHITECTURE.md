# Architecture

## Shape

Vite + React + TypeScript front end. Three.js is the only runtime 3D dependency. No UI framework, no CSS-in-JS, no external font or asset fetch at runtime.

```
src/content/   typed single source of truth (evidence, zones, gates, learners, rolePacks, rehearsalStudio, lifeBoard, infraDesignGtm, media, pilotPlaybook, strategy, modes, repos).
src/lib/       pure functions (commercial model, GTM & FinOps engine, Horizon CLR/WorkWorld/Real-Options engine, gate DAG, rehearsal studio engine, Career Life Board Sims engine, KPI & M1-M12 milestone evaluator, Web Audio synth, formatting). Unit tested.
src/world/     procedural island campus, batched zone geometry, sky/PMREM lighting, instanced scenery, articulated Plumbob avatar, 8-way octile A* navigation, multi-camera rig, Adaptive DRS, raycasting, DOM markers, ResizeObserver.
src/components/React shell, spatial HUD & minimap, KPI & milestone modal, six modes, InfraBlueprintPanel, GtmPlaybookPanel, HorizonLabPanel, evidence drawer, role-pack comparator, bilingual studio, CareerLifeBoard, simulator, gate board.
src/tests/     integrity, commercial, gate DAG, content-contract, infra/design/GTM, horizon derivatives, rehearsal studio, Career Life Board, spatial navigation, and engine KPI tests.
```

## Why these choices

- **One content layer.** The directive requires that modes never duplicate or contradict project information. Zones, evidence, gates, journeys, strategy and modes are defined once and filtered.
- **Procedural geometry.** No authentic GLB, texture or video asset was recoverable. Procedural forms avoid shipping borrowed or fake proprietary assets, and keep the bundle small. Authentic footage stays on the authoritative live site.
- **No live API.** No authorized Yuta API or credentials exist in the source materials. Implementing a fake one would violate the authenticity requirement.
- **Static output.** `npm run build` produces `dist/`. No server, no secrets, no tenant data.

## Two-mode reality architecture

`EvidenceState` has seven states. `CURRENT_STATES` admits verified, vendor-reported, available-unvalidated and blocked items into Current Reality. Proposed, planned and illustrative items require Future Horizon. Zone geometry and markers are hidden or dimmed when the active reality excludes them, so the future cannot be mistaken for shipped product.

## Runtime behaviour

- Picking & traversal: raycaster handles visible zone selection and click-to-walk ground waypoints with octile A* string-pulled pathfinding (`src/world/navigation.ts`); markers are real focusable buttons; hidden Horizon zones (`Z-06`) also hide their radial walkway, strip, point light, and nav colliders in Current Reality.
- Controls & HUD: `WASD`/arrows, Gamepad API, touch pinch-to-zoom, and `[E]`/`Enter` proximity interaction; `WorldHud` exposes Orbit/Follow/Tour camera modes, Night/Dusk/Day lighting, clickable 112px SVG minimap, interactive Career Life Board pill, and 2Hz telemetry; `KpiMilestoneModal` displays live engine budgets vs engineering milestones (`M1`–`M6`) with zero conflation against pilot gates.
- Adaptive DRS & power hygiene: frame-time moving average dynamically scales renderer DPR to sustain target frame pacing, while `document.hidden` pauses the animation loop; Web Audio procedural synthesis (`src/lib/sound.ts`) starts muted and requires explicit user opt-in.
- Keyboard & deep-links: keys `1`–`6` jump stations; `?mode=...&reality=...&zone=...&ev=...` URL parameters stay synchronized via `history.replaceState`.
- Reduced motion disables interpolation, idle rotation, and active walkway pulse; graphics toggle disables shadows and caps DPR at 1; `Compact stage` toggles stage height so the workbench stays above the fold.
- WebGL creation is caught; failure switches to the equivalent text view. Text mode is always user-selectable and filters by `isCurrent` identically to 3D mode.
- Core interaction is keyboard operable; a skip link targets the workbench.

## Cross-repo evidence receipt architecture

Source PDFs (`DOC-01`–`DOC-06`) live exclusively in the private companion repository `Hardonian/apex-readiness-evidence`. `scripts/sync-evidence-receipt.mjs` validates an incoming `verification.json` against a strict key allowlist (rejecting any text or learner PII fields) and writes `src/content/vaultVerification.json`, which drives `DOCUMENTS` and `VAULT_RECEIPT` in `src/content/learners.ts`.

## Deployment and rollback

```bash
npm ci
npm test
npm run typecheck
npm run build
# serve dist/ with any static host; relative base is configured
```

This repository is new; the recoverable baseline is the live site and the evidence snapshot below. After the first commit, rollback is `git revert <sha>` on the published commit. No environment-specific config or secret is required.
