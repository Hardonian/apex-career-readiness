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
  await mkdir(resolve(root, 'public'), { recursive: true });
  await writeFile(target, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(
    `Exported ${target}`,
    `evidence=${payload.evidence.length}`,
    `gates=${payload.gates.length}`,
    `frameworks=${payload.frameworks.list.length}`,
  );
} finally {
  await server.close();
}
