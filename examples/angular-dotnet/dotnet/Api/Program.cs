using Microsoft.AspNetCore.Authentication.JwtBearer;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.Authority = builder.Configuration["Authentication:Authority"];
    options.Audience = builder.Configuration["Authentication:Audience"];
});
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/private", (HttpContext context) => ApiMessage.ForUser(context.User))
    .RequireAuthorization();
app.MapGet("/api/admin", () => "Admin access granted")
    .RequireAuthorization(policy => policy.RequireRole("Admin"));

app.Run();

public partial class Program { }
