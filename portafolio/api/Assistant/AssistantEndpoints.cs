static class AssistantEndpoints
{
    public static void MapAssistantEndpoints(this WebApplication app)
    {
        app.MapGet("/api/assistant/greeting", (PortfolioAssistant assistant) => Results.Ok(assistant.Greeting()));
        app.MapPost("/api/assistant/transcribe", async (HttpRequest request, PortfolioAssistant assistant, IConfiguration config, CancellationToken ct) =>
        {
            var allowed = config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>() ?? [];
            if (!allowed.Contains(request.Headers.Origin.ToString(), StringComparer.OrdinalIgnoreCase))
                return Results.StatusCode(403);
            if (!request.HasFormContentType)
                return Results.StatusCode(415);
            var size = request.HttpContext.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>();
            if (size is { IsReadOnly: false })
                size.MaxRequestBodySize = 4 * 1024 * 1024 + 65536;
            try
            {
                var form = await request.ReadFormAsync(new Microsoft.AspNetCore.Http.Features.FormOptions
                {
                    MemoryBufferThreshold = 4 * 1024 * 1024 + 65536,
                    MultipartBodyLengthLimit = 4 * 1024 * 1024,
                    ValueCountLimit = 4,
                    ValueLengthLimit = 1024
                }, ct);
                var audio = form.Files.GetFile("audio");
                if (form.Files.Count != 1 || audio is null || audio.Length < 100 || audio.Length > 4 * 1024 * 1024)
                    return Results.BadRequest();
                if (audio.ContentType.Split(';')[0] is not ("audio/webm" or "audio/mp4" or "audio/ogg" or "audio/mpeg"))
                    return Results.StatusCode(415);
                return Results.Ok(new
                {
                    text = await assistant.Transcribe(audio, ct)
                });
            }
            catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
            catch (Exception ex) when (ex is InvalidDataException or BadHttpRequestException) { return Results.BadRequest(); }
        }).RequireRateLimiting("speech");
        app.MapPost("/api/assistant/chat", async (ChatRequest input, PortfolioAssistant assistant, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(input.Question) || input.Question.Length > 500 || input.History?.Length > 6 || !PortfolioAssistant.SupportsLocale(input.Locale)
                || input.History?.Any(x => x is null || x.Role is not ("user" or "assistant") || string.IsNullOrWhiteSpace(x.Text) || x.Text.Length > 1800) == true)
                return Results.BadRequest(new
                {
                    error = "Escribe una consulta de hasta 500 caracteres y conserva un contexto breve."
                });
            try
            {
                return Results.Ok(await assistant.Answer(input, ct));
            }
            catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
        }).RequireRateLimiting("chat");
        app.MapPost("/api/assistant/speech", async (SpeechRequest input, PortfolioAssistant assistant, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(input.AnswerId) || input.AnswerId.Length > 50 || !PortfolioAssistant.SupportsLocale(input.Locale) || input.Voice is not (null or "cedar" or "coral") || input.Rate is not (0.75 or 1 or 1.25))
                return Results.BadRequest();
            try
            {
                var bytes = await assistant.Speech(input, ct);
                return bytes is null ? Results.NotFound(new
                {
                    error = "El audio caducó. Vuelve a realizar la consulta."
                }) : Results.File(bytes, "audio/mpeg");
            }
            catch (ProviderUnavailable ex) { return Results.Json(new { error = ex.Message }, statusCode: ex.Status); }
        }).RequireRateLimiting("speech");
    }
}
