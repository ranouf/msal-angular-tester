# Releasing msal-angular-tester

The package starts at `1.0.0`. The maintainer submitted this version manually with `npm publish ./dist/msal-angular-tester --access public` and npm reported success. Verify its [public npm version](https://www.npmjs.com/package/msal-angular-tester/v/1.0.0) before treating publication as complete. This manually published version does not have an npm provenance attestation.

On the first merge to `main`, `release.yml` computes `1.0.0`, validates the source, tags it, skips npm publication if that version is already visible, installs the public version into an independent Angular consumer, and creates a GitHub release. If the registry version is absent, the workflow publishes it through Trusted Publishing with provenance. Subsequent merges follow the NtumUI formula: major from `packages/angular/package.json`, minor one greater than the highest tag for that major, and patch equal to the commit count reachable from the release commit. The workflow sets the package and lockfile version during its run so the tag points to the reviewed source commit.

Configure npm Trusted Publishing for GitHub user `ranouf`, repository `msal-angular-tester`, workflow `release.yml` before merging the first PR. The workflow has `id-token: write` and runs on GitHub-hosted Ubuntu. No npm token belongs in this repository. A trusted publisher connection should be validated by a successful OIDC publication of a later version; a skipped already-published `1.0.0` does not prove that OIDC works.

1. Merge a reviewed PR after [CI](../.github/workflows/ci.yml) passes. The release workflow starts automatically for a normal merge.
2. Confirm that the release workflow succeeds, `npm view msal-angular-tester@X.Y.Z` returns the expected version, the independent public consumer passes, and the GitHub release exists. npm may take several minutes to process a version; the workflow waits up to 30 minutes.
3. If a release fails after its tag was pushed, run `Publish npm release` manually with the existing `vX.Y.Z` tag. It skips a version already visible on npm and avoids recreating a GitHub release.

Never add credentials to the repository or workflows. npm versions cannot be republished.
