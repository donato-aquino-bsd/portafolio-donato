import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject, output, model } from "@angular/core";
import { Topic } from "./catalog";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioSpecialties]",
  standalone: true,
  imports: [PortfolioIcon],
  templateUrl: "./specialties.component.html",
})
export class SpecialtiesSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly topics: Topic[] = ["Todos", "Frontend", "Backend y datos", "IA"];
  readonly topic = model.required<Topic>();
  readonly showReference = output<string>();
  readonly showAssistant = output<void>();
}
