import { Component, computed, inject, input } from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import flows from "./flow-specs.json";

@Component({
  selector: "technology-flow",
  templateUrl: "./technology-flow.component.html",
  styleUrl: "./technology-flow.component.css",
})
export class TechnologyFlow {
  readonly topic = input.required<string>();
  readonly i18n = inject(PortfolioI18n);
  readonly steps = computed(() => flows[this.topic() as keyof typeof flows]);
  readonly labels = ["Entrada", "Proceso", "Resultado"];
  readonly icons = [
    "M4 3h11l5 5v13H4z M14 3v6h6M8 13h8M8 17h5",
    "M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18",
    "M3 4h18v14H3zM7 21h10M7 12l3 3 7-7",
  ];
}
