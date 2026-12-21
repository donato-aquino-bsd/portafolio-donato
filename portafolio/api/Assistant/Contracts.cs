record ChatRequest(string? Question, ChatTurn[]? History, string Locale = "es-MX", string? Section = null);
record ChatTurn(string Role, string Text);
record SpeechRequest(string? AnswerId, string Locale = "es-MX", string? Voice = null, double Rate = 1);
