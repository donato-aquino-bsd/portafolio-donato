import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject, output } from "@angular/core";
import data from "../../../api/professional-experience.json";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioExperience]",
  standalone: true,
  imports: [PortfolioIcon],
  templateUrl: "./experience.component.html",
})
export class ExperienceSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly caseStudies = data.cases;
  readonly showReference = output<string>();
}
