static class ContactEndpoints
{
    public static void MapContactEndpoints(this WebApplication app)
    {
        app.MapGet("/api/contact/options", (PortfolioContact contact) => Results.Ok(new { ready = contact.Ready, whatsAppReady = contact.WhatsAppReady, maxFiles = PortfolioContact.FileCount, maxFileBytes = PortfolioContact.FileLimit }));
        app.MapPost("/api/contact/whatsapp", async (HttpRequest request, PortfolioContact contact, IConfiguration config, CancellationToken ct) =>
        {
            var allowed = config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>() ?? [];
            if (!allowed.Contains(request.Headers.Origin.ToString(), StringComparer.OrdinalIgnoreCase))
                return Results.Json(new
                {
                    error = "origin_not_allowed"
                }, statusCode: 403);
            if (!request.HasFormContentType)
                return Results.Json(new
                {
                    error = "invalid_fields"
                }, statusCode: 415);
            try
            {
                return Results.Ok(contact.PrepareWhatsApp(await request.ReadFormAsync(ct)));
            }
            catch (ContactError error) { return Results.Json(new { error = error.Code }, statusCode: error.Status); }
            catch (Exception error) when (error is InvalidDataException or BadHttpRequestException) { return Results.Json(new { error = "invalid_fields" }, statusCode: 400); }
        }).RequireRateLimiting("contact");
        app.MapPost("/api/contact", async (HttpRequest request, PortfolioContact contact, IConfiguration config, CancellationToken ct) =>
        {
            var origin = request.Headers.Origin.ToString();
            var allowed = config.GetSection("PortfolioContact:AllowedOrigins").Get<string[]>() ?? [];
            if (!allowed.Contains(origin, StringComparer.OrdinalIgnoreCase))
                return Results.Json(new
                {
                    error = "origin_not_allowed"
                }, statusCode: 403);
            if (!request.HasFormContentType)
                return Results.Json(new
                {
                    error = "invalid_fields"
                }, statusCode: 415);
            var size = request.HttpContext.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>();
            if (size is { IsReadOnly: false })
                size.MaxRequestBodySize = PortfolioContact.RequestLimit;
            try
            {
                return Results.Ok(await contact.Submit(await request.ReadFormAsync(ct), ct));
            }
            catch (ContactError error) { return Results.Json(new { error = error.Code }, statusCode: error.Status); }
            catch (Exception error) when (error is InvalidDataException or BadHttpRequestException) { return Results.Json(new { error = "file_size" }, statusCode: 400); }
        }).RequireRateLimiting("contact");
    }
}
