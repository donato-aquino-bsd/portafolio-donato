import { PortfolioIcon } from "../shared/icon.component";
import { Component, inject } from "@angular/core";
import { ContactForm } from "./contact-form";
import { PortfolioI18n } from "../shared/i18n";
@Component({
  selector: "section[portfolioContact]",
  standalone: true,
  imports: [PortfolioIcon, ContactForm],
  templateUrl: "./contact.component.html",
})
export class ContactSection {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
}
