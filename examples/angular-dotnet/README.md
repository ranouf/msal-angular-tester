# Angular + .NET example

This example connects an Angular 22 application using the real MSAL Angular 6 guard and interceptor to an ASP.NET Core 10 API using the real `JwtBearer` handler. The tests do not replace either authentication handler or intercept browser requests.

The [normal Angular provider](angular/src/app/auth.providers.ts) creates a real MSAL Browser client. The [e2e provider](angular/src/app/auth.providers.e2e.ts) replaces only `MSAL_INSTANCE` in the dedicated e2e build. The [test host](dotnet/TestHost/Program.cs) starts the real API on Kestrel through `WebApplicationFactory` and adds `/test-token` for Playwright. Its signing key is generated in memory for each run. The [factory](dotnet/TestSupport/ApiTestFactory.cs) uses the [NuGet companion's API](../../packages/dotnet/README.md) to reconfigure token validation on the real `JwtBearer` handler; no custom authentication handler is used.

## Run the checks

Install Node 24, npm 11, and the .NET 10 SDK. From the repository root:

```sh
npm ci
npm run build
npm run build:dotnet-example
npm run test:dotnet-example
npm run test:angular-dotnet-example
npm run build:angular-dotnet-example
npm run check:production:angular-dotnet-example
npx playwright install chromium
npm run test:e2e:angular-dotnet-example
```

The five [Angular unit tests](angular/src/app/msal-integration.spec.ts) and [component tests](angular/src/app/app.spec.ts) cover the real guard, interceptor, and signed-in/signed-out display. The seventeen [xUnit tests](dotnet/Api.Tests) cover API response logic and `WebApplicationFactory` integration: missing or incorrectly signed tokens return 401, a signed reader token reaches the private endpoint, an unlisted role is rejected by the test endpoint, multiple roles work, a reader is forbidden from the admin endpoint, and an admin is allowed. They also verify per-token Entra identities, omitted and legacy claims, expired tokens, a named JSON token profile, role selection from a route parameter, and legacy token payload compatibility. The two [Playwright tests](angular/e2e/api.spec.ts) start the Kestrel test host and the Angular app, request a signed token through `tokenUrl`, and verify the same reader/admin outcomes through real browser HTTP calls.

## Authentication flow

1. Playwright calls `installMsalTesting(page, { account, tokenUrl: '/test-token?role=Reader' })` before navigation.
2. Angular's e2e provider reads the scenario and calls `provideMsalTesting`. Its `MsalService`, `MsalGuard`, and `MsalInterceptor` remain the real MSAL Angular classes.
3. When `MsalInterceptor` acquires a token, the test client fetches `/test-token` from the Kestrel test host through the Angular dev proxy.
4. The test host signs a short-lived JWT with an in-memory key. The Angular app sends it to `/api/private` and `/api/admin` without `page.route`.
5. The API's real `JwtBearer` handler validates signature, issuer, audience, expiry, and role. Reader access to `/api/admin` is rejected with 403; Admin access succeeds.

The test host and its signing key are not part of the API project or production Angular bundle. To run the API outside tests, provide your own `Authentication__Authority` and `Authentication__Audience` configuration. No real tenant, credential, or token is stored in this repository.
