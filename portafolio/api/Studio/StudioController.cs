using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;

namespace Portfolio.Studio;

[ApiController]
[Route("api/studio")]
public sealed class StudioController : ControllerBase
{
    // Only bundled queries are executable. No user SQL or shared connection.
    private static readonly Dictionary<string, string> Queries =
        new[] { "sql", "warehouse", "triggers", "teradata", "hadoop", "etl" }
            .ToDictionary(id => id, LoadQuery);

    [HttpGet("{id}")]
    public IActionResult Report(string id, [FromQuery] bool alternate = false)
    {
        if (!Queries.TryGetValue(id, out var query)) return NotFound();
        using var db = new SqliteConnection("Data Source=:memory:;Pooling=False");
        db.Open();
        using var command = db.CreateCommand();
        command.CommandText = query;
        command.Parameters.AddWithValue("$alternate", alternate ? 1 : 0);
        using var reader = command.ExecuteReader();
        var rows = new List<Dictionary<string, object?>>();
        while (reader.Read())
        {
            var row = new Dictionary<string, object?>();
            for (var i = 0; i < reader.FieldCount; i++)
                row[reader.GetName(i)] = reader.IsDBNull(i) ? null : reader.GetValue(i);
            rows.Add(row);
        }
        return Ok(new { id, alternate, rows });
    }

    private static string LoadQuery(string id)
    {
        using var file = typeof(StudioController).Assembly
            .GetManifestResourceStream($"Studio.{id}.sql")!;
        using var reader = new StreamReader(file);
        return reader.ReadToEnd();
    }
}
