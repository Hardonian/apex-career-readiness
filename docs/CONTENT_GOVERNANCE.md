# Content Governance & Evidence Integrity

## 1. Single Source of Truth

Every strategic claim, gate status, learner workflow, commercial assumption, framework crosswalk, and GTM phase lives once in [`src/content/`](../src/content/) and is exported via [`src/content/export.ts`](../src/content/export.ts) (`npm run export:content`). UI components and markdown documentation must never invent or duplicate claims.

## 2. Seven Evidence States

| State | Admitted in `Current Reality`? | Meaning |
|---|---|---|
| `verified` | Yes | Directly observed or verified against an authoritative baseline. |
| `vendor-reported` | Yes | Claimed capability awaiting independent HCT staging verification. |
| `available-unvalidated` | Yes | Authentic demonstration artifact (e.g., `EV-008` recordings); never passes gates. |
| `blocked` | Yes | Missing source evidence, credentials, or institutional sign-off. |
| `proposed` | No (`Future Horizon`) | Proposed pilot cadence, commercial assumption, or GTM phase. |
| `planned` | No (`Future Horizon`) | Planned capability not yet confirmed on live site. |
| `illustrative` | No (`Future Horizon`) | Conceptual or teaching example (including fictional rehearsals & adjacent repos). |

## 3. Hard Boundaries Enforced by CI

- **Zero-PII Private Vault Boundary:** Institutional PDFs (`DOC-01`–`DOC-06`) live exclusively in `Hardonian/apex-readiness-evidence`. Only the allowlisted zero-PII receipt (`src/content/vaultVerification.json`) enters this repo via `npm run sync:evidence`.
- **Fictional Rehearsal Isolation:** `omar-*` and `marian-*` PDFs in `Hardonian/hct-ametros-fieldwork` are public rehearsal exhibits (`rehearsalFictionalOnly: true`) and never satisfy `DOC-01`–`DOC-06` or gate `G-05`.
- **Automated Guards:** `vitest` (`src/tests/integrity.test.ts`, `content-contract.test.ts`, `gates.test.ts`, `lifeBoard.test.ts`) and `scripts/check-interconnect.py` enforce `0/9` gate baseline, unassigned owners, no invented assessment scores, and private vault URL non-leakage on every push.
