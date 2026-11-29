# Connected repositories — canonical map

Baseline verified 2026-11-29. This is the single human-readable description of how the three career-readiness repositories relate. Machine-readable UI data lives in `src/content/repos.ts`; the verifier in `scripts/check-interconnect.py` checks both.

| Repository | Visibility | Role | URL |
|---|---|---|---|
| `apex-career-readiness` | public | **Core IDE application.** All strategic claims, gates, modes, studio workflows and calculations come from `src/content/`. | https://github.com/Hardonian/apex-career-readiness |
| `hct-ametros-fieldwork` | public | Faithful public source mirror of the live Fieldwork campus/workspace plus the unpacked portable presentation pack. Raw material, not validation. | https://github.com/Hardonian/hct-ametros-fieldwork |
| `apex-readiness-evidence` | private | Access-controlled vault for the six named HCT source documents and their SHA-256 verifier. | https://github.com/Hardonian/apex-readiness-evidence |

**Live app:** https://hardonian.github.io/apex-career-readiness/  
**Live Fieldwork mirror:** https://hardonian.github.io/hct-ametros-fieldwork/ — published from `hct-ametros-fieldwork` with repository-relative paths; the workspace subpage is a static snapshot with a documented API limitation.

**Original live app deployment:** — public GitHub Pages build of `apex-career-readiness` main. Redeploy with `gh workflow run deploy-pages.yml -R Hardonian/apex-career-readiness --ref main`. This is the iterable replacement for the broken `chatgpt.site` host; it is not an HCT production system.

> **Note on cold-storage backup:** `Hardonian/apex-fieldwork-mirror` (private) holds a byte-exact snapshot of the recovered `Fieldwork-Presentation.zip` (40 files) as an isolated archival backup. All active IDE UI/UX work happens exclusively in `apex-career-readiness`.

## Trust boundaries

- The public app (`apex-career-readiness`) never bundles learner documents or confidential institutional material. It stores filenames as *required slots*, not content.
- The mirror (`hct-ametros-fieldwork`) contains authentic demonstration artifacts: recordings, scenario PDFs and the shipped portable pack. These are evidence state `available-unvalidated`; they do not promote any pilot gate.
- The six named source documents in the private vault (`01_Pre_Job_Description.pdf` … `06_Facilitator_Run_Sheet.pdf`, slots DOC-01…DOC-06) are **not** the same files as the mirror's `omar-*` / `marian-*` scenario PDFs. Substituting one for the other would be false evidence.
- The live `chatgpt.site` deployment is not controlled by any of these repos. Fourteen known broken paths (12 downloads, `simulator.js`, `world.js`) are recorded in the mirror README as an outstanding republish action; the app reports the live baseline as found, not as repaired.
- Every claim appears once in `src/content/evidence.ts`. Docs and UI reference evidence IDs; no mode keeps its own copy.

## What changed when the mirror arrived

- EV-008 corrected: the three field recordings were previously described as unretrieved. They are now mirrored with per-file SHA-256, but the state remains `available-unvalidated`.
- EV-007 kept `blocked`: the mirror's scenario PDFs do not satisfy the six named source-document slots.
- EV-015 added: the recoverable mirror itself is verified.
- EV-016 added: live-host remediation remains blocked pending republish.

## Verify the interconnection

```bash
cd /home/scott/ai-lab/apex-career-readiness
npm run typecheck && npm test && npm run build
python3 scripts/check-interconnect.py \
  --app . \
  --fieldwork /home/scott/ai-lab/hct-ametros-fieldwork \
  --vault /home/scott/ai-lab/apex-readiness-evidence
```

The verifier checks local path presence, URL reachability, evidence-register corrections, checksum integrity of the mirror, and that no mirror scenario document has leaked into the private vault under a source-document name. It exits non-zero on any failure.

See also `Hardonian/hct-ametros-fieldwork/docs/ECOSYSTEM_ARCHITECTURE.md` and `ECOSYSTEM.json` for the machine-readable media shard inventory (`EV-008`), persona crosswalk (`Omar Haddad` / `Marian Mansour` / `Mariam & Ahmed`), and adjacent Future Horizon reference repositories (`Cred-bridge`, `WorkWorld`, `workflow-pilot-evidence`, `Venture4ward`).
