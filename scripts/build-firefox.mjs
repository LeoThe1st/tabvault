#!/usr/bin/env node
// Пост-процесс: берёт собранный Chrome MV3 dist/ и копирует в dist-firefox/
// с манифестом, адаптированным под Firefox 128+ (см. firefox-manifest.mjs).

import fs from 'node:fs/promises';
import path from 'node:path';
import { toFirefoxManifest } from './firefox-manifest.mjs';

const SRC = 'dist';
const DST = 'dist-firefox';

const srcExists = await fs.stat(SRC).then(() => true).catch(() => false);
if (!srcExists) {
  console.error(`✗ ${SRC}/ not found — run "npm run build" first.`);
  process.exit(1);
}

await fs.rm(DST, { recursive: true, force: true });
await fs.cp(SRC, DST, { recursive: true });

const manifestPath = path.join(DST, 'manifest.json');
const manifest = toFirefoxManifest(JSON.parse(await fs.readFile(manifestPath, 'utf-8')));
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

const gecko = manifest.browser_specific_settings.gecko;
console.log(`✓ Firefox build ready at ${DST}/`);
console.log(`  - gecko.id = ${gecko.id}, strict_min_version = ${gecko.strict_min_version}`);
console.log(`  - background.scripts = ${JSON.stringify(manifest.background?.scripts)}`);
