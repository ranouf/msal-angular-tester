using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

public sealed class ApiTestFactory : WebApplicationFactory<Program>
{
    public TestTokenIssuer Tokens { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseContentRoot(Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../Api")));
        builder.ConfigureTestServices(services =>
        {
            services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, ConfigureJwtBearer);
            services.AddSingleton<IStartupFilter>(new TestTokenEndpoint(Tokens));
        });
    }

    private void ConfigureJwtBearer(JwtBearerOptions options)
    {
        options.Authority = null;
        options.Audience = null;
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = Tokens.ValidationKey,
            ValidateIssuer = true,
            ValidIssuer = TestTokenIssuer.Issuer,
            ValidateAudience = true,
            ValidAudience = TestTokenIssuer.Audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = "name",
            RoleClaimType = "role"
        };
    }
}
