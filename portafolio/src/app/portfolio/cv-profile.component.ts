import {
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import resumes from "../cv/resumes.json";

type Block = (typeof resumes.es.blocks)[number];
function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}
function sections(blocks: Block[]) {
  const groups: { title: string; body: Block[] }[] = [];
  const intro: Block[] = [];
  for (const block of blocks) {
    if (block.kind === "heading")
      groups.push({ title: block.text, body: groups.length ? [] : intro });
    else (groups.at(-1)?.body ?? intro).push(block);
  }
  return groups;
}
@Component({
  selector: "portfolio-cv-profile",
  templateUrl: "./cv-profile.component.html",
  styleUrl: "./cv-profile.component.css",
})
export class CvProfile {
  readonly i18n = inject(PortfolioI18n);
  readonly language = linkedSignal<"es" | "en">(() =>
    this.i18n.language() === "es" ? "es" : "en",
  );
  readonly query = signal("");
  highlights(text: string) {
    const term = normalize(this.query());
    return term.length > 0 && normalize(text).includes(term);
  }
  readonly groups = computed(() => sections(resumes[this.language()].blocks));
  readonly matches = computed(() => {
    const query = normalize(this.query());
    return this.groups().filter(
      (group) =>
        normalize(group.title).includes(query) ||
        group.body.some((block) => normalize(block.text).includes(query)),
    );
  });
}
