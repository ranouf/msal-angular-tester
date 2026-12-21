# msal-angular-tester

[![npm version](https://img.shields.io/npm/v/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![NuGet version](https://img.shields.io/nuget/v/MsalAngularTester.AspNetCore)](https://www.nuget.org/packages/MsalAngularTester.AspNetCore)
[![CI](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![license](https://img.shields.io/npm/l/msal-angular-tester)](LICENSE)
[![npm provenance](https://img.shields.io/badge/npm-provenance-enabled-blue)](https://www.npmjs.com/package/msal-angular-tester)

Test Angular applications using the real MSAL Angular service, guard, interceptor, broadcast service, and redirect component. The npm package replaces only `MSAL_INSTANCE`; the optional NuGet companion issues test JWTs for an ASP.NET Core API using the real `JwtBearer` handler. Neither package belongs in a production build.

## Install

For Angular unit and Playwright tests:

```sh
npm install -D msal-angular-tester
```

For a .NET test host that validates signed tokens:

```sh
dotnet add path/to/YourApi.Tests.csproj package MsalAngularTester.AspNetCore
```

## Quick start

In Angular tests, call `provideMsalTesting()` while keeping the real MSAL Angular providers. For browser tests, install a scenario with `installMsalTesting(page, options)` before navigation. The [npm consumer guide](packages/angular/README.md) contains the complete setup, tested scenarios, API reference, and limitations. See [migration guidance](docs/MIGRATING.md) when upgrading.

For an ASP.NET Core API, configure the test host with `UseMsalTestingTokens` and issue tokens through `MsalTestTokenIssuer`. The [.NET consumer guide](packages/dotnet/README.md) shows the host setup, Entra claims, named scenarios, and endpoint response options. The [Angular + .NET example](examples/angular-dotnet) exercises both packages against a real API without intercepted browser requests.

## Compatibility

| Package                        | Supported range                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Angular core, common, router   | `^22.0.0`                                                                                             |
| `@azure/msal-angular`          | `^6.0.0`                                                                                              |
| `@azure/msal-browser`          | `^5.17.0`                                                                                             |
| `playwright-core`              | `^1.66.0`, optional for the npm `/playwright` entrypoint                                              |
| Node.js                        | `>=22.14.0` (Node 24 in CI)                                                                           |
| `MsalAngularTester.AspNetCore` | `net10.0` and later (also verified with .NET 11); ASP.NET Core `JwtBearer` and `TestHost` `>=10.0.16` |

The .NET package is for test projects only. It is independent of the npm package's version and does not add a .NET dependency to Angular applications.

The .NET 11 compatibility check restores the published NuGet package into the [independent consumer](tests/dotnet-consumer) and builds it for `net11.0`; the command is in the [testing guide](docs/TESTING.md).

## Repository

- [`packages/angular`](packages/angular): npm library and the canonical Angular consumer guide.
- [`packages/dotnet`](packages/dotnet): NuGet test-host library and its consumer guide.
- [`apps/example`](apps/example): sample with separate production and e2e providers.
- [`examples/angular`](examples/angular): Angular-only unit and Playwright tests.
- [`examples/angular-dotnet`](examples/angular-dotnet): Angular, ASP.NET Core, xUnit, and Playwright integration tests.
- [`tests/e2e`](tests/e2e): browser coverage of the real MSAL guard, interceptor, and sample API.
- [`tests/dotnet-consumer`](tests/dotnet-consumer): independent `PackageReference` compilation against the packed and public NuGet package.

For contribution and maintenance, see [CONTRIBUTING.md](CONTRIBUTING.md), [testing](docs/TESTING.md), [automation](docs/AUTOMATION.md), [releasing](docs/RELEASING.md), [support](docs/SUPPORT.md), [migration](docs/MIGRATING.md), [security](SECURITY.md), [code of conduct](CODE_OF_CONDUCT.md), and the [changelog](CHANGELOG.md). The [acceptance record](docs/ACCEPTANCE.md) covers the initial npm release.

MIT licensed.
