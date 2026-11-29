# Release notes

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
