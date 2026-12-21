# Updating msal-angular-tester

Version `1.0.0` is the first public API, so there is no older version to migrate from. For later releases, read the [changelog](../CHANGELOG.md) and [GitHub release notes](https://github.com/ranouf/msal-angular-tester/releases), then update the development dependency:

```sh
npm install -D msal-angular-tester@X.Y.Z
```

Keep Angular, MSAL Angular, and MSAL Browser within the supported peer ranges in the [package README](../packages/angular/README.md). Rebuild your application's unit and dedicated e2e targets, and run guard/interceptor tests. If a public method changes, adapt your `MsalTester` scenario setup. Never include `provideMsalTesting` in a production provider configuration; retain a separate e2e file replacement as shown by the [sample](../apps/example/src/app/auth.providers.e2e.ts).

For tests involving more than one account, use `MsalTester.setAccounts(accounts, activeAccount?)`. `isLoggedIn(account?)` continues to replace the current account list with one account. Switching the active account now invalidates the cached test token so the next acquisition returns a result for the newly active account.
