using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

public sealed class TestTokenIssuer
{
    public const string Issuer = "msal-angular-tester-example";
    public const string Audience = "example-api";

    private readonly SymmetricSecurityKey key = new(RandomNumberGenerator.GetBytes(32));

    public SecurityKey ValidationKey => key;

    public string Issue(string role)
    {
        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = Audience,
            Expires = DateTime.UtcNow.AddMinutes(5),
            Subject = new ClaimsIdentity(
            [
                new Claim("sub", "example-user"),
                new Claim("name", "Example User"),
                new Claim("role", role)
            ]),
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };
        return new JsonWebTokenHandler().CreateToken(descriptor);
    }
}
