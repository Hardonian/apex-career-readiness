import type { ZoneId } from '../content/types';

export type CameraMode = 'orbit' | 'follow' | 'cinematic';
export type LightingPreset = 'night' | 'dusk' | 'day';
export type AvatarPersona = 'omar' | 'marian';
export type InputSource = 'pointer' | 'keyboard' | 'gamepad';

export interface BoardHudSummary {
  persona: AvatarPersona;
  handle: string;
  coatHex: string;
  currentLevel: 1 | 2 | 3 | 4 | 5;
  completedCount: number;
  totalNodes: number;
  focusHours: number;
  stipend: number;
  currency: 'CAD' | 'AED';
  credits: number;
  mood: 'thriving' | 'steady' | 'stretched' | 'burnout-risk';
  moodColorHex: string;
  moodLabelEn: string;
  activeZoneId: ZoneId;
}

export function defaultBoardHudSummary(persona: AvatarPersona): BoardHudSummary {
  return {
    persona,
    handle: persona === 'omar' ? 'Omar Haddad' : 'Marian Mansour',
    coatHex: persona === 'omar' ? '#E0A458' : '#a897c8',
    currentLevel: 1,
    completedCount: 0,
    totalNodes: 15,
    focusHours: 14,
    stipend: persona === 'omar' ? 420 : 1200,
    currency: persona === 'omar' ? 'CAD' : 'AED',
    credits: 0,
    mood: 'steady',
    moodColorHex: '#E0A458',
    moodLabelEn: 'Steady',
    activeZoneId: 'arrival',
  };
}

export interface EngineTelemetry {
  fps: number;
  frameTimeMs: number;
  p99FrameMs: number;
  drawCalls: number;
  triangles: number;
  pixelRatio: number;
  cameraMode: CameraMode;
  lighting: LightingPreset;
  activeInput: InputSource;
  avatarPos: [number, number];
  avatarHeading: number;
  nearZone: ZoneId | null;
}

export const KPI_TARGETS = {
  targetFps: 60,
  frameBudgetMs: 16.7,
  maxDrawCalls: 65,
  maxTriangles: 25000,
  initialJsGzipBudgetKb: 120,
} as const;

export type KpiGrade = 'optimal' | 'pass' | 'warn';

export interface KpiStatusRow {
  id: string;
  label: string;
  actual: string;
  target: string;
  grade: KpiGrade;
}

export function evaluateTelemetryKpis(t: EngineTelemetry): KpiStatusRow[] {
  const fpsGrade: KpiGrade = t.fps >= 55 ? 'optimal' : t.fps >= 30 ? 'pass' : 'warn';
  const frameGrade: KpiGrade = t.frameTimeMs <= 10 ? 'optimal' : t.frameTimeMs <= KPI_TARGETS.frameBudgetMs ? 'pass' : 'warn';
  const drawGrade: KpiGrade = t.drawCalls <= 45 ? 'optimal' : t.drawCalls <= KPI_TARGETS.maxDrawCalls ? 'pass' : 'warn';
  const triGrade: KpiGrade = t.triangles <= 15000 ? 'optimal' : t.triangles <= KPI_TARGETS.maxTriangles ? 'pass' : 'warn';

  return [
    {
      id: 'fps',
      label: 'Render cadence',
      actual: `${t.fps} FPS`,
      target: `≥ ${KPI_TARGETS.targetFps} FPS target`,
      grade: fpsGrade,
    },
    {
      id: 'frame-time',
      label: 'Frame budget',
      actual: `${t.frameTimeMs.toFixed(1)} ms (p99 ${t.p99FrameMs.toFixed(1)} ms)`,
      target: `≤ ${KPI_TARGETS.frameBudgetMs} ms`,
      grade: frameGrade,
    },
    {
      id: 'draw-calls',
      label: 'Instanced draw calls',
      actual: `${t.drawCalls} calls`,
      target: `≤ ${KPI_TARGETS.maxDrawCalls} calls`,
      grade: drawGrade,
    },
    {
      id: 'triangles',
      label: 'Geometry budget',
      actual: `${(t.triangles / 1000).toFixed(1)}k tris`,
      target: `≤ ${KPI_TARGETS.maxTriangles / 1000}k tris`,
      grade: triGrade,
    },
  ];
}

export interface DevMilestone {
  id: 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9' | 'M10' | 'M11' | 'M12' | 'M13';
  title: string;
  status: 'complete';
  deliverables: string;
  verification: string;
}

/**
 * Software & Simulation Engineering milestones only.
 * Explicitly distinct from HCT institutional pilot gates (G-01..G-09, 0/9 verified).
 */
