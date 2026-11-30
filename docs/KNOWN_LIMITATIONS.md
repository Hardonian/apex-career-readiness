# Known limitations and external blockers

These are genuine external gaps, not concealed defects.

1. **Authentic video is not bundled in this app.** The three recordings, captions, chapter tracks, and transcripts were recovered in the public Fieldwork mirror (`Hardonian/hct-ametros-fieldwork`, published with zero 404s on GitHub Pages); this app links out and never re-encodes. State remains `available-unvalidated`, never gate evidence.
2. **Six source PDFs are unavailable.** Tracked via `DOC-01`–`DOC-06` in the private companion vault (`Hardonian/apex-readiness-evidence`, currently `0/6` in `src/content/vaultVerification.json`). No pre/post resume, job description, placement report, cue card or run sheet content is derived. The mirror's `omar-*` / `marian-*` scenario PDFs are fictional exhibits (`rehearsalFictionalOnly: true`) and never satisfy these slots.
3. **No calibration result closes gate G-05.** Recognised frameworks (NACE, AAC&U VALUE, QFEmirates) were sourced on 2026-11-29 and mapped in Technical and Learner modes, but no public HCT rubric, calibration record or validated score was found. The recovered pack supplies an HCT suggested rubric and an illustrative worked rehearsal of 24 of 28 (85.7%) on fictional evidence. It states that no Yuta or HCT grade was generated, faculty retain assessment authority and no independent supervisor record exists. The score is shown with these caveats, never as an institutional outcome.
4. **No authorized live Yuta API.** The originating request mentions login credentials; none are present here and no client-side integration is implemented.
5. **Commercial terms are unresolved.** Scenario presets are illustrative parameter sets, not quotes or market research.
6. **Integration testing has not occurred.** LTI 1.3, Blackboard, AGS and NRPS are vendor-reported only.
7. **The ChatGPT conversation is login-walled.** Only the visible request text was recovered. Nothing from the hidden portion is invented.
8. **Institutional staging and UAE sovereign production are unprovisioned (public static previews are live).** Public static demonstration builds of this app are live on Vercel (`https://apex-career-readiness.vercel.app/`) and GitHub Pages (`https://hardonian.github.io/apex-career-readiness/`), alongside the repaired Fieldwork Pages mirror (`https://hardonian.github.io/hct-ametros-fieldwork/`), with read-only static snapshots (`/workspace/` API calls remain external-host only). Neither Vercel nor GitHub Pages is an institutional HCT production system; provisioning Blackboard LTI 1.3 staging and UAE sovereign hosting awaits gates `G-01`–`G-09`.
9. **3D is not a hard dependency.** Text mode provides equivalent essential information and is automatically selected on WebGL failure.
10. **The external ChatGPT-hosted artifact remains partially out of sync (`EV-016`).** While runtime campus scripts and `/campus/files/*` now return HTTP 200 on `chatgpt.site` (and the published Fieldwork Pages mirror resolves all assets with zero 404s), the twelve `/campus/downloads/*` paths tracked in `MIRROR-MANIFEST.json` still return 404 there pending external host republish.

## What would unblock the next release

Original six named PDFs, a calibrated approved rubric, confirmed owners for gates `G-01` and `G-02`, a documented LMS access test, privacy/hosting sign-off (`G-07`), bilingual parity review (`G-08`), and republish of the remaining download paths to the external `chatgpt.site` host if kept in circulation.
