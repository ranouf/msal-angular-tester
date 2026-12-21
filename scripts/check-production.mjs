import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';

const project = process.argv[2] ?? 'example';
if (!/^[a-z0-9-]+$/.test(project)) throw new Error('Expected an Angular project name');
const output = join(import.meta.dirname, '..', 'dist', project, 'browser');
const files = (await readdir(output)).filter((name) => name.endsWith('.js'));
for (const file of files) {
  const contents = await readFile(join(output, file), 'utf8');
  if (contents.includes('msal-angular-tester') || contents.includes('__msalAngularTester')) {
    throw new Error(`Test package leaked into production bundle: ${file}`);
  }
}
