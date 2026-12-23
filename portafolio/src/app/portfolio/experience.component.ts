import { githubExample } from "./github";
import { CvProfile } from "./cv-profile.component";
import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject, output } from "@angular/core";
import data from "../../../api/professional-experience.json";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioExperience]",
  standalone: true,
  imports: [PortfolioIcon, CvProfile],
  styles: [
    ".role-demo{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;color:#7bead9;background:transparent;border:0;cursor:pointer;padding:0;text-align:start;font-weight:600}.role-demo:hover{text-decoration:underline}",
  ],
  templateUrl: "./experience.component.html",
})
export class ExperienceSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly symbols: Record<string, string> = {
    commerce: "M3 4h2l3 12h11l2-9H6M9 20h1m7 0h1M10 11h7",
    learning: "M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5m4-3v8",
    automation: "M3 7h15l-3-3m3 3-3 3M21 17H6l3-3m-3 3 3 3",
    enterprise: "M3 20V9h5v11M8 20V4h8v16m0-9h5v9H3M11 8h2m-2 4h2m-2 4h2",
    portfolio:
      "M12 2v4M4 9q0-3 3-3h10q3 0 3 3v8q0 3-3 3H7q-3 0-3-3ZM8 11v2m8-2v2m-6 3h4M2 11v4m20-4v4",
    hybrid: "M9 18H2V4h18v4M5 8h4m-4 3h2m6 0h9v10h-9Zm4 7h1",
    documents: "M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h6",
    recovery:
      "M3 10a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 3l-2-3m0 6v-6h6",
    contact: "M2 5h20v14H2ZM2 6l10 8L22 6",
  };
  readonly githubExample = githubExample;
  readonly caseStudies = data.cases;
  readonly showReference = output<string>();
}
