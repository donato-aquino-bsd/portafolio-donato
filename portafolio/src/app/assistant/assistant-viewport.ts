import {
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
} from "@angular/core";

/** Track both browser strategies: resizing the page or panning its visible area. */
@Directive({ selector: "[assistantViewport]", standalone: true })
export class AssistantViewport implements OnDestroy {
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>)
    .nativeElement;
  private readonly view = window.visualViewport;
  private readonly listeners = new AbortController();
  private readonly dismissOnHistoryTap = (event: Event) => {
    if (
      event.target instanceof Element &&
      event.target.closest(".assistant-scroll") &&
      document.activeElement instanceof HTMLInputElement &&
      document.activeElement.id === "question"
    ) {
      document.activeElement.blur();
    }
  };
  private baseline = window.innerHeight;
  private width = window.innerWidth;
  private frame = 0;
  private height = -1;
  private top = -1;
  private compact = false;

  constructor() {
    inject(NgZone).runOutsideAngular(() => {
      const options = { passive: true, signal: this.listeners.signal };
      this.view?.addEventListener("resize", this.schedule, options);
      this.view?.addEventListener("scroll", this.schedule, options);
      window.addEventListener("resize", this.schedule, options);
      this.host.addEventListener("focusin", this.schedule, options);
      this.host.addEventListener("focusout", this.schedule, options);
      this.host.addEventListener("click", this.dismissOnHistoryTap, options);
      this.measure();
    });
  }

  private readonly schedule = () => {
    if (!this.frame) this.frame = requestAnimationFrame(this.measure);
  };

  private readonly measure = () => {
    this.frame = 0;
    const height = Math.round(this.view?.height ?? window.innerHeight);
    const top = Math.max(0, Math.round(this.view?.offsetTop ?? 0));
    if (height <= 0) return;

    const focused = document.activeElement?.id === "question";
    const rotated = Math.abs(window.innerWidth - this.width) > 80;
    if (rotated || (!focused && !this.compact)) {
      this.width = window.innerWidth;
      this.baseline = window.innerHeight;
    }
    // Keep the footer stable throughout keyboard dismissal, including pointer taps.
    const loss = Math.max(this.baseline, window.innerHeight) - height;
    const compact =
      (focused || this.compact) &&
      (loss > (this.compact ? 65 : 100) || (focused && height < 420));
    if (compact !== this.compact) {
      this.compact = compact;
      this.host.classList.toggle("keyboard-open", compact);
    }
    if (height !== this.height) {
      this.height = height;
      this.host.style.setProperty("--assistant-vh", height + "px");
      this.host.classList.toggle("short-chat", height < 285);
    }
    if (top !== this.top) {
      this.top = top;
      this.host.style.setProperty("--assistant-top", top + "px");
    }
  };

  ngOnDestroy() {
    this.listeners.abort();
    cancelAnimationFrame(this.frame);
  }
}
