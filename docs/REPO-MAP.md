# Connected repositories — canonical map

Baseline verified 2026-11-29. This is the single human-readable description of how the three career-readiness repositories relate. Machine-readable UI data lives in `src/content/repos.ts` and exported `public/apex-content.json`; `scripts/check-interconnect.py` and `hct-ametros-fieldwork/scripts/verify.py --check-siblings` verify all three together.

| Repository | Visibility | Role | URL |
|---|---|---|---|
| `apex-career-readiness` | public | **Core IDE application.** All strategic claims, gates, modes, studio workflows, crosswalks, and calculations come from `src/content/`. | https://github.com/Hardonian/apex-career-readiness |
| `hct-ametros-fieldwork` | public | Faithful public source mirror of the live Fieldwork campus/workspace, `EV-008` media shard, `ECOSYSTEM.json`, `GO_LIVE_READINESS.md`, and unpacked portable pack. Raw material, not validation. | https://github.com/Hardonian/hct-ametros-fieldwork |
| `apex-readiness-evidence` | private | Access-controlled vault for the six named HCT source documents and their SHA-256 verifier. | https://github.com/Hardonian/apex-readiness-evidence |

**Live app (GitHub Pages):** https://hardonian.github.io/apex-career-readiness/  
**Live app (Vercel):** https://apex-career-readiness.vercel.app/  
**Live Fieldwork mirror (GitHub Pages, zero local 404s):** https://hardonian.github.io/hct-ametros-fieldwork/ (`site/campus/`, `campus/`, `portable/`, `site/workspace/`, `ECOSYSTEM.json`, `docs/GO_LIVE_READINESS.md`; `/workspace/` is a static SSR snapshot with a documented API limitation).

**Redeploy Project APEX Pages:** `gh workflow run deploy-pages.yml -R Hardonian/apex-career-readiness --ref main` (runs automatically on pushes to `main`). Neither Vercel nor GitHub Pages is an HCT production system.

> **Note on cold-storage backup:** `Hardonian/apex-fieldwork-mirror` (private) holds a byte-exact snapshot of the recovered `Fieldwork-Presentation.zip` (40 files) as an isolated archival backup. All active IDE UI/UX work happens exclusively in `apex-career-readiness`.

## Trust boundaries

- The public app (`apex-career-readiness`) never bundles learner documents or confidential institutional material. It stores filenames as *required slots*, not content, and enforces `<meta name="robots" content="noindex,nofollow" />` + `Disallow: /` + `SECURITY.md`.
- The mirror (`hct-ametros-fieldwork`) contains authentic demonstration artifacts: recordings, chapter tracks, scenario PDFs and the shipped portable pack. These are evidence state `available-unvalidated`; they do not promote any pilot gate.
- The six named source documents in the private vault (`01_Pre_Job_Description.pdf` … `06_Facilitator_Run_Sheet.pdf`, slots `DOC-01`…`DOC-06`) are **not** the same files as the mirror's `omar-*` / `marian-*` scenario PDFs. Substituting one for the other would be false evidence (`rehearsalFictionalOnly: true`, `satisfiesVaultSlot: false`).
- The external `chatgpt.site` deployment is not controlled by any of these repos. While runtime modules (`simulator.js`, `world.js`) and `/campus/files/*` now return HTTP 200 there, twelve `/campus/downloads/*` paths still return 404 on that host (`EV-016`), whereas the published Fieldwork Pages mirror resolves all assets cleanly.
- Every claim appears once in `src/content/evidence.ts`. Docs and UI reference evidence IDs; no mode keeps its own copy.

## What changed when the mirror arrived & published

- `EV-008` corrected and enriched: three field recordings, VTT captions, chapter tracks (`omar-chapters.vtt`, `archive-chapters.vtt`), and transcripts are mirrored with full 64-char SHA-256 hashes and published with zero 404s on Fieldwork Pages, while remaining `available-unvalidated`.
- `EV-007` kept `blocked`: the mirror's fictional scenario PDFs do not satisfy the six named source-document slots (`DOC-01`–`DOC-06`).
- `EV-015` verified across `120` SHA-256 manifested files, `ECOSYSTEM.json`, and `GO_LIVE_READINESS.md`.
- `EV-016` scoped accurately to the remaining external `chatgpt.site` `/campus/downloads/*` 404s.

## Verify the interconnection

```bash
npm run typecheck && npm test && npm run build
python3 scripts/check-interconnect.py \
  --app . \
  --fieldwork ../hct-ametros-fieldwork \
  --vault ../apex-readiness-evidence
python3 ../hct-ametros-fieldwork/scripts/verify.py --check-siblings
```

See also [`docs/GO_LIVE_READINESS.md`](./GO_LIVE_READINESS.md), `Hardonian/hct-ametros-fieldwork/docs/ECOSYSTEM_ARCHITECTURE.md`, and `ECOSYSTEM.json` for the machine-readable media shard inventory (`EV-008`), `DOC-01`–`DOC-06` crosswalk, persona crosswalk (`Omar Haddad` / `Marian Mansour` / `Mariam & Ahmed`), and adjacent Future Horizon reference repositories (`Cred-bridge`, `WorkWorld`, `workflow-pilot-evidence`, `Venture4ward`).
