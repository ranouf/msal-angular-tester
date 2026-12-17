import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';

export function applyReleaseVersion(manifest, lock, version) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected numeric major.minor.patch');
  if (lock.packages?.['packages/angular']?.name !== manifest.name) {
    throw new Error('Workspace lockfile does not match the package manifest');
  }
  return {
    manifest: { ...manifest, version },
    lock: {
      ...lock,
      packages: {
        ...lock.packages,
        'packages/angular': { ...lock.packages['packages/angular'], version },
      },
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const version = process.argv[2];
  if (!version) throw new Error('Pass a release version');
  const root = resolve(import.meta.dirname, '..');
  const manifestPath = resolve(root, 'packages/angular/package.json');
  const lockPath = resolve(root, 'package-lock.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const lock = JSON.parse(await readFile(lockPath, 'utf8'));
  const updated = applyReleaseVersion(manifest, lock, version);
  await writeFile(manifestPath, `${JSON.stringify(updated.manifest, null, 2)}\n`);
  await writeFile(lockPath, `${JSON.stringify(updated.lock, null, 2)}\n`);
  process.stdout.write(`Set msal-angular-tester to ${version}\n`);
}
