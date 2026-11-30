# Security & Evidence Boundary Policy

## Scope & Public / Private Three-Repo Boundary

- **`Hardonian/apex-career-readiness` (Public Simulation App):** Browser-only React + TypeScript + Three.js application. Contains zero server secrets, zero live Yuta credentials, zero raw learner documents, and zero institutional PII.
- **`Hardonian/hct-ametros-fieldwork` (Public Mirror & Fictional Rehearsal Pack):** Verbatim static mirror of the Fieldwork campus/workspace, `EV-008` demonstration media, and fictional Omar Haddad / Marian Mansour rehearsal PDFs (`rehearsalFictionalOnly: true`).
- **`Hardonian/apex-readiness-evidence` (Private Evidence Vault):** Access-controlled repository storing `manifest.json`, `verify_sources.py`, and gitignored institutional source PDFs (`DOC-01`–`DOC-06`).

## Zero-PII & Anti-Leakage Controls

- Only the strict allowlisted, zero-PII JSON receipt (`src/content/vaultVerification.json`) crosses from the private vault into this repository via `scripts/sync-evidence-receipt.mjs`, verified in CI with `npm run sync:evidence -- --verify`.
- Fictional `omar-*` and `marian-*` exhibits from `hct-ametros-fieldwork` must never be substituted for `DOC-01`–`DOC-06` or used to promote gate `G-05`.
- Automated Vitest (`integrity.test.ts`, `content-contract.test.ts`, `infraDesignGtm.test.ts`) and `scripts/check-interconnect.py` guard against private vault URL leakage, invented scores, or gate auto-promotion.

## Transport, Headers & Crawler Hygiene

- `index.html` enforces a strict Content Security Policy (`default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`) and `<meta name="robots" content="noindex,nofollow" />`.
- `public/robots.txt` sets `Disallow: /` across GitHub Pages and Vercel static deployments, matching `vercel.json` (`X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`) and `hct-ametros-fieldwork`.
- `npm audit --audit-level=moderate` runs in CI on every push and pull request.

## Reporting Issues

- Never open a public issue containing credentials, institutional learner records, or private Yuta sandbox details. Report security or boundary concerns directly to the repository owner (`Hardonian`).
