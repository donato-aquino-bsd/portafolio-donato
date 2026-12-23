using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 65536);
builder.LoadLocalSettings();

builder.Services.AddHttpClient("openai", client => client.Timeout = TimeSpan.FromSeconds(35));
builder.Services.AddControllers();
builder.Services.AddSingleton<PortfolioAssistant>();
builder.Services.AddSingleton<PortfolioContact>();
builder.Services.AddHttpClient("contact", client => client.Timeout = TimeSpan.FromSeconds(25));
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options => { options.MultipartBodyLengthLimit = PortfolioContact.FileLimit; options.ValueLengthLimit = 6500; options.ValueCountLimit = 40; });
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;
    options.AddFixedWindowLimiter("chat", policy => { policy.PermitLimit = 30; policy.Window = TimeSpan.FromHours(1); policy.QueueLimit = 0; });
    options.AddFixedWindowLimiter("speech", policy => { policy.PermitLimit = 40; policy.Window = TimeSpan.FromHours(1); policy.QueueLimit = 0; });
    options.AddFixedWindowLimiter("contact", policy => { policy.PermitLimit = 6; policy.Window = TimeSpan.FromMinutes(10); policy.QueueLimit = 0; });
});
var app = builder.Build();
app.Use(async (context, next) =>
{
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers.XContentTypeOptions = "nosniff";
    await next();
});
app.UseRateLimiter();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/health", (PortfolioAssistant assistant) => Results.Ok(new { status = "ready", aiConfigured = assistant.IsConfigured, persistentDatabase = false }));
app.MapControllers();
app.MapContactEndpoints();
app.MapAssistantEndpoints();
app.Run();
