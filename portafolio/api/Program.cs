using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 65536);
var envFile = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "..", "..", ".env.local"));
var privateKeys = new Dictionary<string,string> {
    ["OPENAI_API_KEY"]="PortfolioAi:ApiKey",
    ["PORTFOLIO_CONTACT_EMAIL"]="PortfolioContact:RecipientEmail",
    ["PORTFOLIO_CONTACT_WHATSAPP"]="PortfolioContact:WhatsApp",
    ["PORTFOLIO_MAIL_SENDER"]="PortfolioContact:SenderEmail",
    ["PORTFOLIO_MAIL_CLIENT_ID"]="PortfolioContact:ClientId",
    ["PORTFOLIO_MAIL_CLIENT_SECRET"]="PortfolioContact:ClientSecret",
    ["PORTFOLIO_MAIL_REFRESH_TOKEN"]="PortfolioContact:RefreshToken"
    ,["PORTFOLIO_MAIL_USER"]="PortfolioContact:SmtpUser"
    ,["PORTFOLIO_MAIL_PASSWORD"]="PortfolioContact:SmtpPassword"
    ,["PORTFOLIO_MAIL_ENABLED"]="PortfolioContact:Enabled"
};
foreach(var privateFile in new[]{envFile,Path.Combine(Path.GetDirectoryName(envFile)!,".env.mail.local")})
if (File.Exists(privateFile)) foreach (var line in File.ReadLines(privateFile)) {
    var entry = line.Trim();
    var separator=entry.IndexOf('=');
    if(separator<1 || !privateKeys.TryGetValue(entry[..separator],out var setting)) continue;
    var value=entry[(separator+1)..].Trim().Trim('"', '\'');
    if(value.Length>0) builder.Configuration[setting]=value;
}
builder.Services.AddHttpClient("openai", client => client.Timeout = TimeSpan.FromSeconds(35));
builder.Services.AddSingleton<PortfolioAssistant>();
builder.Services.AddSingleton<PortfolioContact>();
builder.Services.AddHttpClient("contact",client=>client.Timeout=TimeSpan.FromSeconds(25));
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options=>{options.MultipartBodyLengthLimit=PortfolioContact.FileLimit;options.ValueLengthLimit=6500;options.ValueCountLimit=40;});
builder.Services.AddRateLimiter(options => {
    options.RejectionStatusCode = 429;
    options.AddFixedWindowLimiter("chat", policy => { policy.PermitLimit = 30; policy.Window = TimeSpan.FromHours(1); policy.QueueLimit = 0; });
    options.AddFixedWindowLimiter("speech", policy => { policy.PermitLimit = 40; policy.Window = TimeSpan.FromHours(1); policy.QueueLimit = 0; });
    options.AddFixedWindowLimiter("contact", policy=>{policy.PermitLimit=6;policy.Window=TimeSpan.FromMinutes(10);policy.QueueLimit=0;});
});
var app = builder.Build();
app.Use(async (context, next) => {
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers.XContentTypeOptions = "nosniff";
    await next();
});
app.UseRateLimiter();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/health", (PortfolioAssistant assistant) => Results.Ok(new { status = "ready", aiConfigured = assistant.IsConfigured, persistentDatabase = false }));
app.MapGet("/api/contact/options",(PortfolioContact contact)=>Results.Ok(new{ready=contact.Ready,whatsAppReady=contact.WhatsAppReady,maxFiles=PortfolioContact.FileCount,maxFileBytes=PortfolioContact.FileLimit}));
app.MapPost("/api/contact/whatsapp",async(HttpRequest request,PortfolioContact contact,IConfiguration config,CancellationToken ct)=>{
    var allowed=config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>()??[];
    if(!allowed.Contains(request.Headers.Origin.ToString(),StringComparer.OrdinalIgnoreCase))return Results.Json(new{error="origin_not_allowed"},statusCode:403);
    if(!request.HasFormContentType)return Results.Json(new{error="invalid_fields"},statusCode:415);
    try{return Results.Ok(contact.PrepareWhatsApp(await request.ReadFormAsync(ct)));}
    catch(ContactError error){return Results.Json(new{error=error.Code},statusCode:error.Status);}
    catch(Exception error)when(error is InvalidDataException or BadHttpRequestException){return Results.Json(new{error="invalid_fields"},statusCode:400);}
}).RequireRateLimiting("contact");
app.MapPost("/api/contact",async(HttpRequest request,PortfolioContact contact,IConfiguration config,CancellationToken ct)=>{
    var origin=request.Headers.Origin.ToString();
    var allowed=config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>()??[];
    if(!allowed.Contains(origin,StringComparer.OrdinalIgnoreCase))return Results.Json(new{error="origin_not_allowed"},statusCode:403);
    if(!request.HasFormContentType)return Results.Json(new{error="invalid_fields"},statusCode:415);
    var size=request.HttpContext.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>();
    if(size is {IsReadOnly:false})size.MaxRequestBodySize=PortfolioContact.RequestLimit;
    try{return Results.Ok(await contact.Submit(await request.ReadFormAsync(ct),ct));}
    catch(ContactError error){return Results.Json(new{error=error.Code},statusCode:error.Status);}
    catch(Exception error)when(error is InvalidDataException or BadHttpRequestException){return Results.Json(new{error="file_size"},statusCode:400);}
}).RequireRateLimiting("contact");
app.MapGet("/api/assistant/greeting", (PortfolioAssistant assistant) => Results.Ok(assistant.Greeting()));
app.MapPost("/api/assistant/transcribe", async (HttpRequest request, PortfolioAssistant assistant, IConfiguration config, CancellationToken ct) => {
    var allowed = config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>() ?? [];
    if (!allowed.Contains(request.Headers.Origin.ToString(), StringComparer.OrdinalIgnoreCase)) return Results.StatusCode(403);
    if (!request.HasFormContentType) return Results.StatusCode(415);
    var size = request.HttpContext.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>();
    if (size is { IsReadOnly: false }) size.MaxRequestBodySize = 4 * 1024 * 1024 + 65536;
    try {
        var form = await request.ReadFormAsync(new Microsoft.AspNetCore.Http.Features.FormOptions {
            MemoryBufferThreshold = 4 * 1024 * 1024 + 65536,
            MultipartBodyLengthLimit = 4 * 1024 * 1024,
            ValueCountLimit = 4, ValueLengthLimit = 1024
        }, ct);
        var audio = form.Files.GetFile("audio");
        if (form.Files.Count != 1 || audio is null || audio.Length < 100 || audio.Length > 4 * 1024 * 1024) return Results.BadRequest();
        if (audio.ContentType.Split(';')[0] is not ("audio/webm" or "audio/mp4" or "audio/ogg" or "audio/mpeg")) return Results.StatusCode(415);
        return Results.Ok(new { text = await assistant.Transcribe(audio, ct) });
    }
    catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
    catch (Exception ex) when (ex is InvalidDataException or BadHttpRequestException) { return Results.BadRequest(); }
}).RequireRateLimiting("speech");
app.MapPost("/api/assistant/chat", async (ChatRequest input, PortfolioAssistant assistant, CancellationToken ct) => {
    if (string.IsNullOrWhiteSpace(input.Question) || input.Question.Length > 500 || input.History?.Length > 6 || !PortfolioAssistant.SupportsLocale(input.Locale)
        || input.History?.Any(x => x is null || x.Role is not ("user" or "assistant") || string.IsNullOrWhiteSpace(x.Text) || x.Text.Length > 1800) == true)
        return Results.BadRequest(new { error = "Escribe una consulta de hasta 500 caracteres y conserva un contexto breve." });
    try { return Results.Ok(await assistant.Answer(input, ct)); }
    catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
}).RequireRateLimiting("chat");
app.MapPost("/api/assistant/speech", async (SpeechRequest input, PortfolioAssistant assistant, CancellationToken ct) => {
    if (string.IsNullOrWhiteSpace(input.AnswerId) || input.AnswerId.Length > 50 || !PortfolioAssistant.SupportsLocale(input.Locale) || input.Voice is not (null or "cedar" or "coral") || input.Rate is not (0.75 or 1 or 1.25)) return Results.BadRequest();
    try {
        var bytes = await assistant.Speech(input, ct);
        return bytes is null ? Results.NotFound(new { error = "El audio caducó. Vuelve a realizar la consulta." }) : Results.File(bytes, "audio/mpeg");
    }
    catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
}).RequireRateLimiting("speech");
app.Run();
record ChatRequest(string? Question, ChatTurn[]? History, string Locale = "es-MX", string? Section = null);
record ChatTurn(string Role, string Text);
record SpeechRequest(string? AnswerId, string Locale = "es-MX", string? Voice = null, double Rate = 1);
