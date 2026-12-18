import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = join(import.meta.dirname, '..', 'dist', 'msal-angular-tester');
const manifestPath = join(output, 'package.json');
for (const file of ['msal-angular-tester.mjs', 'msal-angular-tester-playwright.mjs']) {
  const contents = await readFile(join(output, 'fesm2022', file), 'utf8');
  if (contents.includes('tslib')) throw new Error(`Cannot remove tslib: imported by ${file}`);
}
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
delete manifest.dependencies;
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
