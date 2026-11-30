# Go-Live Readiness Runbook — HCT × Ametros × Project APEX

This runbook aligns directly with [`Hardonian/hct-ametros-fieldwork/docs/GO_LIVE_READINESS.md`](https://github.com/Hardonian/hct-ametros-fieldwork/blob/main/docs/GO_LIVE_READINESS.md) and separates **completed technical & deployment readiness** across all three repositories from the **external institutional approvals and evidence** required before live student enrolment.

Canonical docs: [GTM Playbook](./GTM_PLAYBOOK.md) · [Design System](./DESIGN_SYSTEM.md) · [Content Governance](./CONTENT_GOVERNANCE.md) · [Connected Repo Map](./REPO-MAP.md) · [Security Policy](../SECURITY.md).

---

## 1. Technical & Deployment Readiness (COMPLETE)

| Surface | Status | URL / Command | Notes |
|---|---|---|---|
| **Project APEX (Primary Live App)** | Live (Vercel + GitHub Pages) | https://apex-career-readiness.vercel.app/ · https://hardonian.github.io/apex-career-readiness/ | Built from `Hardonian/apex-career-readiness`; `tsc --noEmit`, `vitest run`, `vite build`, Playwright E2E, `npm audit`, and CI green. |
| **Fieldwork Mirror & Rehearsal Pack** | Live (GitHub Pages) | https://hardonian.github.io/hct-ametros-fieldwork/ | Hub, `/campus/` (`/site/campus/`), `/portable/`, `/workspace/` (`/site/workspace/`), `ECOSYSTEM.json`, zero local 404s, CI green. |
| **Private Evidence Vault** | Ready & Armed (PRIVATE) | `Hardonian/apex-readiness-evidence` | `verify_sources.py --lock`, `%PDF-` validation, zero-PII `verification.json` handoff, unit tests and CI green. |
| **Cross-Repo Integrity Bridge** | Verified | `python scripts/check-interconnect.py` & `hct-ametros-fieldwork/scripts/verify.py --check-siblings` | 120/120 SHA-256 checksums verified in Fieldwork; zero PII or fictional PDF leakage into vault; `0/9` baseline preserved honestly. |
| **Offline In-Room Rehearsal Server** | Ready | `python3 scripts/serve.py` (in Fieldwork) | Serves `/`, `/campus/`, `/portable/`, `/workspace/`, `/_next/static/*`, `/favicon.svg` on `127.0.0.1:8080`. |
| **Hosted ChatGPT.site Artifact** | External / Partial | https://hct-ametros-readiness.hardonia.chatgpt.site/campus/ | Runtime scripts & `/campus/files/*` now return HTTP 200; `/campus/downloads/*` paths still return 404 on that host (`EV-016`). |

---

## 2. Institutional Go-Live Gates (EXTERNAL — `0 / 9` Verified)

Technical infrastructure is complete, **but live pilot launch remains blocked on institutional governance and real evidence**. Demonstration recordings (`EV-008`) and fictional Omar/Marian rehearsal PDFs never satisfy these gates.

| Gate | Requirement | Blocker / Dependency | What Unblocks It |
|---|---|---|---|
| **G-02** | Named delivery owners and decision rights accepted | **Root blocker** (transitively gates all 8 other gates) | HCT & Ametros confirm named owners for delivery, assessment, support, and escalation. |
| **G-01** | Pilot scope and measurable outcomes approved | Depends on `G-02` | Written approval naming cohort, duration, outcomes, and stop/go rule. |
| **G-03** | LMS launch and learner access tested | Depends on `G-02` (LMS-first sequencing) | Recorded HCT Blackboard LTI 1.3 deep-link, enrolment, and grade-return staging test. |
| **G-04** | Pre- and post-coaching journey tested | Depends on `G-03` | Authoritative `DOC-01`–`DOC-06` PDFs locked in private vault + observed rehearsal & supervisor review. |
| **G-05** | Assessment rubric and scoring consistency validated | Depends on `G-04` | Approved HCT competency rubric + multi-assessor calibration record (vault receipt alone is insufficient). |
| **G-06** | Instructor reporting and supervisor review validated | Depends on `G-05` | Tested instructor reporting & moderation workflow with target faculty users. |
| **G-07** | Privacy, hosting and retention approved | Depends on `G-02` | Signed data-handling, hosting-region, retention, and access-control sign-off; no client-side credentials. |
| **G-08** | Accessibility and language support tested | Depends on `G-04` | Documented English/Arabic parity check + keyboard/reduced-motion accessibility sign-off. |
| **G-09** | Support, delivery cost and exit criteria agreed | Depends on `G-01`, `G-02` | Agreed support SLA, commercial pricing/cost envelope, and pilot exit criteria. |

Also outstanding externally:
- **6 Institutional PDFs (`DOC-01`–`DOC-06`):** Currently `0 / 6` in `Hardonian/apex-readiness-evidence`.
- **Live Yuta Staging Credentials (`EV-009`):** Provisioned test accounts and institution-specific launch URL for `https://yuta.ametroslearning.com/sign-in` (never committed to repos).
- **CONNECT Integration Fit (`EV-005`):** Kept explicitly open (`inside`, `adjacent`, or `standalone`) until LMS-first pilot evidence supports a decision.
- **Live ChatGPT.site `/campus/downloads/*` 404s (`EV-016`):** Only needed if `chatgpt.site` remains in circulation alongside GitHub Pages / Vercel.

---

## 3. Exact Handoff Sequence When Institutional Materials Arrive

```bash
# 1. In the PRIVATE vault (Hardonian/apex-readiness-evidence):
#    Place the 6 real HCT institutional PDFs into sources/ (never fictional omar-*/marian-* files)
python3 verify_sources.py --lock
python3 -m unittest discover -s tests -v
git add -f sources/*.pdf manifest.json verification.json
git commit -m "evidence: lock approved HCT source documents"
git push origin main

# 2. In this PUBLIC simulation app (Hardonian/apex-career-readiness):
npm run sync:evidence -- ../apex-readiness-evidence/verification.json
npm run sync:evidence -- --verify
npm run export:content
npm run typecheck && npm test && npm run build
git add src/content/vaultVerification.json public/apex-content.json public/health.json
git commit -m "chore: sync zero-PII vault verification receipt"
git push origin main

# 3. Cross-repo integrity check:
python3 scripts/check-interconnect.py \
  --app . \
  --fieldwork ../hct-ametros-fieldwork \
  --vault ../apex-readiness-evidence
python3 ../hct-ametros-fieldwork/scripts/verify.py --check-siblings

# 4. Redeploy static GitHub Pages if needed:
gh workflow run deploy-pages.yml --repo Hardonian/hct-ametros-fieldwork
gh workflow run deploy-pages.yml --repo Hardonian/apex-career-readiness
```
