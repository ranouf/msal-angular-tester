import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const output = join(import.meta.dirname, '..', 'dist', 'example', 'browser');
const files = (await readdir(output)).filter((name) => name.endsWith('.js'));
for (const file of files) {
  const contents = await readFile(join(output, file), 'utf8');
  if (contents.includes('msal-angular-tester') || contents.includes('__msalAngularTester')) {
    throw new Error(`Test package leaked into production bundle: ${file}`);
  }
}
