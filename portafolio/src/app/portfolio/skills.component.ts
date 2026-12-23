import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject, output } from "@angular/core";
import data from "../../../api/professional-experience.json";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioSkills]",
  standalone: true,
  imports: [PortfolioIcon],
  templateUrl: "./skills.component.html",
})
export class SkillsSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly skillGroups = [
    {
      name: "Frontend",
      references: ["angular"],
      icon: "⌘",
      text: "AngularJS · Angular 11–22 · TypeScript · RxJS · Signals · Angular Material · PrimeNG · Tailwind CSS · HTML / CSS / SCSS",
    },
    {
      name: "Backend",
      references: ["dotnet", "mvc"],
      icon: "{ }",
      text: "C# · .NET Framework · .NET Core · .NET 10 · ASP.NET MVC · Entity Framework Core · APIs REST · Node.js · PHP",
    },
    {
      name: "Datos & DWH",
      references: ["sql", "teradata", "etl"],
      icon: "▥",
      text: "Data Warehouse · SQL Server · Teradata · T-SQL · PostgreSQL · MySQL · SSIS / DTSX · SQL Server Agent",
    },
    {
      name: "Nube & entrega",
      references: ["azure"],
      icon: "up",
      text: "Azure · Azure DevOps · IIS · máquinas virtuales · Docker · Git / GitHub · CI/CD · Windows / Linux · Postman",
    },
    {
      name: "IA & automatización",
      references: ["ai", "automation"],
      icon: "✦",
      text: "OpenAI Responses API · Codex · incorporación de Claude · contexto · conocimiento · Python · PowerShell",
    },
    {
      name: "Colaboración",
      references: ["documents", "recovery"],
      icon: "◎",
      text: "Slack · Linear · Visual Studio / VS Code · PDF.js · Google Drive · documentación · Excel · respaldos y recuperación",
    },
    {
      name: "Correo e integraciones",
      references: ["email", "contact"],
      icon: "mail",
      text: "Correo transaccional · SMTP · Gmail · Outlook · Microsoft Graph · HTML / CSS",
    },
  ];
  readonly showReference = output<string>();
  referenceName(id: string) {
    return (
      [...data.technologies, ...data.cases].find((item) => item.id === id)
        ?.name ?? ""
    );
  }
}
