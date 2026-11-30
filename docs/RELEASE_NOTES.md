# Release notes

## v1.5.0 — full alignment with advanced `hct-ametros-fieldwork` ecosystem (`M13`)

Synchronizes `apex-career-readiness` end-to-end with the advanced mirror, GitHub Pages publication, go-live runbook, and security/indexing controls shipped in `Hardonian/hct-ametros-fieldwork` (`69b4bd1`), while preserving `0 / 9` HCT institutional pilot gates verbatim:

- **Security & Crawler-Indexing Parity (`SECURITY.md`, `index.html`, `public/robots.txt`, `src/content/infraDesignGtm.ts`)**: Added `<meta name="robots" content="noindex,nofollow" />`, switched `public/robots.txt` to `Disallow: /` (matching `vercel.json` and Fieldwork), authored root `SECURITY.md`, and updated the Static Live environment spec for dual GitHub Pages + Vercel hosting.
- **Zero-404 Fieldwork Pages & Media Shard Alignment (`src/content/media.ts`, `Workbench.tsx`, `ZonePanel.tsx`, `LearnerJourneys.tsx`, `RolePackReader.tsx`)**: Added full 64-char SHA-256 digests, byte sizes, chapter tracks (`omar-chapters.vtt`, `archive-chapters.vtt`), `publishedDocUrl()`, and `FIELDWORK_PAGES_URLS` so every Film Room card, zone drawer, and role-pack document links directly to both the live host and the zero-404 Fieldwork Pages mirror.
- **Technical Go-Live & Crosswalk Parity (`src/content/repos.ts`, `src/content/evidence.ts`, `docs/GO_LIVE_READINESS.md`, `docs/REPO-MAP.md`, `docs/KNOWN_LIMITATIONS.md`)**: Mirrored `TECHNICAL_READINESS_SURFACES`, `DOCUMENT_CROSSWALK` (`DOC-01`–`DOC-06` vs fictional `omar-*`/`marian-*` exhibits), and `PERSONA_CROSSWALK` (`Omar Haddad` / `Marian Mansour` / `Mariam & Ahmed`) into Technical mode and `apex-content.json`, synced `EV-008`/`EV-015`/`EV-016`–`EV-020`, resolved stale deployment documentation, and strengthened `scripts/check-interconnect.py` + Vitest assertions (`M13`).

## v1.4.0 — long-term horizon strategy & executable derivative sandboxes (`M10`–`M12`)

Turns the `H1`–`H3` strategic roadmap into interactive, unit-tested derivative sandboxes lazy-loaded in `06 Future horizon` mode while preserving `0 / 9` HCT institutional pilot gates verbatim:

