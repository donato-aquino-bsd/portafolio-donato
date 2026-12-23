import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  OnDestroy,
} from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import { TechnologyFlow } from "./technology-flow.component";
import { Studio } from "../studio/studio.component";
import { Guide } from "./reference-guide";
import { technologyLinks } from "./technology-links";
import { githubExample } from "./github";

@Component({
  selector: "reference-viewer",
  imports: [Studio, TechnologyFlow],
  templateUrl: "./reference-viewer.component.html",
  styleUrl: "./reference-viewer.component.css",
})
export class ReferenceViewer implements AfterViewInit, OnDestroy {
  readonly entry = input.required<Guide>();
  readonly closed = output<void>();
  readonly panel = viewChild.required<ElementRef<HTMLDialogElement>>("panel");
  readonly selected = signal("");
  readonly showingDemo = signal(false);
  readonly github = githubExample;
  readonly docs = technologyLinks;
  private readonly i18n = inject(PortfolioI18n);
  private readonly previousOverflow = document.body.style.overflow;
  private readonly trigger = document.activeElement as HTMLElement;
  t(key: string) {
    return this.i18n.t(key);
  }
  ngAfterViewInit() {
    document.body.style.overflow = "hidden";
    this.panel().nativeElement.showModal();
  }
  ngOnDestroy() {
    document.body.style.overflow = this.previousOverflow;
    this.trigger?.focus({ preventScroll: true });
  }
  preview(id = this.selected() || this.entry().demo) {
    this.selected.set(id);
    this.showingDemo.set(true);
  }
}
