# MsalAngularTester.AspNetCore

Test JWT support for an ASP.NET Core API exercised by Playwright and the npm package `msal-angular-tester`.

The package configures the real `JwtBearer` handler in a **test host**. It creates a new in-memory signing key for each `MsalTestTokenIssuer` and adds a loopback-only token endpoint. It does not replace the authentication handler, call Microsoft Entra ID, or change production application code.

## Install

Add `MsalAngularTester.AspNetCore` to the .NET **test project** only. Add `msal-angular-tester` as an Angular development dependency. The .NET package currently targets .NET 10 and ASP.NET Core 10.

```sh
dotnet add path/to/YourApi.Tests.csproj package MsalAngularTester.AspNetCore --version 1.0.0
```

## Configure the test host

```csharp
using MsalAngularTester.AspNetCore;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

public sealed class ApiTestFactory : WebApplicationFactory<Program>
{
    public MsalTestTokenIssuer Tokens { get; } = new(
        issuer: "e2e-tests",
        audience: "my-api");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseMsalTestingTokens(Tokens, ["Reader", "Admin"]);
    }
}
```

`UseMsalTestingTokens` calls `ConfigureTestServices` to post-configure the API's real `JwtBearerOptions`. It also exposes `GET /test-token?role=Reader` on the test host. The endpoint accepts only roles in the allowlist and requests from the loopback interface. The test project must start the host on a loopback address for browser tests. `WebApplicationFactory` can use Kestrel for this, as shown by the [working Angular + .NET example](https://github.com/ranouf/msal-angular-tester/tree/main/examples/angular-dotnet).

In Playwright, pass the test endpoint to the npm helper **before** navigation:

```ts
await installMsalTesting(page, {
  account: testAccount,
  tokenUrl: '/test-token?role=Reader',
});
await page.goto('/protected');
```

The Angular e2e provider should replace only `MSAL_INSTANCE`. Keep `MsalService`, `MsalGuard`, and `MsalInterceptor` from `@azure/msal-angular`. The normal Angular provider and the production API do not reference either testing package.

## Public API

- `MsalTestTokenIssuer`: creates a distinct signing key per instance; `Issue(string role)` or `Issue(IEnumerable<string> roles)` returns a JWT valid for five minutes. Constructor parameters set the issuer, audience, subject, and display name. `ValidationKey` exposes the key to the test host.
- `UseMsalTestingTokens(builder, issuer, allowedRoles, tokenPath?, authenticationScheme?)`: configures the named real `JwtBearer` scheme and adds the token endpoint. The default path is `/test-token`; the default scheme is `Bearer`.

## Limits and security

- Reference this package from test projects only. Never call `UseMsalTestingTokens` from production startup code.
- The test endpoint is intended for a loopback-bound test host. It rejects non-loopback requests; do not publish the host on a public interface.
- The package does not sign Microsoft Entra tokens. An API that continues validating Entra's keys will reject these test JWTs unless its test host calls `UseMsalTestingTokens`.
- Each test host's signing key is generated in memory. Tokens from another host are rejected.
- The host's own authorization policies and role checks remain active.

See the [repository README](https://github.com/ranouf/msal-angular-tester) for the complete Angular and Playwright setup.