- **`M10` Portable CLR 2.0 Competency Wallet & SHA-256 Tamper Verifier (`src/lib/horizonDerivatives.ts`, `HorizonLabPanel.tsx`)**: Mints illustrative W3C/CLR 2.0 JSON-LD specimens directly from `STUDIO_PERSONAS`, fails closed on `IE`-rated domains (automatically excluding Marian's unverified domain), attaches optional zero-PII supervisor hashes, computes synchronous FIPS 180-4 SHA-256 digests, and proves live tamper detection.
- **`M11` Stateful WorkWorld Operational Sandbox**: Models multi-table ledger reconciliation (`Omar` partner counts) and queue exception escalation (`Marian` Dubai dispatch) across 4 operational invariants rather than conversational style alone.
- **`M12` Staged Gate Real-Options & Workforce Skill-Gap Intelligence**: Prices `G-09` gate optionality (`killSwitchOptionValueUsd`) against blind multi-year lock-in, tracks template-reuse cost curves, visualizes k-anonymous (`k ≥ 25`) regional 7-domain skill gaps, and exports `.md` / `.csv` / `.clr.json` artifacts.

## v1.3.0 — complete infrastructure blueprint, dual-theme design system & end-to-end GTM playbook (`M7`–`M9`)

Completes infrastructure, design governance, and go-to-market milestones `M7`–`M9` while preserving `0 / 9` HCT institutional pilot gates verbatim and keeping initial JS gzip below `120 kB`:

- **Infrastructure Blueprint, Sovereign FinOps & Edge Manifests (`M7`)**: `src/content/infraDesignGtm.ts`, `src/lib/gtmEngine.ts`, and `InfraBlueprintPanel.tsx` model all three hosting topologies (`Static Rehearsal Host [Verified]`, `LTI 1.3 Staging Sandbox [Proposed]`, `UAE Sovereign Production [Planned]`), add a cohort FinOps sizing calculator that pushes directly into the Commercial Simulator, and ship strict browser CSP, PWA `manifest.webmanifest`, `robots.txt`, and CI-verified `public/health.json`.
- **Dual-Theme Design System & Print Brief (`M8`)**: Added `Dark Obsidian` / `Daylight Archival` live theme switching (`[data-theme="light"]`), clean `@media print` brief output from `TopBar`, semantic 7-state token inspector, and full WCAG 2.2 AA / RTL / keyboard documentation.
- **Tri-Party GTM Playbook & 3-Year Funnel Deal Desk (`M9`)**: Added `GtmPlaybookPanel.tsx` in Executive mode featuring 4 gate-governed rollout waves (`W0`–`W3`), packaging presets synced to commercial inputs, 3-year revenue/payback funnel projection, HCT × Ametros × McGraw Hill operating RACI, stakeholder objection playbook, and formula-safe CSV/Markdown exports.

## v1.2.1 — static mesh batching, PBR sky/facade polish & automated Pages deployment

Visual polish, WebGL draw-call optimization, and automated delivery release (preserves `0 / 9` verified HCT institutional pilot gates verbatim):

- **Static Station Geometry Batching & Sky/PMREM Cache (`src/world/scene.ts`)**: Merged static architectural meshes per material in `buildZone` via `mergeGeometries` and scoped shadow casters to primary structural masses, cutting WebGL draw calls from `85–86` to within `KPI_TARGETS.maxDrawCalls` (`≤ 65`) across all stations; cached per-preset sky textures and `PMREMGenerator` environment maps.
- **PBR Campus & Avatar Polish**: Added procedural sky dome gradients (`Night`/`Dusk`/`Day`), lit architectural window facade textures, central reflecting pool, two-tier instanced trees, glowing bollard caps, subtle light motes, and cylindrical/spherical avatar geometry with dual-layer Plumbob halo.
- **Telemetry Copy Sync & Auto-Deploy (`KpiMilestoneModal.tsx`, `deploy-pages.yml`)**: Updated milestone boundary copy to `M1`–`M6` and enabled automatic GitHub Pages deployments on pushes to `main` alongside `npm audit`.

## v1.2.0 — multi-level Career Life Board, Sims socio-emotional equilibrium & pre/post personalization

Adds a bilingual English/Arabic (RTL) co-op simulation fusing a 5-level sequential career board with Sims socio-emotional equilibrium and Pre→Post learner personalization, lazy code-split to preserve initial load budgets while keeping all institutional pilot gates unchanged (`0 / 9` verified):

- **5-Level / 15-Tile Co-op Life Board (`src/content/lifeBoard.ts`, `src/lib/lifeBoardEngine.ts`)**: Sequential progression from orientation (`Z-01`) through Yuta coaching (`Z-03`), live placement discrepancies (`Z-04`), moderation prep (`Z-05`), and post-placement capstone (`Z-02`/`Z-06`) for both Omar Haddad (`CAD`) and Marian Mansour (`AED`), including non-soft-locking overtime strain and deterministic weekly **Life Spin** curveballs.
- **Time, Currency & Sims Socio-Emotional Equilibrium**: Balances per-level Focus Hours, living stipend management, Readiness Credits, and 4 live needs (`Energy`, `Composure`, `Confidence`, `Belonging`) with 4 repeatable self-regulation actions (`Evening Rest`, `Cohort Sync`, `Glossary Drill`, `Express Commute Buffer`) synced directly to a glowing 3D **Plumbob** above the campus avatar.
- **Pre → Post Personalization & Bundle Optimization**: Pre-Placement avatar personalization (custom handle, 3D coat swatch, Career Track, Schedule Rhythm, `t0` self-ratings), `t0 → t1` deltas, tailored 3-step action plan, formula-safe CSV/JSON exports, and lazy tab splitting in `LearnerJourneys.tsx` alongside engineering milestone `M6`.

## v1.1.0 — AAAA spatial campus, A* pathfinding, audio/lighting & KPI milestones

Spatial simulation, telemetry, and developer-milestone release (preserves 0 / 9 verified HCT institutional pilot gates verbatim):

- **Walkable articulated avatar & octile A* pathfinding**: `src/world/navigation.ts` adds 8-way octile A* with string-pulling, wall-sliding collision, click-to-walk pulsing ground waypoint ring, `WASD`/arrows, Gamepad API, touch pinch-to-zoom, and `[E]` proximity interaction for Omar and Marian.
- **Island campus, camera rig & lighting presets**: `src/world/scene.ts` adds circular campus island & waterfront harbor ring, `InstancedMesh` bollards & courtyard trees, `Orbit` / `Follow` / `Tour` camera modes, `Night` / `Dusk` / `Day` lighting presets, Adaptive DRS, and `document.hidden` loop pause.
- **Spatial HUD, procedural audio & KPI milestone tracker**: `WorldHud.tsx`, `KpiMilestoneModal.tsx`, `src/lib/kpis.ts`, and `src/lib/sound.ts` deliver a clickable 112px SVG minimap, opt-in muted-by-default Web Audio synth, 2Hz FPS/frame-time/p99/draw-call/triangle telemetry, and `M1`–`M5` engineering milestones cleanly separated from HCT pilot gates.

## v1.0.0 — end-to-end learner rehearsal studio, role-pack comparator & cohesive UX

- **Interactive Bilingual Learner & Faculty Studio (`05 Learner`)**: Implemented the complete 4-stage workflow (`Baseline` → `Placement & Coaching` → `Debrief` → `Faculty 7-Domain Moderation`) in English and Arabic (`dir="rtl"`), with `My practice` persistence, pre-seeded `Worked example` sessions (Omar `24/28` and Marian `18/24 + 1 IE`), facilitator live/replay observations, optional browser-local audio/video practice recorder (zero upload), and formula-safe JSON/CSV exports.
- **Role-Pack Reader & Pre/Post Comparator**: Embedded Omar Haddad and Marian Mansour's pre/post role descriptions, résumés, placement reports, and Marian's draft Arabic parity exchange with side-by-side comparison and direct Fieldwork mirror links.
- **Evidence Provenance Drawer & Film Room Catalog**: Added clickable `EV-001`–`EV-024` provenance chips across zones, gates, Q&A cards, framework refs, and learner journeys opening a slide-over reverse-index inspector, plus `FILM_ROOM_MEDIA` cards linking to the hosted Film Room and recovered transcripts.
- **Executive Playbook, Workload Modeling & Decision Register**: Added faculty review time-savings modeling + CSV export to the Commercial Simulator, the proposed 16-week bounded pilot playbook & continuation criteria, and an interactive Leadership Decision Note builder.
- **Cohesive Flow & 3D Campus Polish**: Added `Compact stage` / `Full stage` toggle, `.world-jump` shortcut, ZonePanel contextual mode CTAs, walkthrough continuity footer across modes `01`–`06`, `ResizeObserver` on the 3D canvas, active walkway pulse, establishing-view mount camera preservation, and Current Reality hiding of `Z-06`'s radial path, strip, and point light.
- **Documentation & Copy Rectification**: Synced `EV-017`–`EV-024` into `docs/EVIDENCE_REGISTER.md` (with CI test enforcement), rectified Mariam/Omar source notes in `src/content/learners.ts`, and clarified `apex-fieldwork-mirror` in `docs/REPO-MAP.md`.

## v0.4.0 — recognised frameworks sourced and crosswalked

- Added primary-sourced NACE, AAC&U VALUE and QFEmirates framework data with access dates, adoption evidence and licence limits.
- Added an analytic crosswalk from the seven illustrative HCT domains to NACE competencies and VALUE rubrics, explicitly marking the unsampled Equity + Inclusion competency and forbidding score conversion between performance scales.
- Added an integrity suite asserting that framework alignment never promotes gate G-05 or assigns an owner.
- Documented all sources and the AAC&U 16-versus-17 rubric discrepancy in `docs/FRAMEWORK_SOURCES.md`.

## v0.3.0 — recovered source facts integrated

- Added evidence EV-017 to EV-021 from the shipped presentation pack: illustrative 24 of 28 scorecard, fictional-data statement, Marian/Mariam crosswalk, no-supervisor-record statement, and the unverified placeholder filenames.
- Added the third learner journey for Marian Mansour, the 12 real exhibit filenames, the documented denominator comparison and the worked assessment with all five caveats attached.
- Kept the six-vault-slot receipt, gate DAG, presenter content and repo map from v0.2.0 unchanged; no gate or owner was promoted.
- Added byte-exact private mirror `Hardonian/apex-fieldwork-mirror` (40 files, manifest verified from a fresh clone) alongside the public `hct-ametros-fieldwork` mirror.

## v0.2.0 — vault receipt bridge, gate DAG analysis & security upgrade

- **Security & toolchain upgrade**: Upgraded to `vite` 8.4, `@vitejs/plugin-react` 6.3, and `vitest` 5.1 on Node 22, eliminating all 6 npm audit vulnerabilities (`tinypool`, `@vitest/mocker`, `esbuild`, `vite`) and resolving Dependabot CI resolution errors. Added `npm audit` and vault receipt verification to CI plus an opt-in manual GitHub Pages deploy workflow.
- **Cross-repo zero-PII vault bridge**: Added `scripts/sync-evidence-receipt.mjs` and `src/content/vaultVerification.json` paired with `Hardonian/apex-readiness-evidence` (upgraded with `--lock`, `--check-manifest`, `%PDF-` validation, unexpected-file detection, unit tests, `GATE_EVIDENCE_PROTOCOL.md`, and CI).
- **Gate dependency DAG & readiness export**: Added `src/lib/gates.ts` computing transitive downstream blockers (`G-02` transitively gates all 8 remaining gates), dependency filters, and one-click Markdown readiness brief copy/download in `GateBoard`.
- **Commercial simulator accuracy**: Fixed single-institution `pilotCost` calculation to scale by 1-institution active learners, clamped negative/`NaN` inputs, exposed per-field input steps, added an `unresolved (0)` baseline preset, and tracked custom edits.
- **3D picking, reality sync & presenter controls**: Added direct 3D building click-picking in `scene.ts`, prevented `ZonePanel` and `TextFallback` from leaking hidden Horizon items in Current Reality, fixed `TextFallback` `isCurrent` parity, added interactive station stepping & presenter guardrails in `Demo` mode, and added `?mode=&reality=&zone=` URL deep-linking plus `1`–`6` station shortcuts.

## v0.1.1 — connected repositories and evidence corrections (2026-11-29)

- Mirrored the live Fieldwork campus/workspace and portable pack into public `Hardonian/hct-ametros-fieldwork`; added canonical `docs/REPO-MAP.md` linking app, mirror and private evidence vault with explicit trust boundaries.
- Corrected EV-008: original recordings were recovered with hashes but remain available-unvalidated; EV-007 remains blocked because mirror scenario PDFs are not the six named source documents.
- Added EV-015 (verified mirror) and EV-016 (blocked live-host remediation: 12 download paths + 2 JS modules).
- Added an in-app "Connected repositories" section to Technical mode; private vault URL is deliberately not rendered in public UI.
- Added `scripts/check-interconnect.py` to verify map consistency, boundary safety, checksums, URL reachability and evidence corrections.

## v0.1.0 — initial repository release

- Recovered and preserved the verified structure of the live Fieldwork artifact: six stations, film room, facilitator materials and pilot workspace.
- Implemented a procedural Three.js campus with six zones, orbit navigation, raycast picking, focusable DOM markers, reduced-motion and low-graphics modes, and a WebGL-failure fallback.
- Implemented six presentation modes sharing one typed content layer.
- Code-split Three.js behind a lazy boundary so the executive/text experience does not download the 3D engine.
- Implemented Current Reality / Future Horizon filtering across data, geometry, markers and panels.
- Implemented a functional commercial model with editable inputs, visible formulas, scenario presets and an unresolved-terms list.
- Implemented the pilot gate board with the exact nine live gate titles, 0/9 baseline and no assigned owners.
- Implemented Omar and Mariam journey workflows with all six source documents marked required and no invented scores.
- Added 15 unit tests, a four-step CI workflow, architecture, evidence register, presenter guide and limitations.

Not included by design: authentic video files, source PDFs, live credentials, live API integration, approved rubric or validated outcomes. Each is listed as an external blocker or unresolved evidence requirement.
