import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
register(pathToFileURL(path.join(ROOT, 'scripts', 'test-ts-loader.mjs')).href);

const tests = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.test.ts')) tests.push(full);
  }
}

for (const scanRoot of ['lib', 'components', 'app']) {
  const dir = path.join(ROOT, scanRoot);
  if (fs.existsSync(dir)) walk(dir);
}

for (const file of tests.sort()) {
  await import(pathToFileURL(file).href);
}
console.log(`Loaded ${tests.length} test files`);
