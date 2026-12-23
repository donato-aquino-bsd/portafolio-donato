import { Component, input } from "@angular/core";

@Component({
  selector: "portfolio-icon",
  host: { "aria-hidden": "true" },
  styles: [
    `
      :host {
        display: inline-block;
        width: 1em;
        height: 1em;
        flex: none;
        vertical-align: -0.12em;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.25"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @switch (name()) {
        @case ("down") {
          <path d="M5 5 19 19M6 19h13V6" />
        }
        @case ("mail") {
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 6 9 7 9-7" />
        }
        @case ("settings") {
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.5" />
          <path
            d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"
          />
        }
        @case ("play") {
          <path d="M6 4v16l13-8Z" fill="currentColor" />
        }
        @case ("pause") {
          <path d="M8 5v14M16 5v14" stroke-width="4" />
        }
        @default {
          <path d="M5 19 19 5M6 5h13v13" />
        }
      }
    </svg>
  `,
})
export class PortfolioIcon {
  readonly name = input<"up" | "down" | "mail" | "settings" | "play" | "pause">(
    "up",
  );
}
