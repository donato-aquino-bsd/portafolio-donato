internal static class LocalSettings
{
    // Only import known keys. Configuration files stay outside the public web root.
    public static void LoadLocalSettings(this WebApplicationBuilder builder)
    {
        var envFile = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "..", "..", ".env.local"));
        var privateKeys = new Dictionary<string, string>
        {
            ["OPENAI_API_KEY"] = "PortfolioAi:ApiKey",
            ["PORTFOLIO_CONTACT_EMAIL"] = "PortfolioContact:RecipientEmail",
            ["PORTFOLIO_CONTACT_WHATSAPP"] = "PortfolioContact:WhatsApp",
            ["PORTFOLIO_MAIL_SENDER"] = "PortfolioContact:SenderEmail",
            ["PORTFOLIO_MAIL_CLIENT_ID"] = "PortfolioContact:ClientId",
            ["PORTFOLIO_MAIL_CLIENT_SECRET"] = "PortfolioContact:ClientSecret",
            ["PORTFOLIO_MAIL_REFRESH_TOKEN"] = "PortfolioContact:RefreshToken"
            ,
            ["PORTFOLIO_MAIL_USER"] = "PortfolioContact:SmtpUser"
            ,
            ["PORTFOLIO_MAIL_PASSWORD"] = "PortfolioContact:SmtpPassword"
            ,
            ["PORTFOLIO_MAIL_ENABLED"] = "PortfolioContact:Enabled"
        };
        foreach (var privateFile in new[] { envFile, Path.Combine(Path.GetDirectoryName(envFile)!, ".env.mail.local") })
            if (File.Exists(privateFile))
            foreach (var line in File.ReadLines(privateFile))
            {
                var entry = line.Trim();
                var separator = entry.IndexOf('=');
                if (separator < 1 || !privateKeys.TryGetValue(entry[..separator], out var setting))
                    continue;
                var value = entry[(separator + 1)..].Trim().Trim('"', '\'');
                if (value.Length > 0)
                    builder.Configuration[setting] = value;
            }
    }
}
