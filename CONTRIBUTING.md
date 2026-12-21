# Contributing to msal-angular-tester

Discuss large public API changes in an issue before implementation.

## Setup and checks

Use Node 24 and npm 11. Run `npm ci` from the repository root. Install the .NET 10 SDK to run the Angular + .NET example and the NuGet companion. The libraries are in `packages/angular` and `packages/dotnet`; the working examples are in `apps/example`, `examples/angular`, and `examples/angular-dotnet`.

Run the same checks as the PR workflow:

```sh
npm run format:check
npm run lint
npm run build
npm run check:package
npm run test:types
node --test tests/release-version.test.mjs
npm run test:consumer
npm test
npm run test:example
npm run build:example
npm run check:production
npx playwright install chromium
npm run test:e2e
npm run test:angular-example
npm run build:angular-example
npm run check:production:angular-example
npm run test:e2e:angular-example
npm run build:dotnet-example
npm run test:dotnet-example
npm run test:angular-dotnet-example
npm run build:angular-dotnet-example
npm run check:production:angular-dotnet-example
npm run test:e2e:angular-dotnet-example
dotnet pack packages/dotnet/MsalAngularTester.AspNetCore.csproj --configuration Release --output artifacts
dotnet restore tests/dotnet-consumer/Consumer.csproj --force
dotnet build tests/dotnet-consumer/Consumer.csproj --configuration Release --no-restore
```

Run package and consumer checks in sequence because both use `dist/msal-angular-tester`. The Angular consumer installs the packed npm package in a fresh app; the .NET consumer restores the packed NuGet artifact from `artifacts`. See [testing](docs/TESTING.md) for the purpose of each gate.

## Testing client changes

Keep Angular's real MSAL service, guard, interceptor, broadcast service, and redirect component. Replace only `MSAL_INSTANCE`. Add unit coverage for public scenarios and event ordering. For browser bootstrap, guard, interceptor, or token changes, update the sample and Playwright coverage. Keep the e2e provider behind the Angular file replacement and check that test code is absent from the production bundle.

Document public behavior and migration steps. Never add real credentials or production tokens to fixtures. Use English for identifiers, comments, commits, and PR descriptions. Preserve unrelated changes.

## Pull requests

Keep each PR focused. Explain the user-visible change, public API and compatibility impact, and checks run. Follow the [PR template](.github/PULL_REQUEST_TEMPLATE.md). By contributing, you agree that your contribution is licensed under [MIT](LICENSE). Report security issues privately as described in [SECURITY.md](SECURITY.md).
