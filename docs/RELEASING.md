# Releasing msal-angular-tester

The package starts at `1.0.0`. On the first merge to `main`, `release.yml` publishes `1.0.0`. Later merges follow the NtumUI formula: major from `packages/angular/package.json`, minor one greater than the highest tag for that major, and patch equal to the commit count reachable from the release commit. The workflow updates the package manifest and lockfile during the run, tags the reviewed commit, publishes through npm Trusted Publishing with provenance, tests the version installed from the public registry in an independent Angular app, and creates a GitHub release.

Configure npm Trusted Publishing for GitHub user `ranouf`, repository `msal-angular-tester`, workflow `release.yml` before merging the first PR. No npm token belongs in this repository.

If a release fails after its tag is pushed, rerun `Publish npm release` using its existing `vX.Y.Z` tag. The workflow skips versions already visible on npm. npm versions cannot be republished.
