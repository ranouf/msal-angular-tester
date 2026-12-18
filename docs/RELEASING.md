# Releasing msal-angular-tester

The package started at `1.0.0`. The maintainer submitted this version manually with `npm publish ./dist/msal-angular-tester --access public`; npm reported success and the public registry confirmed it. This manually published version has no npm provenance attestation.

After each merge to `main`, `release.yml` computes the next version using the NtumUI formula: major from `packages/angular/package.json`, minor one greater than the highest tag for that major, and patch equal to the commit count reachable from the release commit. The workflow sets the package and lockfile version during its run so the tag points to the reviewed source commit. It validates the source, tags it, publishes through npm Trusted Publishing with provenance, installs the public version into an independent Angular consumer, and creates a GitHub release. It skips an npm version or GitHub release that already exists when retrying a tag.

npm Trusted Publishing is configured and valid for GitHub user `ranouf`, repository `msal-angular-tester`, workflow `release.yml`. The workflow has `id-token: write` and runs on GitHub-hosted Ubuntu. No npm token belongs in this repository. The [v1.2.4 workflow](https://github.com/ranouf/msal-angular-tester/actions/runs/50235733670) proved OIDC publication, provenance, public consumer installation, and GitHub release creation.

1. Merge a reviewed PR after [CI](../.github/workflows/ci.yml) passes. The release workflow starts automatically for a normal merge.
2. Confirm that the release workflow succeeds, `npm view msal-angular-tester@X.Y.Z` returns the expected version, the independent public consumer passes, and the GitHub release exists. npm may take several minutes to process a version; the workflow waits up to 30 minutes.
3. If a release fails after its tag was pushed, run `Publish npm release` manually with the existing `vX.Y.Z` tag. It skips a version already visible on npm and avoids recreating a GitHub release.

Never add credentials to the repository or workflows. npm versions cannot be republished.
