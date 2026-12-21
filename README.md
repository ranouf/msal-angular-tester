# msal-angular-tester

[![npm version](https://img.shields.io/npm/v/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![CI](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![license](https://img.shields.io/npm/l/msal-angular-tester)](LICENSE)
[![npm provenance](https://img.shields.io/badge/npm-provenance-enabled-blue)](https://www.npmjs.com/package/msal-angular-tester)
[![Angular example](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg?job=angular-example)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)
[![Angular + .NET example](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg?job=angular-dotnet-example)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)

Test an Angular application that uses the real `MsalService`, `MsalGuard`, `MsalInterceptor`, `MsalBroadcastService`, and `MsalRedirectComponent`, without contacting Microsoft Entra ID. The package replaces only the `MSAL_INSTANCE` injection token with a programmable `IPublicClientApplication` implementation.

## Contents

- [Why this package](#why-this-package)
- [Workspace](#workspace)
- [Compatibility](#compatibility)
- [Quick start](#quick-start)
- [Unit test scenarios](#unit-test-scenarios)
- [Playwright](#playwright)
- [Public API](#public-api)
- [FAQ and troubleshooting](#faq-and-troubleshooting)
- [Limits](#limits)
- [Development and release](#development-and-release)

## Why this package

Keep your application's MSAL Angular wiring in tests: the real guard decides whether a route opens, the real interceptor attaches a token, and the real broadcast service receives events. You control accounts and token outcomes through `MsalTester`, or supply a page scenario before navigation through the Playwright helper. The test client makes no call to Microsoft Entra ID. The repository includes a tested [Angular-only example](examples/angular) and an [Angular + .NET example](examples/angular-dotnet) with a real JWT bearer API.

The repository contains an Angular Package Format [npm package](https://www.npmjs.com/package/msal-angular-tester), a [working sample application](apps/example), and CI that tests the built package in a separate Angular consumer. The [release workflow](.github/workflows/release.yml) publishes validated merges to `main` through npm Trusted Publishing.

## Workspace

- [`packages/angular`](packages/angular): public library, npm README, and optional Playwright entrypoint.
- [`packages/dotnet`](packages/dotnet): NuGet test-host companion for real ASP.NET Core JWT validation.
- [`apps/example`](apps/example): real MSAL configuration for production and a separate test provider for browser tests.
- [`examples/angular`](examples/angular): Angular-only application with unit and Playwright tests.
- [`examples/angular-dotnet`](examples/angular-dotnet): Angular application, real ASP.NET Core `JwtBearer` API, xUnit integration tests, and browser tests.
- [`tests/e2e`](tests/e2e): Playwright coverage of the real guard, interceptor, protected route, and local test API.
- [`docs/TESTING.md`](docs/TESTING.md): sample instructions and validation gates.
- [`docs/AUTOMATION.md`](docs/AUTOMATION.md): PR validation, Dependabot, failure alerts, and repository settings.
- [`docs/RELEASING.md`](docs/RELEASING.md): versioning, trusted publishing, retry, and public artifact verification.
- [`docs/MIGRATING.md`](docs/MIGRATING.md): consumer upgrade guidance.
- [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md): 1.0.0 evidence and pending release checks.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [docs/SUPPORT.md](docs/SUPPORT.md), and [CHANGELOG.md](CHANGELOG.md) for the contributor process, private reports, version support, and release changes.

## Compatibility

| Package                      | Supported range                       |
| ---------------------------- | ------------------------------------- |
| Angular core, common, router | `^22.0.0`                             |
| `@azure/msal-angular`        | `^6.0.0`                              |
| `@azure/msal-browser`        | `^5.17.0`                             |
| `playwright-core`            | `^1.66.0`, optional for `/playwright` |
| Node.js                      | `>=22.14.0` (Node 24 in CI)           |

MSAL Angular 6 supports Angular 22. MSAL Angular 5 belongs to the Angular 19–21 support line and is not claimed by this release.

## Quick start

```sh
npm install -D msal-angular-tester
```

Your application keeps its existing Angular and MSAL peer packages. Configure the real `MsalService` with a test instance in a unit test:

```ts
import { TestBed } from '@angular/core/testing';
import { MsalService } from '@azure/msal-angular';
import { provideMsalTesting, MsalTester } from 'msal-angular-tester';

it('has a test account', () => {
  TestBed.configureTestingModule({ providers: [provideMsalTesting(), MsalService] });
  const tester = TestBed.inject(MsalTester);
  tester.isLoggedIn();
  tester.acquireTokenSucceeds('test-token');
  expect(TestBed.inject(MsalService).instance.getAllAccounts()).toHaveLength(1);
});
```

Keep this setup in test code only. For browser tests, see [Playwright](#playwright) and the dedicated e2e provider below.

## Unit test scenarios

`MsalTester` provides `isLoggedIn(account?)`, `isLoggedOut()`, `setAccounts(accounts, activeAccount?)`, `loginSucceeds(account?)`, `loginFails(error?)`, `acquireTokenSucceeds(tokenSource)`, `acquireTokenRequiresInteraction()`, `acquireTokenFails(error)`, `tokenExpires()`, and `logoutSucceeds()`.

`createTestAccount(overrides?)` and `createAuthenticationResult(account?, overrides?)` make typed MSAL values. The default account and token are fake and have no authentication value.

`tokenSource` can be a literal string, a sync or async function returning a string, or `{ url: string }`. The URL is fetched when a token is acquired and its response body is used as the token. Your test host can issue a signed token for an API that validates it; this package neither signs nor validates tokens.

The following snippets are independent unit tests. They assume the [quick-start TestBed setup](#quick-start) and the relevant Angular testing imports. For guard and interceptor tests, configure the real MSAL Angular providers as follows (from the [working integration test](examples/angular/src/app/msal-integration.spec.ts)):

```ts
@Component({ standalone: true, template: 'Private page' })
class PrivatePage {}

TestBed.configureTestingModule({
  providers: [
    provideMsalTesting(),
    MsalService,
    MsalBroadcastService,
    MsalGuard,
    { provide: MSAL_GUARD_CONFIG, useValue: { interactionType: InteractionType.Popup } },
    {
      provide: MSAL_INTERCEPTOR_CONFIG,
      useValue: {
        interactionType: InteractionType.Popup,
        protectedResourceMap: new Map([['/api/private', ['api.read']]]),
      },
    },
    { provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
    provideHttpClient(withInterceptorsFromDi()),
    provideHttpClientTesting(),
    provideRouter([{ path: 'private', component: PrivatePage, canActivate: [MsalGuard] }]),
  ],
});
```

Import those symbols from `@azure/msal-angular`, `@azure/msal-browser`, `@angular/common/http`, `@angular/common/http/testing`, and `@angular/router` as in the linked test. Each scenario below is covered by a repository test with the real MSAL Angular classes. In snippets using `service`, set `const service = TestBed.inject(MsalService)` in that test.

### Protected route: signed in or signed out

Register a route with `canActivate: [MsalGuard]` and `MSAL_GUARD_CONFIG` in the test. Then test both paths:

```ts
it('opens the route for a signed-in account', async () => {
  const tester = TestBed.inject(MsalTester);
  tester.isLoggedIn();
  expect(await TestBed.inject(Router).navigateByUrl('/private')).toBe(true);
});

it('starts login for a signed-out account', async () => {
  const tester = TestBed.inject(MsalTester);
  tester.isLoggedOut();
  const login = vi.spyOn(TestBed.inject(MsalService), 'loginPopup');
  await TestBed.inject(Router).navigateByUrl('/private');
  expect(login).toHaveBeenCalled();
});
```

See the [guard unit tests](examples/angular/src/app/msal-integration.spec.ts).

### Interceptor: attach a token only to protected requests

Configure the real `MsalInterceptor` with a `protectedResourceMap` entry for `/api/private`, and use Angular's `HttpTestingController`:

```ts
tester.isLoggedIn();
tester.acquireTokenSucceeds('test-token');
const http = TestBed.inject(HttpClient);
const controller = TestBed.inject(HttpTestingController);
const request = firstValueFrom(http.get('/api/private'));
await new Promise((resolve) => setTimeout(resolve, 0));
const privateRequest = controller.expectOne('/api/private');
expect(privateRequest.request.headers.get('Authorization')).toBe('Bearer test-token');
privateRequest.flush({ ok: true });
await request;
```

The [interceptor unit test](examples/angular/src/app/msal-integration.spec.ts) also checks that an unprotected request has no authorization header.

### Failed login, expired token, and interaction required

```ts
tester.loginFails(new Error('denied'));
await expect(firstValueFrom(service.loginPopup())).rejects.toThrow('denied');

tester.isLoggedIn();
let generation = 0;
tester.acquireTokenSucceeds(() => `token-${++generation}`);
const request = { scopes: ['api.read'] };
expect((await firstValueFrom(service.acquireTokenSilent(request))).accessToken).toBe('token-1');
tester.tokenExpires();
expect((await firstValueFrom(service.acquireTokenSilent(request))).accessToken).toBe('token-2');
tester.acquireTokenRequiresInteraction();
await expect(firstValueFrom(service.acquireTokenSilent(request))).rejects.toBeInstanceOf(
  InteractionRequiredAuthError,
);
```

See the [login and token tests](packages/angular/src/lib/msal-tester.spec.ts).

### Popup, redirect, multiple accounts, and logout

```ts
const first = createTestAccount({ homeAccountId: 'first', username: 'first@example.invalid' });
const second = createTestAccount({ homeAccountId: 'second', username: 'second@example.invalid' });
tester.setAccounts([first, second], first);
expect(service.instance.getAllAccounts()).toHaveLength(2);
service.instance.setActiveAccount(second);
expect(
  (await firstValueFrom(service.acquireTokenSilent({ scopes: ['api.read'] }))).account,
).toEqual(second);

tester.loginSucceeds(first);
expect((await firstValueFrom(service.loginPopup())).account).toEqual(first);
await service.instance.loginRedirect();
expect((await service.instance.handleRedirectPromise())?.account).toEqual(first);
await firstValueFrom(service.logoutPopup());
expect(service.instance.getAllAccounts()).toHaveLength(0);
```

`setAccounts` replaces the test account list and defaults the active account to the first item. Changing the active account clears the cached test token. The [account and redirect tests](packages/angular/src/lib/msal-tester.spec.ts) and [logout test](packages/angular/src/lib/msal-tester.spec.ts) cover these calls.

### Broadcast events

```ts
const events: string[] = [];
const subscription = TestBed.inject(MsalBroadcastService).inProgress$.subscribe((status) =>
  events.push(status),
);
tester.loginSucceeds();
await firstValueFrom(service.loginPopup());
expect(events.at(-1)).toBe(InteractionStatus.None);
subscription.unsubscribe();
```

The [event test](packages/angular/src/lib/msal-tester.spec.ts) also verifies MSAL's event order. `MsalBroadcastService` is the real service from `@azure/msal-angular`.

## Playwright

The optional `msal-angular-tester/playwright` entrypoint provides `installMsalTesting(page, options)`. Call it before `page.goto`:

```ts
import { test } from '@playwright/test';
import { installMsalTesting } from 'msal-angular-tester/playwright';

test('protected page', async ({ page }) => {
  await installMsalTesting(page, {
    account: {
      homeAccountId: 'e2e-home',
      localAccountId: 'e2e-local',
      environment: 'login.microsoftonline.com',
      tenantId: 'e2e-tenant',
      username: 'e2e@example.invalid',
      idTokenClaims: {},
    },
    tokenUrl: '/test-token',
  });
  await page.goto('/');
  await page.goto('/protected'); // Directly load a protected route after navigation.
  // The init script remains active on both navigations.
});
```

The init script remains active for every navigation on the page until `disposable.dispose()` is called. Call `dispose()` only when you want to simulate a page without the test scenario. The helper does not intercept API requests.

Create a dedicated e2e provider that reads the scenario at application bootstrap:

```ts
import { provideMsalTesting, type TokenSource } from 'msal-angular-tester';

declare global {
  interface Window {
    __msalAngularTester?: {
      account?: import('@azure/msal-browser').AccountInfo;
      token?: string;
      tokenUrl?: string;
    };
  }
}

const scenario = window.__msalAngularTester;
const tokenSource: TokenSource = scenario?.tokenUrl
  ? { url: scenario.tokenUrl }
  : (scenario?.token ?? 'example-token');
export const authProviders = [provideMsalTesting({ account: scenario?.account, tokenSource })];
```

Keep the normal provider real and replace its file only in an e2e Angular configuration:

```json
"e2e": {
  "fileReplacements": [
    {
      "replace": "apps/example/src/app/auth.providers.ts",
      "with": "apps/example/src/app/auth.providers.e2e.ts"
    }
  ]
}
```

Adapt the paths to your app. See the working [example provider](apps/example/src/app/auth.providers.e2e.ts), [Angular configuration](angular.json), and [real provider](apps/example/src/app/auth.providers.ts). The repository's `npm run check:production` scans the production JavaScript for test code markers.

With `tokenUrl: '/test-token'`, the application fetches a token from your test host when MSAL acquires one. For example, the [sample test host](scripts/test-api.mjs) responds with a fixture token:

```js
if (request.url === '/test-token') {
  response.writeHead(200, { 'content-type': 'text/plain' });
  response.end('signed-by-test-host');
}
```

Its sample API accepts that fixture value. For an API that validates JWT signatures, have the test host issue a signed token that the API trusts. The package neither signs nor validates tokens.

For a real role check, the [Angular + .NET example](examples/angular-dotnet) starts ASP.NET Core on Kestrel. Its test host signs a short-lived JWT for `tokenUrl`, and the API's real `JwtBearer` handler validates it:

```ts
const testAccount = {
  homeAccountId: 'reader-home',
  localAccountId: 'reader-local',
  environment: 'login.microsoftonline.com',
  tenantId: 'example-tenant',
  username: 'reader@example.invalid',
  idTokenClaims: {},
};
await installMsalTesting(page, {
  account: testAccount,
  tokenUrl: '/test-token?role=Reader',
});
await page.goto('/protected');
const [response] = await Promise.all([
  page.waitForResponse((item) => item.url().includes('/api/admin')),
  page.getByRole('button', { name: 'Call admin API' }).click(),
]);
expect(response.status()).toBe(403);
```

See the [tested Reader and Admin browser scenarios](examples/angular-dotnet/angular/e2e/api.spec.ts). They make normal HTTP requests without `page.route`.

For an API protected by `JwtBearer`, the optional [MsalAngularTester.AspNetCore NuGet companion](packages/dotnet/README.md) configures a test-only signing key and token endpoint in `WebApplicationFactory`. Install it in the .NET test project; the Angular application continues to use only the npm development dependency.

The .NET companion also exports `MsalTestTokenOptions` for per-token Entra claims, identity and lifetime, and optional named endpoint profiles with JSON responses. See its [consumer guide](packages/dotnet/README.md#per-token-entra-scenarios). Existing plain-text `tokenUrl` scenarios continue to work.

## Public API

| Export                                             | Entry point                      | Purpose                                                           |
| -------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------- |
| `provideMsalTesting(options?)`                     | `msal-angular-tester`            | Replace only `MSAL_INSTANCE` and provide `MsalTester` in test DI. |
| `MsalTester`                                       | `msal-angular-tester`            | Set account, login, token, expiry, and logout scenarios.          |
| `createTestAccount(overrides?)`                    | `msal-angular-tester`            | Create a typed `AccountInfo` fixture.                             |
| `createAuthenticationResult(account?, overrides?)` | `msal-angular-tester`            | Create a typed `AuthenticationResult` fixture.                    |
| `createTestPublicClientApplication(options?)`      | `msal-angular-tester`            | Create the programmable client directly when DI is not needed.    |
| `TestPublicClientApplication`                      | `msal-angular-tester`            | Programmable `IPublicClientApplication` test implementation.      |
| `MsalTestingOptions`, `TokenSource`                | `msal-angular-tester`            | Type configuration and token sources.                             |
| `installMsalTesting(page, options)`                | `msal-angular-tester/playwright` | Install a page init script; returns `Promise<Disposable>`.        |
| `PlaywrightMsalOptions`                            | `msal-angular-tester/playwright` | Type the page account, token, or token URL.                       |

`MsalTester` methods: `isLoggedIn(account?)` replaces the account list with one account; `isLoggedOut()` clears it; `setAccounts(accounts, activeAccount?)` supplies multiple accounts; `loginSucceeds(account?)` and `loginFails(error?)` choose login results; `acquireTokenSucceeds(source)`, `acquireTokenRequiresInteraction()`, and `acquireTokenFails(error)` choose token results; `tokenExpires()` invalidates the cached token; `logoutSucceeds()` leaves logout on its default successful path. The returned `Disposable` removes the Playwright init script when you explicitly call `dispose()`.

## Supported client methods

`initialize`, `initializeWrapperLibrary`, `handleRedirectPromise`, popup and redirect login/logout/token acquisition, `acquireTokenSilent`, `ssoSilent`, account listing and lookup, active account access, event callback registration, account storage event toggles, logger access, navigation client setter, and configuration access. Unknown methods throw an explicit `not supported by msal-angular-tester` error.

MSAL Browser 5 removed `LOGIN_START` and `LOGIN_FAILURE`; the test client emits `ACQUIRE_TOKEN_START` and `ACQUIRE_TOKEN_SUCCESS` or `ACQUIRE_TOKEN_FAILURE` around login, then `LOGIN_SUCCESS` when appropriate. This preserves the real broadcast service's interaction status handling.

## Comparison with msal-react-tester

Both tools provide controllable authentication outcomes. This package targets Angular dependency injection and its real guard/interceptor/broadcast services, and includes a Playwright bootstrap helper. `msal-react-tester` targets React unit tests.

## FAQ and troubleshooting

**The browser test loses its account after `page.reload()` or a second `page.goto`.** Install the scenario before the first navigation and leave its init script installed. `addInitScript` runs at every navigation. Call `dispose()` only to stop injecting the scenario on later navigations.

**The test provider appears in the production bundle.** Keep `provideMsalTesting` in a dedicated e2e provider file and select it only through the e2e `fileReplacements` configuration. The normal provider must use the real MSAL Browser client. The repository's production scans demonstrate this boundary for both examples.

**TypeScript reports incompatible `AccountInfo` types.** The package declares `@azure/msal-browser` as a peer dependency in the `^5.17.0` range. Check `npm ls @azure/msal-browser` and align the application's MSAL Browser major version with that range. The CI consumer installs its own MSAL Browser copy and compiles public package types in strict mode.

**A method throws `not supported by msal-angular-tester`.** Only the methods listed above are simulated. Open an issue with the MSAL method, a minimal test, and the package and MSAL versions if your application needs another method.

**An API rejects the test token.** Literal tokens are opaque fixtures. For an API with JWT validation, use a test host that signs tokens with a key trusted by that API's test validation configuration, as in the [Angular + .NET example](examples/angular-dotnet). The package does not sign or validate tokens.

## Limits

- Never include the test provider in a production build.
- The test client does not call Microsoft Entra ID and does not store real credentials.
- Tokens are opaque strings. No signing or validation is performed.
- Redirect simulation resolves in the same JavaScript context; no browser navigation occurs.
- Account storage events do not use cross-tab browser storage.
- Unsupported MSAL Browser methods fail explicitly.

## Development and release

Use Node 24 and npm 11. Run `npm ci`, then the checks in [CONTRIBUTING.md](CONTRIBUTING.md). The PR workflow runs the full matrix, including Playwright. The initial `1.0.0` was submitted manually to npm; see [releasing](docs/RELEASING.md) for its public verification and the NtumUI version formula. Document public changes in `CHANGELOG.md`.

MIT licensed.
