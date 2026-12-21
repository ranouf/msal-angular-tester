using System.Security.Claims;

public static class ApiMessage
{
    public static string ForUser(ClaimsPrincipal principal)
    {
        var name = principal.Identity?.Name;
        return string.IsNullOrWhiteSpace(name) ? "Hello, authenticated user" : $"Hello, {name}";
    }
}
