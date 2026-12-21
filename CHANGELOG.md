# Changelog

All notable changes follow semantic versioning.

## Unreleased

- Add per-token Entra claims, lifetime overrides, and named JSON token profiles to the .NET companion without changing its existing API.
- Add the `MsalAngularTester.AspNetCore` NuGet test-host companion with a loopback token endpoint, real JWT bearer validation, independent package consumer and release workflow.
- Support multi-account scenarios through `MsalTester.setAccounts`, with active-account token cache invalidation; document tested consumer use cases.
- Add community badges, a conduct policy, issue templates, and an explicit version support policy.
- Add an Angular-only example with guard, interceptor, component unit tests, an opaque-token Playwright scenario, and PR/release checks.
- Add an Angular + ASP.NET Core example with a real JWT bearer API, xUnit unit and integration tests, browser role checks, and PR/release gates.
- Clarify Playwright init-script lifetime across navigations, show the e2e provider and file replacement, and document the test token endpoint in both READMEs; exercise two navigations in the browser sample.
- Return Playwright's typed `Disposable` from `installMsalTesting` so callers can remove the init script; use optional `playwright-core` types and retain compatibility with the application's MSAL Browser peer dependency.

## 1.2.4 — 2026-12-18

- Fix installation of the published package in the independent release consumer check.

## 1.0.0 — 2026-12-17

- Initial Angular 22 and MSAL Angular 6 testing client.
- Standalone provider, programmable scenarios, account/result factories, and Playwright bootstrap helper.
