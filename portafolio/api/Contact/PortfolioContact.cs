using System.Collections.Concurrent;
using System.IO.Compression;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using MailKit;

sealed class PortfolioContact(IConfiguration config, IHttpClientFactory clients)
{
    public const int FileLimit = 1_048_576, FileCount = 2, RequestLimit = 2_300_000;
    private readonly ConcurrentDictionary<Guid, Receipt> receipts = new();
    private readonly SemaphoreSlim refreshGate = new(1, 1);
    private string? accessToken;
    private DateTimeOffset tokenExpiry;
    private string? rotatedRefreshToken;
    private bool IsSmtp => !string.Equals(config["PortfolioContact:Transport"], "microsoft", StringComparison.OrdinalIgnoreCase);
    public bool Ready => config.GetValue<bool>("PortfolioContact:Enabled") && (IsSmtp ? new[] { "RecipientEmail", "SenderEmail", "SmtpUser", "SmtpPassword" } : new[] { "RecipientEmail", "SenderEmail", "ClientId", "RefreshToken" }).All(key => !string.IsNullOrWhiteSpace(config["PortfolioContact:" + key]));
    public static readonly string[] Topics = ["question", "proposal", "opportunity", "collaboration"];
    public static readonly string[] Tools = ["angular", "dotnet", "sql", "teradata", "azure", "ai", "automation", "other"];

    public bool WhatsAppReady => System.Text.RegularExpressions.Regex.IsMatch(Phone(), @"^[1-9]\d{7,14}$");
    private string Phone() => new((config["PortfolioContact:WhatsApp"] ?? "").Where(char.IsAsciiDigit).ToArray());

    // El destinatario se resuelve sólo al elegir este canal; nunca se incorpora al catálogo público.
    public object PrepareWhatsApp(IFormCollection form)
    {
        var name = Field(form, "name", 100);
        var email = Field(form, "email", 254);
        var message = Field(form, "message", 6000);
        var topic = Field(form, "topic", 30);
        var company = Field(form, "company", 150);
        var scope = Field(form, "scope", 200);
        var selected = form["tools"].Select(x => x ?? "").Distinct().ToArray();
        if (name.Length < 2 || message.Length < 20 || !Topics.Contains(topic) || selected.Any(x => !Tools.Contains(x))
            || form["consent"] != "true" || !string.IsNullOrWhiteSpace(form["website"])
            || !MailAddress.TryCreate(email, out var address) || address.Address != email || email.Contains('\r') || email.Contains('\n'))
            throw new ContactError("invalid_fields", 400);
        if (!WhatsAppReady)
            throw new ContactError("not_configured", 503);
        var text = $"Hola Donato, soy {name}.\nMe interesa: {Topic(topic)}.\n";
        if (company.Length > 0)
            text += $"Organización: {company}\n";
        if (selected.Length > 0)
            text += $"Tecnologías: {string.Join(", ", selected.Select(ToolLabel))}\n";
        if (scope.Length > 0)
            text += $"Alcance o plazo: {scope}\n";
        text += $"Correo de contacto: {email}\n\n{message}";
        return new
        {
            url = "https://wa.me/" + Phone() + "?text=" + Uri.EscapeDataString(text)
        };
    }

