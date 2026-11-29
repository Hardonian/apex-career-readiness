# Interoperability with an external Next.js build

## What was actually found

No Antigravity-authored or Next.js career-readiness repository exists in the Hardonian org or locally (checked by repo name, description and content on 2026-11-29). The only Next.js artifact related to this project is the live Fieldwork `/workspace/` application, mirrored at `hct-ametros-fieldwork/site/workspace/` and published at https://hardonian.github.io/hct-ametros-fieldwork/site/workspace/ .

Therefore no repo-to-repo connection was invented. This document defines the safe seam if a Next.js build does appear.

## Relationship, not redundancy

| Concern | `apex-career-readiness` (this repo) | A Next.js build, if one exists |
|---|---|---|
| Stack | Vite + React + TypeScript + Three.js, static output | Next.js, potentially SSR / server actions / API routes |
| Role | IDE-first simulation: 3D campus, six modes, gate board, commercial model, bilingual rehearsal studio | Dynamic workspace, authenticated views, server-backed persistence — only if genuinely needed |
| Content | Single typed source in `src/content/` | Must consume that source, never restate it |
| Deployment | GitHub Pages, public, secret-free | Its own host; no shared credentials |

These are complementary when Next.js provides server-side behaviour this static app deliberately does not have. They are redundant — and should not both exist — if a Next.js build reimplements the same zones, modes, gates, evidence register or scorecard.

## Safe connection contract

1. Consume the exported contract: `https://hardonian.github.io/apex-career-readiness/apex-content.json` (source: `src/content/export.ts`, regenerated with `npm run export:content`).
2. Treat evidence IDs (`EV-001` … `EV-024`) as canonical keys. Do not copy claim text into another codebase.
3. Preserve the seven-state evidence enum and the Current Reality / Future Horizon filter semantics.
4. Keep `gateBaseline.verified = 0`, `total = 9`, and owners unassigned. A demonstration or framework alignment never promotes a gate.
5. The private vault URL is `null` in public data. Do not add it, and do not bundle learner documents into a public Next.js build.
6. Do not add credentials, live API stubs or scripted "adaptive" replies to either build.
7. If you link back, use the published URLs: https://hardonian.github.io/apex-career-readiness/ and https://hardonian.github.io/hct-ametros-fieldwork/ .

`src/tests/content-contract.test.ts` enforces items 3–5 on every commit.

## What this repo deliberately did not do

- No migration to Next.js. The Vite build, tests and Pages deployment are green.
- No merge of repositories with an unseen codebase.
- No claim that an Antigravity Next.js build exists or is related.
