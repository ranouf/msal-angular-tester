# Testing and examples

The [example application](../apps/example) is a runnable Angular 22 sample using the real MSAL Angular service, guard, interceptor, broadcast service, and redirect component. Its normal provider configures the real MSAL browser client. The dedicated e2e build swaps that provider for `provideMsalTesting` through an Angular file replacement; production builds do not include the testing client.

The separate [Angular-only example](../examples/angular) covers guard, interceptor, and connected/signed-out component tests plus a Playwright scenario without an API. The [Angular + .NET example](../examples/angular-dotnet) adds a real ASP.NET Core `JwtBearer` API, xUnit unit and `WebApplicationFactory` integration tests, and Playwright role checks against Kestrel. Each example README lists its commands.

The [NuGet companion](../packages/dotnet/README.md) packages the test-host JWT issuer and endpoint used by the Angular + .NET example. The production API project does not reference it.

## Run the sample

```sh
npm ci
npm run build:example
npm run check:production
npx playwright install chromium
npm run test:e2e
```

The Playwright test starts the sample and a local test API. It injects a fake account and a token source before navigation, opens a protected route, and verifies that the real interceptor sends the test token to the API. The API and fake token are local test fixtures, not Microsoft Entra credentials.

## Validation gates

| Command                                                                                   | What it verifies                                                                                               |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run format:check` and `npm run lint`                                                 | Formatting and static rules                                                                                    |
| `npm run build` and `npm run check:package`                                               | Angular Package Format output, exports, metadata, and package contents                                         |
| `npm run test:types`                                                                      | Strict compatibility with Playwright `Page` and `Disposable` and MSAL `AccountInfo`                            |
| `node --test tests/release-version.test.mjs`                                              | The NtumUI version formula and release edge cases                                                              |
| `npm test` and `npm run test:example`                                                     | Testing client and sample unit behavior                                                                        |
| `npm run test:consumer`                                                                   | Packed package and Playwright helper compile in a new Angular application with its own MSAL Browser dependency |
| `npm run build:example` and `npm run check:production`                                    | Production sample builds without the e2e test provider                                                         |
| `npm run test:e2e`                                                                        | Real guard and interceptor behavior in Chromium                                                                |
| `npm run test:angular-example`, `npm run test:e2e:angular-example`                        | Angular-only unit and browser scenarios                                                                        |
| `npm run build:angular-example`, `npm run check:production:angular-example`               | Angular-only production isolation                                                                              |
| `npm run build:dotnet-example`, `npm run test:dotnet-example`                             | .NET API build, unit tests, and JWT integration tests                                                          |
| `npm run test:angular-dotnet-example`, `npm run test:e2e:angular-dotnet-example`          | Angular unit tests and browser checks against the real API                                                     |
| `npm run build:angular-dotnet-example`, `npm run check:production:angular-dotnet-example` | Angular + .NET production isolation                                                                            |

For the NuGet package, run `dotnet pack packages/dotnet/MsalAngularTester.AspNetCore.csproj --configuration Release --output artifacts`, then restore and build `tests/dotnet-consumer/Consumer.csproj`. That consumer installs the packed `.nupkg` from `artifacts` and compiles against its public API. The real API integration suite covers missing, invalid, role-restricted, endpoint-issued, multi-role, Entra-claim, expired, and named-profile tokens; Playwright reaches the same API through browser HTTP requests.

To verify the published package on .NET 11, use a separate package cache and nuget.org as the only source:

```sh
dotnet restore tests/dotnet-consumer/Consumer.csproj --force --source https://api.nuget.org/v3/index.json --packages artifacts/public-net11 -p:TargetFramework=net11.0
dotnet build tests/dotnet-consumer/Consumer.csproj --configuration Release --no-restore -p:TargetFramework=net11.0
```

The [CI workflow](../.github/workflows/ci.yml) runs these checks for every PR, with a separate NuGet package job, a job for each example, and three supported combinations of MSAL Angular and MSAL Browser. The [npm release workflow](../.github/workflows/release.yml) runs both examples before npm publication and builds an independent public npm consumer. The [NuGet release workflow](../.github/workflows/publish-nuget.yml) also runs the Angular + .NET browser checks, then builds an independent consumer against the public NuGet version.
