using MsalAngularTester.AspNetCore;
using Microsoft.AspNetCore.Hosting;

namespace DotNetConsumer;

public static class Consumer
{
    public static string CreateToken(IWebHostBuilder builder)
    {
        var issuer = new MsalTestTokenIssuer();
        builder.UseMsalTestingTokens(issuer, ["Reader", "Admin"]);
        return issuer.Issue(new MsalTestTokenOptions
        {
            Subject = "consumer-reader",
            ObjectId = "consumer-object",
            Roles = ["Reader"]
        });
    }
}
