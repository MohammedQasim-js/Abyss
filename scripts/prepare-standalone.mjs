import { cp, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const standaloneDir = path.join(root, '.next', 'standalone');

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function copyIntoStandalone(source, target) {
  if (!(await exists(source))) return false;
  await rm(target, { recursive: true, force: true });
  await cp(source, target, { recursive: true });
  return true;
}

if (!(await exists(path.join(standaloneDir, 'server.js')))) {
  console.error('Standalone server not found. Run "next build" with output: "standalone" first.');
  process.exit(1);
}

await copyIntoStandalone(
  path.join(root, '.next', 'static'),
  path.join(standaloneDir, '.next', 'static')
);
await copyIntoStandalone(path.join(root, 'public'), path.join(standaloneDir, 'public'));

console.log('Standalone bundle ready: .next/standalone');
