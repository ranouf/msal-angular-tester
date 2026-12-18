import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

export function computeReleaseVersion(sourceVersion, tags, commitCount) {
  const source = /^(\d+)\.(\d+)\.(\d+)$/.exec(sourceVersion);
  if (!source) throw new Error('The package version must be numeric major.minor.patch');
  if (!Number.isSafeInteger(commitCount) || commitCount < 1) {
    throw new Error('The commit count must be a positive integer');
  }

  const major = Number(source[1]);
  const initialMinor = Number(source[2]);
  let latestMinor = initialMinor - 1;
  let hasMajorTag = false;
  for (const tag of tags) {
    const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag);
    if (match && Number(match[1]) === major) {
      hasMajorTag = true;
      latestMinor = Math.max(latestMinor, Number(match[2]));
    }
  }
  if (!hasMajorTag) return sourceVersion;
  return `${major}.${latestMinor + 1}.${commitCount}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const root = resolve(import.meta.dirname, '..');
  const manifest = JSON.parse(readFileSync(resolve(root, 'packages/angular/package.json'), 'utf8'));
  const tags = execFileSync('git', ['tag', '--list', 'v*.*.*'], {
    cwd: root,
    encoding: 'utf8',
  })
    .trim()
    .split(/\r?\n/);
  const commitCount = Number(
    execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  );
  process.stdout.write(`${computeReleaseVersion(manifest.version, tags, commitCount)}\n`);
}
