# msal-angular-tester

[![npm version](https://img.shields.io/npm/v/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![CI](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/msal-angular-tester)](https://www.npmjs.com/package/msal-angular-tester)
[![license](https://img.shields.io/npm/l/msal-angular-tester)](https://github.com/ranouf/msal-angular-tester/blob/main/LICENSE)
[![npm provenance](https://img.shields.io/badge/npm-provenance-enabled-blue)](https://www.npmjs.com/package/msal-angular-tester)
[![Angular example](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg?job=angular-example)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)
[![Angular + .NET example](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml/badge.svg?job=angular-dotnet-example)](https://github.com/ranouf/msal-angular-tester/actions/workflows/ci.yml)

Test an Angular application that uses the real `MsalService`, `MsalGuard`, `MsalInterceptor`, `MsalBroadcastService`, and `MsalRedirectComponent`, without contacting Microsoft Entra ID. The package replaces only the `MSAL_INSTANCE` injection token with a programmable `IPublicClientApplication` implementation.

## Compatibility

| Package                      | Supported range                   |
| ---------------------------- | --------------------------------- |
| Angular core, common, router | 22.x                              |
| `@azure/msal-angular`        | 6.x                               |
| `@azure/msal-browser`        | 5.17+                             |
| `playwright-core`            | ^1.66, optional for `/playwright` |

MSAL Angular 6 supports Angular 22. MSAL Angular 5 belongs to the Angular 19–21 support line and is not claimed by this release.

## Install

```sh
npm install -D msal-angular-tester
```

Install the peer packages used by your application as usual. The package ships no MSAL service replacement.

## Unit tests

```ts
import { TestBed } from '@angular/core/testing';
import { MsalService, MsalBroadcastService, MsalGuard, MsalInterceptor } from '@azure/msal-angular';
import { provideMsalTesting, MsalTester } from 'msal-angular-tester';

TestBed.configureTestingModule({
  providers: [
    provideMsalTesting(),
    MsalService,
    MsalBroadcastService,
    MsalGuard,
    MsalInterceptor,
    // Keep your application's MSAL_GUARD_CONFIG and MSAL_INTERCEPTOR_CONFIG.
  ],
});
const tester = TestBed.inject(MsalTester);
tester.isLoggedIn();
tester.acquireTokenSucceeds('test-token');
```

`MsalTester` provides `isLoggedIn(account?)`, `isLoggedOut()`, `loginSucceeds(account?)`, `loginFails(error?)`, `acquireTokenSucceeds(tokenSource)`, `acquireTokenRequiresInteraction()`, `acquireTokenFails(error)`, `tokenExpires()`, and `logoutSucceeds()`.

`createTestAccount(overrides?)` and `createAuthenticationResult(account?, overrides?)` make typed MSAL values. The default account and token are fake and have no authentication value.

`tokenSource` can be a literal string, a sync or async function returning a string, or `{ url: string }`. The URL is fetched when a token is acquired and its response body is used as the token. Your test host can issue a signed token for an API that validates it; this package neither signs nor validates tokens.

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

Adapt the paths to your app. See the working [example provider](https://github.com/ranouf/msal-angular-tester/blob/main/apps/example/src/app/auth.providers.e2e.ts), [Angular configuration](https://github.com/ranouf/msal-angular-tester/blob/main/angular.json), and [real provider](https://github.com/ranouf/msal-angular-tester/blob/main/apps/example/src/app/auth.providers.ts). The repository's `npm run check:production` scans the production JavaScript for test code markers.

With `tokenUrl: '/test-token'`, the application fetches a token from your test host when MSAL acquires one. For example, the [sample test host](https://github.com/ranouf/msal-angular-tester/blob/main/scripts/test-api.mjs) responds with a fixture token:

```js
if (request.url === '/test-token') {
  response.writeHead(200, { 'content-type': 'text/plain' });
  response.end('signed-by-test-host');
}
```

Its sample API accepts that fixture value. For an API that validates JWT signatures, have the test host issue a signed token that the API trusts. The package neither signs nor validates tokens.

## Supported client methods

`initialize`, `initializeWrapperLibrary`, `handleRedirectPromise`, popup and redirect login/logout/token acquisition, `acquireTokenSilent`, `ssoSilent`, account listing and lookup, active account access, event callback registration, account storage event toggles, logger access, navigation client setter, and configuration access. Unknown methods throw an explicit `not supported by msal-angular-tester` error.

MSAL Browser 5 removed `LOGIN_START` and `LOGIN_FAILURE`; the test client emits `ACQUIRE_TOKEN_START` and `ACQUIRE_TOKEN_SUCCESS` or `ACQUIRE_TOKEN_FAILURE` around login, then `LOGIN_SUCCESS` when appropriate. This preserves the real broadcast service's interaction status handling.

## Comparison with msal-react-tester

Both tools provide controllable authentication outcomes. This package targets Angular dependency injection and its real guard/interceptor/broadcast services, and includes a Playwright bootstrap helper. `msal-react-tester` targets React unit tests.

## Limits

- Never include the test provider in a production build.
- Tokens are opaque strings. No signing or validation is performed.
- Redirect simulation resolves in the same JavaScript context; no browser navigation occurs.
- Account storage events do not use cross-tab browser storage.
- Unsupported MSAL Browser methods fail explicitly.

## Development and release

The [repository](https://github.com/ranouf/msal-angular-tester) includes the sample app, contribution guide, validation workflows, [version support policy](https://github.com/ranouf/msal-angular-tester/blob/main/docs/SUPPORT.md), release procedure, and changelog. Use Node 24 and npm 11 for repository development. The initial `1.0.0` was submitted manually to npm; later versions follow the NtumUI version formula through the release workflow.

MIT licensed.
