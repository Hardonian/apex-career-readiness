# Known limitations and external blockers

These are genuine external gaps, not concealed defects.

1. **Authentic video is not bundled in this app.** The three recordings and transcripts were recovered in the public Fieldwork mirror; this app links out and never re-encodes. State remains available-unvalidated, never gate evidence.
2. **Six source PDFs are unavailable.** Tracked via `DOC-01`–`DOC-06` in the private companion vault (`Hardonian/apex-readiness-evidence`, currently `0/6` in `src/content/vaultVerification.json`). No pre/post resume, job description, placement report, cue card or run sheet content is derived. The mirror's `omar-*` / `marian-*` scenario PDFs are not those documents.
3. **No calibration result closes gate G-05.** Recognised frameworks (NACE, AAC&U VALUE, QFEmirates) were sourced on 2026-11-29 and mapped in Technical and Learner modes, but no public HCT rubric, calibration record or validated score was found.  The recovered pack supplies an HCT suggested rubric and an illustrative worked rehearsal of 24 of 28 (85.7%) on fictional evidence. It states that no Yuta or HCT grade was generated, faculty retain assessment authority and no independent supervisor record exists. The score is shown with these caveats, never as an institutional outcome.
4. **No authorized live Yuta API.** The originating request mentions login credentials; none are present here and no client-side integration is implemented.
5. **Commercial terms are unresolved.** Scenario presets are illustrative parameter sets, not quotes or market research.
6. **Integration testing has not occurred.** LTI 1.3, Blackboard, AGS and NRPS are vendor-reported only.
7. **The ChatGPT conversation is login-walled.** Only the visible request text was recovered. Nothing from the hidden portion is invented.
8. **No deployment was performed from this repository.** Build and tests are verified locally; deployment requires an explicit host decision.
9. **3D is not a hard dependency.** Text mode provides equivalent essential information and is automatically selected on WebGL failure.
10. **The live ChatGPT-hosted deployment is out of sync with the repaired mirror.** Twelve `/campus/downloads/*` paths plus `simulator.js` and `world.js` return 404 there; republishing is an external action (EV-016).

## What would unblock the next release

Original six named PDFs, a calibrated approved rubric, confirmed owners for gates G-01 and G-02, a documented LMS access test, and republish of the 14 repaired assets to the live host.
