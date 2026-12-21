using System.Security.Claims;

namespace MsalAngularTester.AspNetCore;

/// <summary>Claims and lifetime for one test token. Omitted properties produce no corresponding claim.</summary>
public sealed class MsalTestTokenOptions
{
    /// <summary>JWT subject (sub).</summary>
    public string? Subject { get; init; }
    /// <summary>Display name (name).</summary>
    public string? Name { get; init; }
    /// <summary>Entra object identifier (oid).</summary>
    public string? ObjectId { get; init; }
    /// <summary>Entra tenant identifier (tid).</summary>
    public string? TenantId { get; init; }
    /// <summary>Preferred username (preferred_username).</summary>
    public string? PreferredUsername { get; init; }
    /// <summary>Values emitted as both role and roles claims.</summary>
    public IReadOnlyCollection<string> Roles { get; init; } = [];
    /// <summary>Space-delimited scope claim (scp).</summary>
    public IReadOnlyCollection<string> Scopes { get; init; } = [];
    /// <summary>Additional or legacy claim names and values.</summary>
    public IReadOnlyCollection<Claim> AdditionalClaims { get; init; } = [];
    /// <summary>Optional beginning of the validity window.</summary>
    public DateTimeOffset? NotBefore { get; init; }
    /// <summary>Optional expiry; defaults to five minutes from issuance.</summary>
    public DateTimeOffset? Expires { get; init; }
}
