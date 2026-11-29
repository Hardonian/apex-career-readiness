# Project APEX · Infrastructure, Design System & GTM Architecture (`v1.3.0`)

This document describes engineering milestones **`M7`–`M9`** in `Hardonian/apex-career-readiness`. None of these engineering deliverables modify or promote the institutional HCT Pilot Gates (`G-01`–`G-09`, `0 / 9` verified).

## 1. Infrastructure & Sovereign Hosting (`M7`)

Three progressive environments are modeled in [`src/content/infraDesignGtm.ts`](../src/content/infraDesignGtm.ts) and sized in [`src/lib/gtmEngine.ts`](../src/lib/gtmEngine.ts):

1. **Static Rehearsal Host (Live GitHub Pages — `verified`)**:
   - Serves zero-PII static bundles with strict Content Security Policy (`default-src 'self'`), PWA [`public/manifest.webmanifest`](../public/manifest.webmanifest), [`public/health.json`](../public/health.json), and [`public/apex-content.json`](../public/apex-content.json).
   - Zero server-side credentials, zero learner PII, and `$0/mo` marginal compute.
2. **LTI 1.3 Staging Sandbox (HCT Blackboard — `proposed`, gated on `G-01`–`G-04`)**:
   - Synthetic fictional learner accounts only; OIDC + JWKS launch validation before student enrolment.
   - Modeled FinOps envelope: `$180/mo` base + `$0.45/active learner/mo`.
3. **UAE Sovereign Production (`planned`, gated on `G-05`–`G-09`)**:
   - Multi-AZ UAE residency, customer-managed KMS encryption, NRPS + AGS score passback, ≥99.5% SLO telemetry.
   - Modeled FinOps envelope: `$850/mo` base + `$1.35/active learner/mo`.

## 2. Dual-Theme Design System & Print Brief (`M8`)

- **Dark Obsidian (`[data-theme="dark"]`)** and **Daylight Archival (`[data-theme="light"]`)** are zero-dependency CSS variable surfaces with verified contrast parity.
- All seven evidence states map deterministically to semantic CSS tokens (`--green`, `--blue`, `--amber`, `--teal`, `--muted`, `--violet`, `--red`).
- **`@media print`** strips navigation chrome and 3D stage controls so decision makers can export clean paper/PDF briefs directly from `TopBar`.

## 3. Tri-Party Go-To-Market Playbook (`M9`)

- **Gate-Governed Rollout (`W0`–`W3`)**: Sequencing moves strictly from faculty rehearsal (`W0`) → bounded 16-week single cohort pilot (`W1`) → multi-campus institutional renewal (`W2`) → regional GCC / NA / ANZ McGraw Hill channel scale (`W3`).
- **Operating RACI**: Preserves HCT academic/rubric authority (`A`), Ametros coaching simulation responsibility (`R`), McGraw Hill commercial scaling leadership post-`G-09` (`A`), and joint security sign-off (`G-07`).
- **3-Year Funnel & Deal Desk**: Editable institution pipeline conversion, illustrative packaging presets (`pilot-pack`, `campus-licence`, `channel-enterprise`), upfront payback estimator, and formula-safe CSV + Markdown brief exports.
