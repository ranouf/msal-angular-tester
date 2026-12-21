# Version and support policy

The current release line targets Angular 22, MSAL Angular 6, and MSAL Browser 5.17 or newer within major 5. The optional Playwright entry point targets `playwright-core` 1.66 or newer within major 1. Repository development and CI use Node 24 and npm 11.

The Angular + .NET example and the optional `MsalAngularTester.AspNetCore` NuGet companion use .NET 10. .NET is not a dependency of the npm package. The NuGet companion has independent versioning and is intended only for .NET test projects. Its test host validates test-signed JWTs with the real `JwtBearer` handler.

Compatibility claims are checked against the versions in the CI matrix and a separate consumer that installs the built npm package. The sample's production build is scanned for test-only code. A range in `peerDependencies` describes installation compatibility; it does not claim that every version in the range has been tested individually.

Security fixes and bug fixes target the latest published `1.x` release. Each release supersedes the previous one for maintenance purposes. Older releases remain available on npm, but are not separately maintained; upgrade to the latest release to receive fixes. There is no fixed support period for a past release.

An Angular or MSAL major upgrade requires a new compatibility review, a CI matrix update, and a documented migration path. Changes to the supported major versions will be announced in the changelog and package README before publication. See [SECURITY.md](../SECURITY.md) for private vulnerability reports and [RELEASING.md](RELEASING.md) for the release process.
