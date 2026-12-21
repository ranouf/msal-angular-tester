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

        return Issue(new MsalTestTokenOptions
        {
            Subject = Subject,
            Name = Name,
            Roles = roleList
        }, includeEntraRoles: false);
    }

    /// <summary>Issues a token with per-call Entra claims and lifetime.</summary>
    public string Issue(MsalTestTokenOptions options) => Issue(options, includeEntraRoles: true);

    private string Issue(MsalTestTokenOptions options, bool includeEntraRoles)
    {
        ArgumentNullException.ThrowIfNull(options);
        var claims = new List<Claim>();
        AddOptional("sub", options.Subject);
        AddOptional("name", options.Name);
        AddOptional("oid", options.ObjectId);
        AddOptional("tid", options.TenantId);
        AddOptional("preferred_username", options.PreferredUsername);
        foreach (var role in options.Roles)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(role);
            claims.Add(new Claim("role", role));
            if (includeEntraRoles) claims.Add(new Claim("roles", role));
        }
        if (options.Scopes.Count > 0)
        {
            claims.Add(new Claim("scp", string.Join(' ', options.Scopes)));
        }
        claims.AddRange(options.AdditionalClaims);
        var notBefore = options.NotBefore ?? DateTimeOffset.UtcNow;
        var expires = options.Expires ?? DateTimeOffset.UtcNow.AddMinutes(5);
        if (expires <= notBefore)
        {
            throw new ArgumentException("Expires must be later than NotBefore.", nameof(options));
        }
        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = Audience,
            NotBefore = notBefore.UtcDateTime,
            IssuedAt = notBefore.UtcDateTime,
            Expires = expires.UtcDateTime,
            Subject = new ClaimsIdentity(claims),
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };
        return new JsonWebTokenHandler().CreateToken(descriptor);

        void AddOptional(string type, string? value)
        {
            if (value is not null) claims.Add(new Claim(type, value));
        }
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
