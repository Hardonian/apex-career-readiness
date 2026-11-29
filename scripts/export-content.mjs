#!/usr/bin/env node
/** Export the typed content layer to public/apex-content.json via Vite SSR. */
import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const mod = await server.ssrLoadModule('/src/content/export.ts');
  const payload = mod.APEX_CONTENT;
  const target = resolve(root, 'public/apex-content.json');
  const healthTarget = resolve(root, 'public/health.json');
  await mkdir(resolve(root, 'public'), { recursive: true });
  await writeFile(target, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  const health = {
    status: 'ok',
    appVersion: payload.appVersion,
    schemaVersion: payload.schemaVersion,
    zeroPii: true,
    pilotGatesVerified: payload.gateBaseline.verified,
    pilotGatesTotal: payload.gateBaseline.total,
    vaultPresent: payload.learners.vaultReceipt.present,
    vaultRequired: payload.learners.vaultReceipt.required,
    endpoints: ['./apex-content.json', './health.json', './manifest.webmanifest'],
  };
  await writeFile(healthTarget, JSON.stringify(health, null, 2) + '\n', 'utf8');
  console.log(
    `Exported ${target} & ${healthTarget}`,
    `appVersion=${payload.appVersion}`,
    `evidence=${payload.evidence.length}`,
    `gates=${payload.gates.length}`,
    `frameworks=${payload.frameworks.list.length}`,
  );
} finally {
  await server.close();
}
