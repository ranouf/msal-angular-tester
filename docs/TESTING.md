# Testing and sample application

The [example application](../apps/example) is a runnable Angular 22 sample using the real MSAL Angular service, guard, interceptor, broadcast service, and redirect component. Its normal provider configures the real MSAL browser client. The dedicated e2e build swaps that provider for `provideMsalTesting` through an Angular file replacement; production builds do not include the testing client.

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

| Command                                                | What it verifies                                                                                               |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `npm run format:check` and `npm run lint`              | Formatting and static rules                                                                                    |
| `npm run build` and `npm run check:package`            | Angular Package Format output, exports, metadata, and package contents                                         |
| `npm run test:types`                                   | Strict compatibility with Playwright `Page` and `Disposable` and MSAL `AccountInfo`                            |
| `node --test tests/release-version.test.mjs`           | The NtumUI version formula and release edge cases                                                              |
| `npm test` and `npm run test:example`                  | Testing client and sample unit behavior                                                                        |
| `npm run test:consumer`                                | Packed package and Playwright helper compile in a new Angular application with its own MSAL Browser dependency |
| `npm run build:example` and `npm run check:production` | Production sample builds without the e2e test provider                                                         |
| `npm run test:e2e`                                     | Real guard and interceptor behavior in Chromium                                                                |

The [CI workflow](../.github/workflows/ci.yml) runs these checks for every PR and tests three supported combinations of MSAL Angular and MSAL Browser. After publication, the [release workflow](../.github/workflows/release.yml) installs the actual public npm version into an independent consumer and builds it.
