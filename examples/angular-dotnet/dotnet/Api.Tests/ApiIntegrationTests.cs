using System.Net;
using System.Net.Http.Headers;
using MsalAngularTester.AspNetCore;

public sealed class ApiIntegrationTests(ApiTestFactory factory) : IClassFixture<ApiTestFactory>
{
    [Fact]
    public async Task RejectsRequestsWithoutAToken()
    {
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/api/private", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task AcceptsSignedReaderToken()
    {
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", factory.Tokens.Issue("Reader"));
        using var response = await client.GetAsync("/api/private", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Hello, Example User", await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task RejectsTokenSignedByAnotherHost()
    {
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", new MsalTestTokenIssuer().Issue("Reader"));
        using var response = await client.GetAsync("/api/private", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task IssuesAUsableTokenFromTheTestEndpoint()
    {
        using var client = factory.CreateClient();
        var token = await client.GetStringAsync("/test-token?role=Reader", TestContext.Current.CancellationToken);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var response = await client.GetAsync("/api/private", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task RejectsRolesOutsideTheTestHostAllowlist()
    {
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/test-token?role=Owner", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task AcceptsMultipleRolesInOneToken()
    {
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer", factory.Tokens.Issue(["Reader", "Admin"]));

        using var response = await client.GetAsync("/api/admin", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("Reader", HttpStatusCode.Forbidden)]
    [InlineData("Admin", HttpStatusCode.OK)]
    public async Task EnforcesAdminRole(string role, HttpStatusCode expected)
    {
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", factory.Tokens.Issue(role));
        using var response = await client.GetAsync("/api/admin", TestContext.Current.CancellationToken);
        Assert.Equal(expected, response.StatusCode);
    }
}
