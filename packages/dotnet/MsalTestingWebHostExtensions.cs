using System.Net;
using System.Text.Json;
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
        string authenticationScheme = JwtBearerDefaults.AuthenticationScheme,
        IReadOnlyDictionary<string, MsalTestTokenOptions>? profiles = null,
        bool jsonResponse = false)
    {
        ArgumentNullException.ThrowIfNull(builder);
        ArgumentNullException.ThrowIfNull(issuer);
        ArgumentNullException.ThrowIfNull(allowedRoles);
        ArgumentException.ThrowIfNullOrWhiteSpace(authenticationScheme);
        if (!tokenPath.StartsWith('/') || tokenPath == "/")
        {
            throw new ArgumentException("The token path must be an absolute, non-root path.", nameof(tokenPath));
        }
        if (tokenPath.Contains('{') &&
            !tokenPath.EndsWith("{role}", StringComparison.Ordinal) &&
            !tokenPath.EndsWith("{profile}", StringComparison.Ordinal))
        {
            throw new ArgumentException("The token path supports only a terminal {role} or {profile} parameter.", nameof(tokenPath));
        }

        var roles = allowedRoles.ToHashSet(StringComparer.Ordinal);
        if (roles.Count == 0 || roles.Any(string.IsNullOrWhiteSpace))
        {
            throw new ArgumentException("At least one non-empty allowed role is required.", nameof(allowedRoles));
        }
        var profileMap = profiles is null
            ? new Dictionary<string, MsalTestTokenOptions>(StringComparer.Ordinal)
            : new Dictionary<string, MsalTestTokenOptions>(profiles, StringComparer.Ordinal);
        if (profileMap.Any(entry => string.IsNullOrWhiteSpace(entry.Key) || entry.Value is null))
        {
            throw new ArgumentException("Profile names and values must be non-empty.", nameof(profiles));
        }

        builder.ConfigureTestServices(services =>
        {
            services.PostConfigure<JwtBearerOptions>(authenticationScheme, issuer.ConfigureJwtBearer);
            services.AddSingleton<IStartupFilter>(new TestTokenEndpoint(issuer, roles, tokenPath, profileMap, jsonResponse));
        });
        return builder;
    }

    private sealed class TestTokenEndpoint(
        MsalTestTokenIssuer issuer,
        HashSet<string> allowedRoles,
        string tokenPath,
        Dictionary<string, MsalTestTokenOptions> profiles,
        bool jsonResponse) : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use(async (context, nextMiddleware) =>
            {
                string? selected = null;
                var templateStart = tokenPath.IndexOf('{');
                if (templateStart >= 0 && tokenPath.EndsWith('}'))
                {
                    var prefix = tokenPath[..templateStart];
                    var requestedPath = context.Request.Path.Value ?? string.Empty;
                    if (requestedPath.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                    {
                        selected = Uri.UnescapeDataString(requestedPath[prefix.Length..]);
                    }
                }
                else if (context.Request.Path == new PathString(tokenPath))
                {
                    selected = context.Request.Query["profile"].FirstOrDefault();
                }
                if (selected is null && context.Request.Path != new PathString(tokenPath))
                {
                    await nextMiddleware();
                    return;
                }

                if (context.Connection.RemoteIpAddress is { } address && !IPAddress.IsLoopback(address))
                {
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
                    return;
                }

                MsalTestTokenOptions? profile = null;
                if (selected is not null && profiles.TryGetValue(selected, out var found))
                {
                    profile = found;
                }
                else if (selected is not null && !tokenPath.EndsWith("{role}", StringComparison.Ordinal))
                {
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    return;
                }
                var roles = profile?.Roles ?? (tokenPath.EndsWith("{role}", StringComparison.Ordinal)
                    ? [selected ?? string.Empty]
                    : context.Request.Query["role"].Select(role => role ?? string.Empty).ToArray());
                if ((profile is null && roles.Count == 0) || roles.Any(role => !allowedRoles.Contains(role)))
                {
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    return;
                }

                var token = profile is null ? issuer.Issue(roles) : issuer.Issue(profile);
                context.Response.ContentType = jsonResponse ? "application/json" : "text/plain";
                context.Response.Headers.CacheControl = "no-store";
                await context.Response.WriteAsync(jsonResponse
                    ? JsonSerializer.Serialize(new { accessToken = token })
                    : token);
            });
            next(app);
        };
    }
}
