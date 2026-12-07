import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const MODULE_ORDER = [
  'src/config.js',
  'src/levels.js',
  'src/state.js',
  'src/audio.js',
  'src/physics.js',
  'src/thermopile.js',
  'src/engine.js',
  'src/input.js',
  'src/renderer.js',
  'src/hud.js',
  'src/main.js',
];

function stripImportsAndExports(source) {
  return source
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
    .replace(/^\s*export\s+(?=(?:const|let|var|function|class|async\s+function)\b)/gm, '');
}

async function build() {
  const chunks = ['(() => {\n"use strict";\n'];
  for (const rel of MODULE_ORDER) {
    const raw = await fs.readFile(path.join(rootDir, rel), 'utf8');
    chunks.push(`// --- ${rel} ---\n`);
    chunks.push(stripImportsAndExports(raw.replace(/\r\n/g, '\n')));
    chunks.push('\n');
  }
  chunks.push('})();\n');

  const outDir = path.join(rootDir, 'dist');
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, 'ember-thermopile.js');
  await fs.writeFile(outPath, chunks.join(''), 'utf8');
  console.log(`Built standalone bundle: ${outPath}`);
}

build();
