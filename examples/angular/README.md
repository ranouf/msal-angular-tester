# Angular-only example

This Angular 22 application uses MSAL Angular 6's real `MsalService`, `MsalGuard`, and `MsalInterceptor`. The normal build injects a real MSAL Browser client. The e2e build replaces only the provider file so the browser test can supply an account and an opaque token through `installMsalTesting`. There is no API in this example.

From the repository root, install Node 24 and npm 11, then run:

```sh
npm ci
npm run build
npm run test:angular-example
npm run build:angular-example
npm run check:production:angular-example
npx playwright install chromium
npm run test:e2e:angular-example
```

The [unit tests](src/app/msal-integration.spec.ts) drive the real guard and interceptor, while [component tests](src/app/app.spec.ts) cover signed-in and signed-out rendering. The [Playwright test](e2e/protected.spec.ts) loads the protected route directly after another navigation; the scenario stays active because the init script is not disposed.

The [e2e provider](src/app/auth.providers.e2e.ts) is selected only by `angular-example:build:e2e` in the root [Angular configuration](../../angular.json). The [normal provider](src/app/auth.providers.ts) remains real. The production scan verifies that test code is absent from the production JavaScript.
