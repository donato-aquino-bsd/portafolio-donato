using System.Text.Json;

// Consulto únicamente referencias públicas; no necesito credenciales ni una base de datos.
var term = args.FirstOrDefault()?.Trim() ?? "Angular";
if (term.Length > 100)
{
    Console.Error.WriteLine("Usa una búsqueda de hasta 100 caracteres.");
    return 1;
}

var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true, WriteIndented = true };
var file = Path.Combine(AppContext.BaseDirectory, "professional-experience.json");
var catalog = JsonSerializer.Deserialize<ExperienceCatalog>(File.ReadAllText(file), options)
    ?? throw new InvalidDataException("No se pudo cargar el catálogo de referencias.");

// Acoto la búsqueda al nombre y la experiencia aplicada, sin modificar la fuente.
var results = catalog.Technologies.Concat(catalog.Cases)
    .Where(item => item.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
        || item.Applied.Contains(term, StringComparison.OrdinalIgnoreCase))
    .OrderBy(item => item.Name, StringComparer.OrdinalIgnoreCase)
    .Select(item => new { item.Id, item.Name, item.Applied })
    .ToArray();

Console.WriteLine(JsonSerializer.Serialize(new { Search = term, Count = results.Length, Results = results }, options));
return 0;

record ExperienceCatalog(ExperienceItem[] Technologies, ExperienceItem[] Cases);
record ExperienceItem(string Id, string Name, string Applied);
