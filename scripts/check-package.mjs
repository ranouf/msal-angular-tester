import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'dist', 'msal-angular-tester');
const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
if (manifest.name !== 'msal-angular-tester') throw new Error('Unexpected package name');
if (manifest.dependencies && Object.keys(manifest.dependencies).length)
  throw new Error('Unexpected runtime dependency');
for (const entry of ['.', './playwright']) {
  const definition = manifest.exports?.[entry];
  if (!definition?.default || !definition?.types) throw new Error(`Missing export ${entry}`);
  await stat(join(root, definition.default));
  await stat(join(root, definition.types));
}
for (const name of [
  '@angular/core',
  '@angular/common',
  '@angular/router',
  '@azure/msal-browser',
  '@azure/msal-angular',
]) {
  if (!manifest.peerDependencies?.[name]) throw new Error(`Missing peer ${name}`);
}
