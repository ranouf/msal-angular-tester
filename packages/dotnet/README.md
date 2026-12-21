# MsalAngularTester.AspNetCore

Test JWT support for an ASP.NET Core API exercised by Playwright and the npm package `msal-angular-tester`.

The package configures the real `JwtBearer` handler in a **test host**. It creates a new in-memory signing key for each `MsalTestTokenIssuer` and adds a loopback-only token endpoint. It does not replace the authentication handler, call Microsoft Entra ID, or change production application code.

## Install

Add `MsalAngularTester.AspNetCore` to the .NET **test project** only. Add `msal-angular-tester` as an Angular development dependency. The .NET package currently targets .NET 10 and ASP.NET Core 10.

```sh
dotnet add path/to/YourApi.Tests.csproj package MsalAngularTester.AspNetCore --version 1.1.0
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

- `MsalTestTokenIssuer`: creates a distinct signing key per instance; `Issue(string role)` or `Issue(IEnumerable<string> roles)` returns a JWT valid for five minutes, while `Issue(MsalTestTokenOptions)` configures claims and lifetime per call. Constructor parameters set the issuer, audience, default subject, and default display name. `ValidationKey` exposes the key to the test host.
- `MsalTestTokenOptions`: sets optional Entra claims, additional claims, roles, scopes, and token validity for one issuance.
- `UseMsalTestingTokens(builder, issuer, allowedRoles, tokenPath?, authenticationScheme?, profiles?, jsonResponse?)`: configures the named real `JwtBearer` scheme and adds the token endpoint. The default path is `/test-token`; the default scheme is `Bearer`.

## Per-token Entra scenarios

Use `Issue(MsalTestTokenOptions)` when one host needs several identities. Every property is optional; omitting it omits its claim. `AdditionalClaims` accepts older claim names or application-specific claims. An explicit `NotBefore` and `Expires` can create an expired token for a 401 test.

```csharp
var reader = factory.Tokens.Issue(new MsalTestTokenOptions
{
    Subject = "reader-1",
    ObjectId = "object-1",
    TenantId = "tenant-1",
    PreferredUsername = "reader@example.test",
    Name = "Example Reader",
    Roles = ["Reader"],
    Scopes = ["api.read"],
    AdditionalClaims = [new Claim("legacy_user_id", "old-1")]
});

var expired = factory.Tokens.Issue(new MsalTestTokenOptions
{
    Subject = "reader-1",
    Roles = ["Reader"],
    NotBefore = DateTimeOffset.UtcNow.AddMinutes(-10),
    Expires = DateTimeOffset.UtcNow.AddMinutes(-5)
});
```

Add `using System.Security.Claims;` for the custom claim example. The new options overload emits each role under both `role` (for `JwtBearer` role authorization) and `roles` (for Entra-style clients). The existing `Issue("Reader")` and `Issue(["Reader", "Admin"])` calls keep their original claims and use the issuer's default subject and name.

To expose named scenarios to Playwright, pass `profiles` and choose a route template. `jsonResponse` returns `{ "accessToken": "..." }`; the default remains a plain token. The role allowlist applies to every profile.

```csharp
builder.UseMsalTestingTokens(
    Tokens,
    ["Reader", "Admin"],
    tokenPath: "/test-token/{profile}",
    profiles: new Dictionary<string, MsalTestTokenOptions>
    {
        ["reader"] = new() { Subject = "reader-1", Roles = ["Reader"] }
    },
    jsonResponse: true);
```

The example integration tests cover the JSON profile, different identities, omitted and legacy claims, and an expired token. `tokenPath: "/test-token/{role}"` can read an allowed role directly from the URL without profiles. The original `/test-token?role=Reader` plain-text endpoint remains supported. The npm `installMsalTesting` helper expects a plain-text token from `tokenUrl`; use the default response for that integration, or parse JSON in a custom client.

## Limits and security

- Reference this package from test projects only. Never call `UseMsalTestingTokens` from production startup code.
- The test endpoint is intended for a loopback-bound test host. It rejects non-loopback requests; do not publish the host on a public interface.
- The package does not sign Microsoft Entra tokens. An API that continues validating Entra's keys will reject these test JWTs unless its test host calls `UseMsalTestingTokens`.
- Each test host's signing key is generated in memory. Tokens from another host are rejected.
- The host's own authorization policies and role checks remain active.

See the [repository README](https://github.com/ranouf/msal-angular-tester) for the complete Angular and Playwright setup.
