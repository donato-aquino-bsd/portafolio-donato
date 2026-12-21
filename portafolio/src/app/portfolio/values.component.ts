import { Component, inject } from "@angular/core";

import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioValues]",
  standalone: true,
  templateUrl: "./values.component.html",
})
export class ValuesSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
}
