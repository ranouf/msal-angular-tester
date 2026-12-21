using System.Net;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace MsalAngularTester.AspNetCore;

/// <summary>Configures an ASP.NET Core test host to validate and issue test JWTs.</summary>
public static class MsalTestingWebHostExtensions
{
    /// <summary>Adds test-only JWT validation and a loopback-only token endpoint.</summary>
    public static IWebHostBuilder UseMsalTestingTokens(
        this IWebHostBuilder builder,
        MsalTestTokenIssuer issuer,
        IEnumerable<string> allowedRoles,
        string tokenPath = "/test-token",
        string authenticationScheme = JwtBearerDefaults.AuthenticationScheme)
    {
        ArgumentNullException.ThrowIfNull(builder);
        ArgumentNullException.ThrowIfNull(issuer);
        ArgumentNullException.ThrowIfNull(allowedRoles);
        ArgumentException.ThrowIfNullOrWhiteSpace(authenticationScheme);
        if (!tokenPath.StartsWith('/') || tokenPath == "/")
        {
            throw new ArgumentException("The token path must be an absolute, non-root path.", nameof(tokenPath));
        }

        var roles = allowedRoles.ToHashSet(StringComparer.Ordinal);
        if (roles.Count == 0 || roles.Any(string.IsNullOrWhiteSpace))
        {
            throw new ArgumentException("At least one non-empty allowed role is required.", nameof(allowedRoles));
        }

        builder.ConfigureTestServices(services =>
        {
            services.PostConfigure<JwtBearerOptions>(authenticationScheme, issuer.ConfigureJwtBearer);
            services.AddSingleton<IStartupFilter>(new TestTokenEndpoint(issuer, roles, new PathString(tokenPath)));
        });
        return builder;
    }

    private sealed class TestTokenEndpoint(
        MsalTestTokenIssuer issuer,
        HashSet<string> allowedRoles,
        PathString tokenPath) : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use(async (context, nextMiddleware) =>
            {
                if (context.Request.Path != tokenPath)
                {
                    await nextMiddleware();
                    return;
                }

                if (context.Connection.RemoteIpAddress is { } address && !IPAddress.IsLoopback(address))
                {
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
                    return;
                }

                var roles = context.Request.Query["role"].Select(role => role ?? string.Empty).ToArray();
                if (roles.Length == 0 || roles.Any(role => !allowedRoles.Contains(role)))
                {
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    return;
                }

                context.Response.ContentType = "text/plain";
                context.Response.Headers.CacheControl = "no-store";
                await context.Response.WriteAsync(issuer.Issue(roles));
            });
            next(app);
        };
    }
}
