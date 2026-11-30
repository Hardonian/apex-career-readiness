# Project APEX — Career Readiness Intelligence Environment

An evidence-grounded, interactive career-readiness environment for the HCT × Ametros Learning × McGraw Hill evaluation.

This repository is the IDE-first source of truth for an experience that currently exists as a hosted ChatGPT.site artifact (`Fieldwork · HCT × Ametros Pilot Readiness`). It preserves the verified structure of that artifact and rebuilds it as a maintainable, testable application.

## What is real here

- The hosted site was inspected live on 2026-11-28. Its six stations (Briefing dock, Interview studio, Placement quay, Debrief lab, Faculty desk, Council hall), film room, presenter controls and pilot-readiness workspace are real and reachable.
- The live pilot workspace reports **0 of 9** gates verified and **0 of 21** evidence records verified. Those numbers are preserved, not improved by assumption.
- The shared ChatGPT conversation is login-walled. Only the visible portion of the originating request was recovered; nothing from the hidden portion is invented.

## What is explicitly not claimed

- No competency score, improvement percentage or assessment result is invented.
- No live Yuta API integration or credentials are present. Recorded material is labelled as demonstration.
- No commercial figure is presented as verified market research. Every model input is an explicit, editable assumption.
- No source PDF is bundled. The six named documents (`DOC-01`–`DOC-06`) live in the private companion vault [`Hardonian/apex-readiness-evidence`](https://github.com/Hardonian/apex-readiness-evidence) and are reflected here strictly via a zero-PII SHA-256 receipt (`src/content/vaultVerification.json`).

## Recognised frameworks

`src/content/frameworks.ts` maps the illustrative HCT domains to three primary-sourced frameworks: the eight NACE Career Readiness Competencies, AAC&U VALUE rubrics (CC BY-NC-SA 4.0), and the UAE Qualifications Framework (Cabinet Resolution 106/2024). Full citations, licence limits and the honest count discrepancy are in `docs/FRAMEWORK_SOURCES.md`. Framework alignment supplies vocabulary only; it does not close gate G-05.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run sync:evidence -- --verify
npm run typecheck
npm test
npm run build
```

When approved source PDFs are verified in `Hardonian/apex-readiness-evidence`, sync only the generated `verification.json` receipt (never PDFs or PII):

```bash
npm run sync:evidence -- ../apex-readiness-evidence/verification.json
```

URL deep-linking is supported via `?mode=<executive|demo|explore|technical|learner|future>&reality=<current|horizon>&zone=<arrival|learner|yuta-lab|workplace|enterprise|future>&ev=<EV-001..EV-024>`. Keys `1`–`6` jump directly between campus stations, `WASD` / arrow keys or click-to-walk move the articulated avatar via octile A* pathfinding, `[E]` interacts at proximity, and clicking any `EV-xxx` chip opens the provenance inspector drawer. The HUD rig provides Orbit/Follow/Tour camera modes, Night/Dusk/Day lighting presets, clickable minimap navigation, Web Audio toggle, Live Career Life Board pill, Dark/Light archival theme toggle, print-brief stylesheet, executable Horizon derivative sandboxes (`M10`–`M12` in `Future horizon`), and KPI / `M1`–`M13` milestone telemetry.

## Architecture

```
src/
  content/     single source of truth (evidence, zones, gates, learners, lifeBoard, infraDesignGtm, horizon, strategy, modes)
  lib/         pure calculation, Career Life Board Sims, GTM/FinOps, Horizon CLR/WorkWorld/RealOptions, KPIs, Web Audio
  world/       Three.js scene: island campus, sky/PMREM lighting, batched zone meshes, Plumbob avatar, A* nav, DRS
  components/  React shell, spatial HUD & minimap, CareerLifeBoard, InfraBlueprint, GtmPlaybook, HorizonLab, KPI modal
  styles.css   Dark Obsidian & Daylight Archival tokens, RTL & @media print brief (no UI framework)
public/        static machine-readable contract (apex-content.json), health.json, manifest.webmanifest, robots.txt
docs/          architecture, infra/design/GTM spec, evidence register, presenter guide, release notes, limitations
```

One rule governs the whole codebase: **content is defined once in `src/content/` and consumed by every mode.** No mode contains its own copy of a strategic claim or evidence state.

## Modes

| Mode | Purpose |
|---|---|
| Executive | Guided strategic read of decision, faculty workload & commercial simulator, 16-week playbook, and decision note builder |
| Live demo | Interactive 6-station presenter route, guardrails, 7-minute run sheet, and Film Room media/transcripts |
| Explore | Free navigation of the 3D campus with clickable evidence provenance and the 9-gate DAG board |
| Technical | Integration boundaries, connected repository map, gate DAG, and evidence register |
| Learner | Bilingual 4-stage Rehearsal & 7-domain Moderation Studio, Pre/Post Role-Pack Comparator, Vault receipt & journey maps |
| Future horizon | Explicitly labelled adjacent possibilities and non-pilot reference repos only |

A persistent **Current Reality / Future Horizon** switch filters every capability by evidence state. Future items never inherit current-product styling.

## Connected repositories

| Repo | Role |
|---|---|
| [hct-ametros-fieldwork](https://github.com/Hardonian/hct-ametros-fieldwork) | Recoverable public mirror of the live Fieldwork site and its shipped presentation pack. Demonstration artifacts, not validation. |
| `apex-readiness-evidence` (private) | Access-controlled vault for the six named source documents and their SHA-256 verifier. Not linked from the public UI. |

The canonical relationship, crosswalks, security controls, and go-live handoff sequence live in `docs/REPO-MAP.md`, `docs/GO_LIVE_READINESS.md`, and `SECURITY.md`. Verify all three repos together with:

```bash
python3 scripts/check-interconnect.py --app . --fieldwork ../hct-ametros-fieldwork --vault ../apex-readiness-evidence
python3 ../hct-ametros-fieldwork/scripts/verify.py --check-siblings
```

## Interoperability

No external Antigravity/Next.js career-readiness repo was found. If one appears, it should consume the exported single source of truth at `apex-content.json` (generated by `npm run export:content`) rather than duplicate claims. Contract and safety rules: `docs/NEXTJS_INTEROP.md`.

## Deployment

- Live app (GitHub Pages): https://hardonian.github.io/apex-career-readiness/
- Live app (Vercel): https://apex-career-readiness.vercel.app/
- Live Fieldwork mirror (GitHub Pages, zero local 404s): https://hardonian.github.io/hct-ametros-fieldwork/ (hub, `/site/campus/`, `/campus/`, `/portable/`, `/site/workspace/`, `ECOSYSTEM.json`, `docs/GO_LIVE_READINESS.md`; workspace is a static snapshot with a documented API limitation).

Redeploy from main: `gh workflow run deploy-pages.yml -R Hardonian/apex-career-readiness --ref main`. Rollback: `gh api -X DELETE repos/Hardonian/apex-career-readiness/pages` or revert the commit and redeploy.


Static output in `dist/`. Any static host works; no server-side secret is required. See `docs/ARCHITECTURE.md` for deployment and rollback notes.

## Baseline / rollback

This is a new repository. The recoverable baseline is the live artifact URL above plus the evidence snapshot in `docs/EVIDENCE_REGISTER.md`. Git history provides rollback after the first commit.