    public async Task<object> Submit(IFormCollection form, CancellationToken ct)
    {
        string name = Field(form, "name", 100), email = Field(form, "email", 254), message = Field(form, "message", 6000);
        var topic = Field(form, "topic", 30);
        var company = Field(form, "company", 150);
        var scope = Field(form, "scope", 200);
        var selected = form["tools"].Select(x => x ?? "").Distinct().ToArray();
        if (name.Length < 2 || message.Length < 20 || !Topics.Contains(topic) || selected.Length > Tools.Length || selected.Any(x => !Tools.Contains(x))
            || !Guid.TryParse(form["requestId"], out var id) || form["consent"] != "true" || !string.IsNullOrWhiteSpace(form["website"])
            || !MailAddress.TryCreate(email, out var address) || address.Address != email || email.Contains('\r') || email.Contains('\n'))
            throw new ContactError("invalid_fields", 400);
        if (form.Files.Count > FileCount)
            throw new ContactError("file_size", 400);
        var files = new List<ContactFile>();
        foreach (var file in form.Files)
        {
            if (file.Length <= 0 || file.Length > FileLimit)
                throw new ContactError("file_size", 400);
            using var memory = new MemoryStream();
            await file.CopyToAsync(memory, ct);
            var bytes = memory.ToArray();
            if (bytes.Length > FileLimit)
                throw new ContactError("file_size", 400);
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!ValidFile(extension, bytes))
                throw new ContactError("file_type", 400);
            files.Add(new ContactFile("adjunto-" + (files.Count + 1) + extension, Mime(extension), bytes));
        }
        if (!Ready)
            throw new ContactError("not_configured", 503);
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(JsonSerializer.Serialize(new
        {
            name,
            email,
            message,
            topic,
            company,
            scope,
            selected,
            files = files.Select(f => new { f.Name, hash = Convert.ToHexString(SHA256.HashData(f.Bytes)) })
        }))));
        foreach (var row in receipts.Where(x => x.Value.Expires < DateTimeOffset.UtcNow).ToArray())
            receipts.TryRemove(row.Key, out _);
        if (receipts.Count >= 256)
            throw new ContactError("busy", 503);
        var receipt = new Receipt(hash);
        var current = receipts.GetOrAdd(id, receipt);
        if (!ReferenceEquals(current, receipt))
        {
            if (current.Hash != hash)
                throw new ContactError("changed_request", 409);
            if (current.State == "accepted")
                return new
                {
                    state = "accepted",
                    reference = id
                };
            throw new ContactError(current.State == "uncertain" ? "send_uncertain" : "processing", 409);
        }
        var sending = false;
        try
        {
            var html = BuildHtml(name, email, topic, company, scope, selected, message, files.Select(f => f.Name).ToArray(), id);
            if (IsSmtp)
            {
                using var smtp = new MailKit.Net.Smtp.SmtpClient { Timeout = 25_000 };
                await smtp.ConnectAsync(config["PortfolioContact:SmtpHost"] ?? "smtp.gmail.com", 587, MailKit.Security.SecureSocketOptions.StartTls, ct);
                await smtp.AuthenticateAsync(new MailKit.Security.SaslMechanismPlain(config["PortfolioContact:SmtpUser"]!, config["PortfolioContact:SmtpPassword"]!.Replace(" ", "")), ct);
                using var mime = new MimeKit.MimeMessage();
                mime.From.Add(new MimeKit.MailboxAddress("Donato Aquino · Portafolio", config["PortfolioContact:SenderEmail"]!));
                mime.To.Add(MimeKit.MailboxAddress.Parse(config["PortfolioContact:RecipientEmail"]!));
                mime.ReplyTo.Add(new MimeKit.MailboxAddress(name, email));
                mime.Subject = "Portafolio · " + Topic(topic) + " · " + id.ToString("N")[..8];
                var body = new MimeKit.BodyBuilder { HtmlBody = html, TextBody = $"{Topic(topic)}\nNombre: {name}\nResponder a: {email}\nOrganización: {company}\nTecnologías: {string.Join(", ", selected.Select(ToolLabel))}\nAlcance / plazo: {scope}\n\n{message}\n\nReferencia: {id}" };
                foreach (var file in files)
                    body.Attachments.Add(file.Name, file.Bytes, MimeKit.ContentType.Parse(file.Type));
                mime.Body = body.ToMessageBody();
                sending = true;
                await smtp.SendAsync(mime, ct);
                receipt.State = "accepted";
                // La desconexión no debe convertir un mensaje ya aceptado en un reintento.
                try
                {
                    await smtp.DisconnectAsync(true, ct);
                }
                catch (Exception error) when (error is IOException or OperationCanceledException or MailKit.Net.Smtp.SmtpProtocolException) { }
                return new
                {
                    state = "accepted",
                    reference = id
                };
            }
            var token = await Token(ct);
            var mail = new Dictionary<string, object>
            {
                ["subject"] = "Portafolio · " + Topic(topic) + " · " + id.ToString("N")[..8],
                ["body"] = new { contentType = "HTML", content = html },
                ["from"] = new { emailAddress = new { address = config["PortfolioContact:SenderEmail"] } },
                ["toRecipients"] = new[] { new { emailAddress = new { address = config["PortfolioContact:RecipientEmail"] } } },
                ["replyTo"] = new[] { new { emailAddress = new { address = email, name } } },
                ["attachments"] = files.Select(f => new Dictionary<string, object> { { "@odata.type", "#microsoft.graph.fileAttachment" }, { "name", f.Name }, { "contentType", f.Type }, { "contentBytes", Convert.ToBase64String(f.Bytes) } }).ToArray()
            };
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://graph.microsoft.com/v1.0/me/sendMail");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
            request.Content = JsonContent.Create(new
            {
                message = mail,
                saveToSentItems = true
            });
            sending = true;
            using var response = await clients.CreateClient("contact").SendAsync(request, ct);
            if (response.StatusCode != HttpStatusCode.Accepted)
            {
                if ((int)response.StatusCode >= 500 || response.StatusCode == HttpStatusCode.RequestTimeout)
                    throw new ContactError("send_uncertain", 503);
                receipts.TryRemove(id, out _);
                throw new ContactError("provider_unavailable", 503);
            }
            receipt.State = "accepted";
            return new
            {
                state = "accepted",
                reference = id
            };
        }
        catch (ContactError error)
        {
            if (error.Code == "send_uncertain")
                receipt.State = "uncertain";
            else if (!sending)
                receipts.TryRemove(id, out _);
            throw;
        }
        catch (Exception error) when (error is MailKit.Net.Smtp.SmtpCommandException or MailKit.Security.AuthenticationException)
        {
            receipts.TryRemove(id, out _);
            throw new ContactError("provider_unavailable", 503);
        }
        catch (Exception error) when (error is HttpRequestException or OperationCanceledException or IOException or MailKit.Net.Smtp.SmtpProtocolException or MailKit.ServiceNotConnectedException)
        {
            if (sending)
            {
                receipt.State = "uncertain";
                throw new ContactError("send_uncertain", 503);
            }
            receipts.TryRemove(id, out _);
            throw new ContactError("provider_unavailable", 503);
        }
    }

    private async Task<string> Token(CancellationToken ct)
    {
        await refreshGate.WaitAsync(ct);
        try
        {
            if (accessToken != null && tokenExpiry > DateTimeOffset.UtcNow)
                return accessToken;
            var values = new Dictionary<string, string> { ["client_id"] = config["PortfolioContact:ClientId"]!, ["grant_type"] = "refresh_token", ["refresh_token"] = rotatedRefreshToken ?? config["PortfolioContact:RefreshToken"]!, ["scope"] = "https://graph.microsoft.com/Mail.Send offline_access" };
            if (!string.IsNullOrWhiteSpace(config["PortfolioContact:ClientSecret"]))
                values["client_secret"] = config["PortfolioContact:ClientSecret"]!;
            using var response = await clients.CreateClient("contact").PostAsync("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", new FormUrlEncodedContent(values), ct);
            if (!response.IsSuccessStatusCode)
                throw new ContactError("provider_unavailable", 503);
            using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
            if (!json.RootElement.TryGetProperty("access_token", out var token) || string.IsNullOrWhiteSpace(token.GetString()))
                throw new ContactError("provider_unavailable", 503);
            accessToken = token.GetString();
            tokenExpiry = DateTimeOffset.UtcNow.AddSeconds(Math.Max(30, json.RootElement.GetProperty("expires_in").GetInt32() - 90));
            if (json.RootElement.TryGetProperty("refresh_token", out var rotated))
                rotatedRefreshToken = rotated.GetString();
            return accessToken!;
        }
        finally { refreshGate.Release(); }
    }
    private static string Field(IFormCollection form, string key, int max)
    {
        var value = form[key].ToString().Trim();
        if (value.Length > max)
            throw new ContactError("invalid_fields", 400);
        return value;
    }
    private static bool ValidFile(string extension, byte[] bytes)
    {
        if (extension == ".pdf")
            return bytes.AsSpan().StartsWith("%PDF-"u8);
        if (extension == ".png")
            return bytes.AsSpan().StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 });
        if (extension is ".jpg" or ".jpeg")
            return bytes.AsSpan().StartsWith(new byte[] { 255, 216, 255 });
        if (extension == ".txt")
            try
            {
                return !new UTF8Encoding(false, true).GetString(bytes).Contains('\0');
            }
            catch (DecoderFallbackException) { return false; }
        if (extension != ".docx")
            return false;
        try
        {
            using var archive = new ZipArchive(new MemoryStream(bytes), ZipArchiveMode.Read);
            return archive.Entries.Count <= 300 && archive.Entries.Sum(e => e.Length) <= 20_000_000
                && archive.GetEntry("[Content_Types].xml") != null && archive.GetEntry("word/document.xml") != null
                && archive.Entries.All(e => !e.FullName.Contains("vbaProject", StringComparison.OrdinalIgnoreCase));
        }
        catch (InvalidDataException) { return false; }
    }
    private static string Mime(string extension) => extension switch { ".pdf" => "application/pdf", ".png" => "image/png", ".jpg" or ".jpeg" => "image/jpeg", ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document", _ => "text/plain" };
    private static string Topic(string topic) => topic switch { "proposal" => "Propuesta de proyecto", "opportunity" => "Oportunidad profesional", "collaboration" => "Colaboración", _ => "Consulta profesional" };
    private static string ToolLabel(string tool) => tool switch { "angular" => "Angular / Frontend", "dotnet" => ".NET / MVC", "sql" => "SQL Server", "teradata" => "Teradata / Data Warehouse", "azure" => "Azure / Cloud", "ai" => "Inteligencia artificial", "automation" => "Automatización", _ => "Otro" };
    private static string E(string value) => WebUtility.HtmlEncode(value);
    private static string BuildHtml(string name, string email, string topic, string company, string scope, string[] tools, string message, string[] files, Guid id)
    {
        string Row(string label, string value) => string.IsNullOrWhiteSpace(value) ? "" : $"<tr><th style='padding:12px;text-align:left;color:#80ddd5;border-bottom:1px solid #29475a'>{E(label)}</th><td style='padding:12px;border-bottom:1px solid #29475a'>{E(value)}</td></tr>";
        return "<!doctype html><html lang='es'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'></head>" +
            "<body style='margin:0;background:#081321;color:#eaf4ff;font-family:Arial,sans-serif;line-height:1.7'><table role='presentation' width='100%' cellpadding='0' cellspacing='0'><tr><td style='padding:24px 12px'><table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='max-width:680px;margin:auto;border:1px solid #365970;border-radius:16px;background:#112338'>" +
            "<tr><td style='padding:28px;background:#173e54;border-bottom:2px solid #5de4dd'><p style='font-size:11px;letter-spacing:2px;color:#86e7df;margin:0'>DONATO AQUINO BARRIOS · PORTAFOLIO</p>" +
            $"<h1 style='font-size:25px;line-height:1.4;margin:12px 0 0'>{E(Topic(topic))}</h1></td></tr><tr><td style='padding:24px'><table width='100%' cellpadding='0' cellspacing='0' style='font-size:14px;border-collapse:collapse'>" +
            Row("Nombre", name) + Row("Responder a", email) + Row("Organización", company) + Row("Tecnologías de interés", string.Join(", ", tools.Select(ToolLabel))) + Row("Alcance / plazo", scope) +
            $"</table><h2 style='font-size:17px;color:#86e7df;margin-top:28px'>Mensaje</h2><div style='padding:18px;background:#0b1b2a;border:1px solid #315469;border-radius:10px;overflow-wrap:anywhere'>{E(message).Replace("\n", "<br>")}</div>" +
            (files.Length > 0 ? $"<p style='font-size:13px;color:#a9c4d8'><strong>Adjuntos:</strong> {E(string.Join(", ", files))}</p>" : "") +
            $"<p style='font-size:11px;color:#90a8bc;margin-top:28px'>Referencia: {id}<br>Fecha UTC: {DateTimeOffset.UtcNow:yyyy-MM-dd HH:mm}<br>Solicitud enviada con autorización de contacto. Puedes usar Responder para contactar a la persona.</p></td></tr></table></td></tr></table></body></html>";
    }
    private sealed record ContactFile(string Name, string Type, byte[] Bytes);
    private sealed class Receipt(string hash)
    {
        public string Hash { get; } = hash; public volatile string State = "processing"; public DateTimeOffset Expires { get; } = DateTimeOffset.UtcNow.AddHours(24);
    }
}
sealed class ContactError(string code, int status) : Exception(code)
{
    public string Code { get; } = code; public int Status { get; } = status;
}
