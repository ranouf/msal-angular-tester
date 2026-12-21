using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

public sealed class TestTokenEndpoint(TestTokenIssuer issuer) : IStartupFilter
{
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
    {
        app.Use(async (context, nextMiddleware) =>
        {
            if (context.Request.Path != "/test-token")
            {
                await nextMiddleware();
                return;
            }

            var role = context.Request.Query["role"].ToString();
            if (role is not ("Reader" or "Admin"))
            {
                context.Response.StatusCode = StatusCodes.Status400BadRequest;
                return;
            }

            context.Response.ContentType = "text/plain";
            await context.Response.WriteAsync(issuer.Issue(role));
        });
        next(app);
    };
}
