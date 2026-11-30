# Evidence register

Baseline captured 2026-11-28 from the live pilot workspace and campus. This register is the authoritative, non-promotable record.

| ID | State | Claim | Source |
|---|---|---|---|
| EV-001 | Verified | Fieldwork campus is live and reachable | live campus URL |
| EV-002 | Verified | 0 of 9 pilot gates verified | live workspace |
| EV-003 | Verified | 0 of 21 evidence records verified | live workspace |
| EV-004 | Verified | LMS delivery first; CONNECT evaluated separately | live workspace |
| EV-005 | Verified | CONNECT fit remains open | live workspace |
| EV-006 | Verified | Demo outcomes cannot automatically pass gates | live workspace |
| EV-007 | Blocked | Six named source PDFs identified but not available | request text and directive |
| EV-008 | Available, unvalidated | Three recordings mirrored with hashes + chapter tracks on Fieldwork Pages; not gate evidence | live campus + Fieldwork Pages mirror |
| EV-009 | Blocked | Live Yuta login referenced but no authorized integration | request text |
| EV-010 | Blocked | No validated competency score or improvement percentage | absence of rubric and source result |
| EV-011 | Proposed | Commercial inputs are assumptions, not research | directive sections 8–9 |
| EV-012 | Vendor-reported | LTI 1.3, Blackboard, AGS, NRPS require testing | directive section 11 |
| EV-013 | Blocked | Historical reports await original source verification | live workspace |
| EV-014 | Blocked | Production readiness not assessed | live workspace |
| EV-015 | Verified | Recoverable Fieldwork source mirror + GitHub Pages site (`120` SHA-256 files, zero local 404s) | hct-ametros-fieldwork repo + Pages |
| EV-016 | Blocked | External ChatGPT.site host still 404s on 12 `/campus/downloads/*` paths (zero-404 mirror live on Fieldwork Pages) | mirror `GO_LIVE_READINESS.md` |
| EV-017 | Verified | Illustrative worked score of 24 of 28 (85.7%) exists for Omar (non-authoritative) | shipped presentation pack (`omar-07-scorecard.pdf`, `START_HERE.txt`) |
| EV-018 | Verified | Shipped pack explicitly labels all people, employers and figures as fictional | shipped presentation pack (`START_HERE.txt`) |
| EV-019 | Verified | Marian Mansour is the adapted learner; Mariam is the archive avatar guide | shipped presentation pack crosswalk |
| EV-020 | Verified | No independent supervisor record is included in the supplied evidence | `START_HERE.txt` & `omar-07-scorecard.pdf` |
| EV-021 | Blocked | Six directive placeholder filenames (`DOC-01`–`DOC-06`) were not shipped | master directive vs. shipped ZIP inventory |
| EV-022 | Verified | NACE eight competencies; 83.3% of 448 colleges implementing | naceweb.org primary pages |
| EV-023 | Verified | AAC&U VALUE OER under CC BY-NC-SA 4.0; 875k+ downloads | aacu.org primary pages |
| EV-024 | Verified | QFEmirates eight levels under Cabinet Resolution 106/2024; HCT alignment | uaelegislation.gov.ae, hctcatalog.hct.ac.ae |

## Repository interconnection

Canonical map: `docs/REPO-MAP.md`. Public app ↔ public Fieldwork mirror ↔ private evidence vault, with trust boundaries stated there. The Technical mode now renders this map in-app; `scripts/check-interconnect.py` verifies it.

## Rules

- A demonstration is not validation. EV-008 never promotes a gate.
- An unconfirmed owner stays unassigned; no name is invented.
- An unknown commercial term stays visible as unresolved.
- Missing source documents are listed, not paraphrased.

The machine-readable version is `src/content/evidence.ts`; the zero-PII private vault receipt is `src/content/vaultVerification.json` (verified by `npm run sync:evidence -- --verify`). `npm test` asserts that gates keep the 0/9 baseline, `DOC-01`–`DOC-06` remain `required` until verified, and no assessment score is present.
