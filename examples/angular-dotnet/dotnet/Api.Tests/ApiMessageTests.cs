using System.Security.Claims;

public sealed class ApiMessageTests
{
    [Fact]
    public void UsesAuthenticatedName()
    {
        var principal = new ClaimsPrincipal(new ClaimsIdentity([new Claim("name", "Reader")], "test", "name", "role"));
        Assert.Equal("Hello, Reader", ApiMessage.ForUser(principal));
    }

    [Fact]
    public void HandlesMissingName()
    {
        Assert.Equal("Hello, authenticated user", ApiMessage.ForUser(new ClaimsPrincipal()));
    }
}
