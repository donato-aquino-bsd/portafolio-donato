import { architectureSource, githubExample } from "./github";
import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject, output, model, signal } from "@angular/core";
import { Topic } from "./catalog";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioSpecialties]",
  standalone: true,
  imports: [PortfolioIcon],
  styleUrl: "./specialties.component.css",
  templateUrl: "./specialties.component.html",
})
export class SpecialtiesSection {
  readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly githubExample = githubExample;
  readonly architectureSource = architectureSource;
  readonly dataLabs = [
    { id: "sql", label: "SQL Server", detail: "Consultas y ventanas" },
    { id: "triggers", label: "T-SQL", detail: "Triggers y auditoría" },
    { id: "teradata", label: "Teradata", detail: "QUALIFY · RANK" },
    { id: "warehouse", label: "Data Warehouse", detail: "SCD 2 · ETL" },
    { id: "hadoop", label: "Hadoop", detail: "Streaming · MapReduce" },
  ];
  readonly animated = signal(false);
  private previousOverflow = "";
  private trigger?: HTMLButtonElement;
  openArchitecture(dialog: HTMLDialogElement, trigger: HTMLButtonElement) {
    this.trigger = trigger;
    this.animated.set(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
  }
  restorePage() {
    this.animated.set(false);
    document.body.style.overflow = this.previousOverflow;
    this.trigger?.focus({ preventScroll: true });
  }
  readonly topics: Topic[] = ["Todos", "Frontend", "Backend y datos", "IA"];
  readonly topic = model.required<Topic>();
  readonly showReference = output<string>();
  readonly showAssistant = output<void>();
}
