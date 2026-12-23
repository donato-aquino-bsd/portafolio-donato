using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[Authorize]
public sealed class ReportsController : Controller
{
    [HttpGet("/reports/{id:int}")]
    public IActionResult Details(int id)
    {
        var report = id switch
        {
            1 => new Report("A", 300m),
            2 => new Report("B", 700m),
            3 => new Report("B", 800m),
            _ => null
        };
        if (report is null) return NotFound();
        if (User.FindFirst("scope")?.Value != report.Owner) return Forbid();
        decimal? amount = User.IsInRole("finance") ? report.Total : null;
        return View("Details", new ReportView(id, amount));
    }

    private sealed record Report(string Owner, decimal Total);
}
public sealed record ReportView(int Id, decimal? Amount);