export const DEV_MILESTONES: DevMilestone[] = [
  {
    id: 'M1',
    title: 'Core Architecture & Evidence Discipline',
    status: 'complete',
    deliverables: 'Single typed content layer (src/content/), Current Reality vs Future Horizon filtering, 9-gate DAG, zero-score/zero-owner baselines.',
    verification: 'integrity.test.ts + gates.test.ts',
  },
  {
    id: 'M2',
    title: 'Bilingual 4-Stage Studio & 7-Domain Moderation',
    status: 'complete',
    deliverables: 'English/Arabic RTL rehearsal engine, Omar & Marian role-pack comparator, 7 HCT domains, NACE/VALUE/QFEmirates crosswalk, formula-safe CSV/JSON exports.',
    verification: 'studio.test.ts + frameworks.test.ts',
  },
  {
    id: 'M3',
    title: '3-Repo Cryptographic Sync & Zero-Vuln Toolchain',
    status: 'complete',
    deliverables: 'Vite 8.4 + Vitest 5.1 + Node 22 CI, 0 npm vulnerabilities, zero-PII vault receipt bridge (sync-evidence-receipt.mjs), cross-repo SHA-256 verifier.',
    verification: 'npm audit + check-interconnect.py',
  },
  {
    id: 'M4',
    title: 'AAAA Spatial Campus, A* Pathfinding & Multi-Modal Rig',
    status: 'complete',
    deliverables: 'Articulated Omar/Marian avatar, 8-way octile A* pathfinding, WASD/click-to-walk/Gamepad/touch-pinch controls, Orbit/Follow/Tour cameras, Night/Dusk/Day lighting, instanced scenery, procedural Web Audio.',
    verification: 'navigation.test.ts + Three.js build',
  },
  {
    id: 'M5',
    title: 'Telemetry HUD, Accessibility & Gold Master CI',
    status: 'complete',
    deliverables: 'Interactive SVG minimap, proximity prompt ([E]), live FPS/draw-call/frame-time telemetry HUD, Adaptive DRS, full keyboard/reduced-motion/non-3D parity.',
    verification: 'kpis.test.ts + GitHub Actions CI',
  },
  {
    id: 'M6',
    title: 'Multi-Level Career Life Board, Socio-Emotional Sims Engine & Pre/Post Personalization',
    status: 'complete',
    deliverables: 'Bilingual 5-level/15-tile co-op life board, Focus Hours + CAD/AED currency economy, 4 Sims socio-emotional motives, 3D Plumbob mood indicator, and Pre/Post personalization synthesis.',
    verification: 'lifeBoard.test.ts + bundle budget check',
  },
  {
    id: 'M7',
    title: 'Infrastructure Blueprint, Sovereign FinOps & Health/CSP/PWA',
    status: 'complete',
    deliverables: 'Three inspectable hosting topologies (Static Live, LTI Staging, UAE Sovereign Prod), cohort FinOps calculator synced to Commercial Simulator, strict CSP, manifest.webmanifest, and CI-verified health.json.',
    verification: 'infraDesignGtm.test.ts + Playwright live endpoint check',
  },
  {
    id: 'M8',
    title: 'Dual-Surface Design System, Print Brief & Accessibility Governance',
    status: 'complete',
    deliverables: 'Dark Obsidian & Daylight Archival dual-theme token switch, seven semantic evidence-state tokens, WCAG 2.2 AA contrast, EN/AR RTL parity, and clean @media print executive brief.',
    verification: 'infraDesignGtm.test.ts + theme toggle E2E QA',
  },
  {
    id: 'M9',
    title: 'End-to-End Tri-Party GTM Playbook & 3-Year Funnel Deal Desk',
    status: 'complete',
    deliverables: 'Four gate-governed rollout waves (W0-W3), 3-year institutional funnel & packaging desk with payback estimator, HCT x Ametros x McGraw Hill RACI, stakeholder objection playbook, and CSV/Markdown exports.',
    verification: 'infraDesignGtm.test.ts + GTM UI E2E QA',
  },
  {
    id: 'M10',
    title: 'Portable CLR 2.0 Verifiable Competency Wallet & Tamper Verifier (Horizon)',
    status: 'complete',
    deliverables: 'Illustrative W3C/CLR 2.0 JSON-LD minting with fail-closed IE exclusion, zero-PII supervisor SHA-256 commitment, FIPS 180-4 SHA-256 verification, and interactive tamper simulation.',
    verification: 'horizonDerivatives.test.ts + HorizonLabPanel E2E',
  },
  {
    id: 'M11',
    title: 'Stateful WorkWorld Operational Ledger & Invariant Sandbox (Horizon)',
    status: 'complete',
    deliverables: 'Operational state machine for Omar (partner workbook denominator normalization) and Marian (Dubai dispatch queue exceptions) grading four business-state invariants.',
    verification: 'horizonDerivatives.test.ts + HorizonLabPanel E2E',
  },
  {
    id: 'M12',
    title: 'Staged Gate Real-Options Valuation & K-Anonymous Skill-Gap Graph (Horizon)',
    status: 'complete',
    deliverables: 'G-09 kill-switch option pricing vs multi-year lock-in, template-reuse onboarding savings curve, k >= 25 regional 7-domain skill-gap intelligence, and Horizon strategic dossier exports.',
    verification: 'horizonDerivatives.test.ts + HorizonLabPanel E2E',
  },
  {
    id: 'M13',
    title: 'Fieldwork Ecosystem, Zero-404 Pages Mirror & Security Hygiene Parity',
    status: 'complete',
    deliverables: 'Aligned EV-008 mediaShard 64-char hashes and chapters, DOC-01..DOC-06 and persona crosswalks, GO_LIVE_READINESS.md, SECURITY.md, noindex/Disallow: / policy, and live Fieldwork Pages links.',
    verification: 'integrity.test.ts + check-interconnect.py + Fieldwork verify.py',
  },
];
