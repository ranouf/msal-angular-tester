using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace MsalAngularTester.AspNetCore;

/// <summary>Creates short-lived JWTs for an isolated ASP.NET Core test host.</summary>
public sealed class MsalTestTokenIssuer
{
    private readonly SymmetricSecurityKey key = new(RandomNumberGenerator.GetBytes(32));

    /// <summary>Creates an issuer with an in-memory signing key unique to this instance.</summary>
    public MsalTestTokenIssuer(
        string issuer = "msal-angular-tester",
        string audience = "test-api",
        string subject = "test-user",
        string name = "Test User")
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(issuer);
        ArgumentException.ThrowIfNullOrWhiteSpace(audience);
        ArgumentException.ThrowIfNullOrWhiteSpace(subject);
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        Issuer = issuer;
        Audience = audience;
        Subject = subject;
        Name = name;
    }

    /// <summary>Gets the issuer claim used by test tokens.</summary>
    public string Issuer { get; }
    /// <summary>Gets the audience claim used by test tokens.</summary>
    public string Audience { get; }
    /// <summary>Gets the subject claim used by test tokens.</summary>
    public string Subject { get; }
    /// <summary>Gets the name claim used by test tokens.</summary>
    public string Name { get; }
    /// <summary>Gets the in-memory signing key for this test host.</summary>
    public SecurityKey ValidationKey => key;

    /// <summary>Issues a five-minute token with the specified role.</summary>
    public string Issue(string role) => Issue([role]);

    /// <summary>Issues a five-minute token with the specified roles.</summary>
    public string Issue(IEnumerable<string> roles)
    {
        ArgumentNullException.ThrowIfNull(roles);
        var roleList = roles.ToArray();
        if (roleList.Length == 0 || roleList.Any(string.IsNullOrWhiteSpace))
        {
            throw new ArgumentException("At least one non-empty role is required.", nameof(roles));
        }

        var claims = new List<Claim>
        {
            new("sub", Subject),
            new("name", Name)
        };
        claims.AddRange(roleList.Select(role => new Claim("role", role)));
        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = Audience,
            Expires = DateTime.UtcNow.AddMinutes(5),
            Subject = new ClaimsIdentity(claims),
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };
        return new JsonWebTokenHandler().CreateToken(descriptor);
    }

    internal void ConfigureJwtBearer(JwtBearerOptions options)
    {
        options.Authority = null;
        options.MetadataAddress = string.Empty;
        options.Audience = null;
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ValidateIssuer = true,
            ValidIssuer = Issuer,
            ValidateAudience = true,
            ValidAudience = Audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = "name",
            RoleClaimType = "role"
        };
    }
}
