using System.Text.Json;
var builder = WebApplication.CreateBuilder(new WebApplicationOptions { ContentRootPath = AppContext.BaseDirectory });
var handler = new Fake();
var assistant = new PortfolioAssistant(new ConfigurationBuilder().AddInMemoryCollection(
    new Dictionary<string,string?> { ["PortfolioAi:ApiKey"] = new string('x', 25) }).Build(), handler, builder.Environment);
foreach (var (kind,expected,count) in new[] {
    ("outside","scope",1), ("technical","technical",1), ("profile","openai",1),
    ("private","privacy-policy",1), ("unsafe","scope",1), ("search","web",2), ("badlink","scope",2), ("failed","scope",2)
}) {
    handler.Kind = kind;
    handler.Count = 0;
    var response = JsonSerializer.SerializeToElement(await assistant.Answer(
        new("Angular + api key TEST_VISITOR", [new("user","TEST_HISTORY")], "es-MX","Frontend"), default));
    if (response.GetProperty("mode").GetString() != expected || handler.Count != count ||
        (expected == "web" && response.GetProperty("parts")[1].GetProperty("Url").GetString() != "https://angular.dev/")) throw new Exception(kind);
    Console.WriteLine(kind + " OK");
}
record ChatRequest(string? Question, ChatTurn[]? History, string Locale, string? Section);
record ChatTurn(string Role, string Text);
sealed class Fake : HttpMessageHandler, IHttpClientFactory {
    public string Kind = "";
    public int Count;
    public HttpClient CreateClient(string name) => new(this, false);
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct) {
        var payload = await request.Content!.ReadAsStringAsync(ct);
        var search = ++Count == 2;
        if (search) {
            if (payload.Contains("TEST_") || payload.Contains("Donato") || !payload.Contains("web_search") || payload.Contains("\"filters\"") ||
                JsonDocument.Parse(payload).RootElement.GetProperty("input").GetString() != "Angular latest version") throw new Exception("Search isolation");
            if (Kind == "failed") return new(System.Net.HttpStatusCode.ServiceUnavailable);
        } else if (!payload.Contains("TEST_HISTORY") || !payload.Contains("Interfaces con Angular") || payload.Contains("web_search"))
            throw new Exception("Context");
        var text = search ? "Docs [1]" : JsonSerializer.Serialize(new {
            kind = Kind is "unsafe" or "badlink" or "failed" ? "search" : Kind, answer = "OK",
            keywords = Kind == "unsafe" ? "Angular TEST_VISITOR" : "Angular latest version"
        });
        var annotations = new[] { new { type = "url_citation", start_index = 5, end_index = 8,
            url = Kind == "badlink" ? "https://angular.dev.example.org/" : "https://angular.dev/" } };
        return new(System.Net.HttpStatusCode.OK) { Content = JsonContent.Create(new {
            output = new[] { new { content = new[] { new { type = "output_text", text, annotations } } } }
        }) };
    }
}
record SpeechRequest(string? AnswerId, string Locale = "es-MX", string? Voice = null, double Rate = 1);
