using System.Net;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.IdentityModel.JsonWebTokens;
using MsalAngularTester.AspNetCore;

public sealed class EntraTokenTests
{
    [Fact]
    public void IssuesDistinctEntraIdentitiesAndOptionalClaims()
    {
        var issuer = new MsalTestTokenIssuer();
        var first = new JsonWebTokenHandler().ReadJsonWebToken(issuer.Issue(new MsalTestTokenOptions
        {
            Subject = "first-user",
            Name = "First User",
            ObjectId = "object-1",
            TenantId = "tenant-1",
            PreferredUsername = "first@example.test",
            Roles = ["Reader"],
            Scopes = ["api.read"],
            AdditionalClaims = [new Claim("legacy_user_id", "old-1")]
        }));
        var second = new JsonWebTokenHandler().ReadJsonWebToken(issuer.Issue(new MsalTestTokenOptions
        {
            Subject = "second-user",
            ObjectId = "object-2",
            Roles = ["Admin"]
        }));

        Assert.Equal("first-user", first.Subject);
        Assert.Equal("object-1", first.GetClaim("oid").Value);
        Assert.Equal("tenant-1", first.GetClaim("tid").Value);
        Assert.Equal("first@example.test", first.GetClaim("preferred_username").Value);
        Assert.Equal("api.read", first.GetClaim("scp").Value);
        Assert.Equal("Reader", first.GetClaim("roles").Value);
        Assert.Equal("old-1", first.GetClaim("legacy_user_id").Value);
        Assert.Equal("second-user", second.Subject);
        Assert.Equal("object-2", second.GetClaim("oid").Value);
        Assert.DoesNotContain(second.Claims, claim => claim.Type == "name");
        Assert.DoesNotContain(second.Claims, claim => claim.Type == "tid");
    }

    [Fact]
    public void PreservesLegacyIssuerClaims()
    {
        var issuer = new MsalTestTokenIssuer(subject: "legacy-user", name: "Legacy User");
        var jwt = new JsonWebTokenHandler().ReadJsonWebToken(issuer.Issue("Reader"));
        Assert.Equal("legacy-user", jwt.Subject);
        Assert.Equal("Legacy User", jwt.GetClaim("name").Value);
        Assert.Equal("Reader", jwt.GetClaim("role").Value);
        Assert.DoesNotContain(jwt.Claims, claim => claim.Type == "roles");
    }

    [Fact]
    public async Task RejectsExpiredToken()
    {
        using var factory = new EntraFactory();
        using var client = factory.CreateClient();
        var token = factory.Tokens.Issue(new MsalTestTokenOptions
        {
            Subject = "expired-user",
            Roles = ["Reader"],
            NotBefore = DateTimeOffset.UtcNow.AddMinutes(-10),
            Expires = DateTimeOffset.UtcNow.AddMinutes(-5)
        });
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var response = await client.GetAsync("/api/private", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task ServesNamedProfileAsJsonAtTemplatePath()
    {
        using var factory = new EntraFactory();
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/test-token/reader", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);
        var payload = JsonDocument.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        var token = payload.RootElement.GetProperty("accessToken").GetString();
        Assert.NotNull(token);
        var jwt = new JsonWebTokenHandler().ReadJsonWebToken(token);
        Assert.Equal("profile-object", jwt.GetClaim("oid").Value);
        Assert.Equal("legacy-reader", jwt.GetClaim("legacy_role").Value);
    }

    [Fact]
    public async Task RejectsUnknownNamedProfile()
    {
        using var factory = new EntraFactory();
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/test-token/unknown", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task ServesProfileWithNoRoleForNegativeAuthorizationTests()
    {
        using var factory = new EntraFactory();
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/test-token/no-role", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var payload = JsonDocument.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        var jwt = new JsonWebTokenHandler().ReadJsonWebToken(payload.RootElement.GetProperty("accessToken").GetString());
        Assert.DoesNotContain(jwt.Claims, claim => claim.Type is "role" or "roles");
    }

    [Fact]
    public async Task ServesAllowedRoleFromTemplatePath()
    {
        using var factory = new RoleFactory();
        using var client = factory.CreateClient();
        var token = await client.GetStringAsync("/test-token/Reader", TestContext.Current.CancellationToken);
        var jwt = new JsonWebTokenHandler().ReadJsonWebToken(token);
        Assert.Equal("Reader", jwt.GetClaim("role").Value);
        using var rejected = await client.GetAsync("/test-token/Owner", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, rejected.StatusCode);
    }

    private sealed class EntraFactory : WebApplicationFactory<Program>
    {
        public MsalTestTokenIssuer Tokens { get; } = new(issuer: "e2e-tests", audience: "example-api");

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseMsalTestingTokens(
                Tokens,
                ["Reader", "Admin"],
                tokenPath: "/test-token/{profile}",
                profiles: new Dictionary<string, MsalTestTokenOptions>
                {
                    ["reader"] = new()
                    {
                        Subject = "profile-user",
                        ObjectId = "profile-object",
                        Roles = ["Reader"],
                        AdditionalClaims = [new Claim("legacy_role", "legacy-reader")]
                    },
                    ["no-role"] = new() { Subject = "negative-case" }
                },
                jsonResponse: true);
        }
    }

    private sealed class RoleFactory : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseMsalTestingTokens(new MsalTestTokenIssuer(issuer: "e2e-tests", audience: "example-api"),
                ["Reader", "Admin"], tokenPath: "/test-token/{role}");
        }
    }
}
