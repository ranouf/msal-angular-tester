# Changelog

Published versions are listed separately for the npm and NuGet packages. Dates are publication dates in UTC. The npm version follows the repository's NtumUI formula; the NuGet package has independent semantic versions.

## Unreleased

- Reorganize repository documentation and complete the published release history.

## NuGet: MsalAngularTester.AspNetCore

### 1.1.0 — 2026-12-21

- Add per-token Entra claims, identities, lifetime overrides, omitted and legacy claims, named endpoint profiles, route parameters, and optional JSON responses. Preserve the existing issuer and plain-text endpoint API.

### 1.0.0 — 2026-12-21

- Introduce the test-host companion with an in-memory signing key, real ASP.NET Core `JwtBearer` validation, a loopback token endpoint, an independent package consumer, and Trusted Publishing.

## npm: msal-angular-tester

### 1.10.12 — 2026-12-21

- Add the independently versioned .NET companion to the repository, with its sample, validation, and release workflow. The Angular package API is unchanged.

### 1.9.11 — 2026-12-21

- Document tested unit and Playwright scenarios, the public API, troubleshooting, and multi-account behavior; add `MsalTester.setAccounts` with active-account token cache invalidation.

### 1.8.10 — 2026-12-21

- Add an Angular + ASP.NET Core example with the real JWT bearer handler, xUnit unit and integration tests, Playwright role checks, and CI/release gates.

### 1.7.9 — 2026-12-21

- Add an Angular-only example with guard, interceptor, and component unit tests, Playwright coverage, community files, and CI/release checks.

### 1.6.8 — 2026-12-21

- Clarify Playwright init-script lifetime across navigations and document the e2e provider, file replacement, and signed test-token endpoint.

### 1.5.7 — 2026-12-21

- Return Playwright's typed `Disposable` from `installMsalTesting` so callers can remove the init script.

### 1.4.6 — 2026-12-21

- Accept the `Page.addInitScript` return type from Playwright 1.66 and keep compatibility with the application's MSAL Browser dependency.

### 1.3.5 — 2026-12-18

- Record and verify npm Trusted Publishing and release automation.

### 1.2.4 — 2026-12-18

- Fix installation of the published package in the independent release consumer check.

### 1.1.3 — 2026-12-18

- Update development dependencies and repository automation.

### 1.0.0 — 2026-12-17

- Initial Angular 22 and MSAL Angular 6 testing client with a standalone provider, programmable scenarios, account/result factories, and a Playwright bootstrap helper.
