import { Component, computed, inject, input, signal } from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import { scenarios } from "./catalog";
@Component({
  selector: "portfolio-demo",
  templateUrl: "./demo.component.html",
  styleUrl: "./demo.component.css",
})
export class DemoComponent {
  readonly i18n = inject(PortfolioI18n);
  readonly id = input.required<string>();
  readonly selected = signal(0);
  readonly base =
    "https://github.com/donato-aquino-bsd/portafolio-donato/blob/main/portafolio/";
  readonly scenario = computed(
    () => scenarios[this.id() as keyof typeof scenarios],
  );
  readonly result = computed(() => this.scenario().results[this.selected()]);
  format(value: unknown) {
    return JSON.stringify(value, null, 2).replace(
      /\[\s+([^\[\]]*?)\s+\]/g,
      (_, body: string) => "[" + body.replace(/,\s+/g, ", ") + "]",
    );
  }
}
