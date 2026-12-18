import assert from 'node:assert/strict';
import test from 'node:test';
import { computeReleaseVersion } from '../scripts/release-version.mjs';
import { applyReleaseVersion } from '../scripts/set-release-version.mjs';

test('uses the next minor tag and the release commit count like HealthPulse', () => {
  assert.equal(
    computeReleaseVersion('1.0.0', ['v1.0.0', 'v1.2.37', 'v1.1.24', 'v2.9.100'], 58),
    '1.3.58',
  );
});

test('starts at the source version when this major has no tag', () => {
  assert.equal(computeReleaseVersion('1.0.0', [], 2), '1.0.0');
  assert.equal(computeReleaseVersion('2.0.0', ['v1.9.90'], 61), '2.0.0');
});

test('rejects a nonnumeric source version or missing commit count', () => {
  assert.throws(() => computeReleaseVersion('1.0.0-beta', [], 5));
  assert.throws(() => computeReleaseVersion('1.0.0', [], 0));
});

test('sets the published workspace version in both manifests', () => {
  const updated = applyReleaseVersion(
    { name: 'msal-angular-tester', version: '1.0.0' },
    { packages: { 'packages/angular': { name: 'msal-angular-tester', version: '1.0.0' } } },
    '1.1.42',
  );
  assert.equal(updated.manifest.version, '1.1.42');
  assert.equal(updated.lock.packages['packages/angular'].version, '1.1.42');
});
