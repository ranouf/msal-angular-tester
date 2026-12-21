using MsalAngularTester.AspNetCore;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

public sealed class ApiTestFactory : WebApplicationFactory<Program>
{
    public MsalTestTokenIssuer Tokens { get; } = new(
        issuer: "msal-angular-tester-example",
        audience: "example-api",
        subject: "example-user",
        name: "Example User");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseContentRoot(Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../Api")));
        builder.UseMsalTestingTokens(Tokens, ["Reader", "Admin"]);
    }
}
