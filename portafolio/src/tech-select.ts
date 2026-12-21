import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  ViewChild,
  signal,
} from "@angular/core";

export interface SelectOption {
  value: string;
  label: string;
}
let nextSelectId = 0;

/** Selector compartido: mantiene foco, teclado y posición sin recortar los paneles de los modales. */
@Component({
  selector: "portfolio-select",
  standalone: true,
  template: ` <button
      #trigger
      type="button"
      class="select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      [class.compact]="compact"
      [attr.aria-label]="label"
      [attr.aria-expanded]="opened()"
      [attr.aria-controls]="id"
      [attr.aria-activedescendant]="opened() ? id + '-' + active() : null"
      (click)="toggle()"
      (keydown)="onKey($event)"
    >
      <span class="select-copy">
        @if (caption) {
          <span class="select-caption">{{ caption }}</span>
        }
        <span class="select-value">{{
          displayValue || selectedLabel()
        }}</span></span
      >
      <span
        class="select-arrow"
        [class.rotated]="opened()"
        aria-hidden="true"
      ></span>
    </button>
    <div
      #panel
      popover="manual"
      class="select-panel"
      [class.fallback-open]="fallback() && opened()"
      [id]="id"
      role="listbox"
      [attr.aria-label]="label"
      [style.top.px]="top()"
      [style.left.px]="left()"
      [style.width.px]="width()"
      [style.max-height.px]="height()"
      [attr.dir]="direction()"
    >
      @for (option of options; track option.value; let index = $index) {
        <div
          role="option"
          class="select-option"
          [id]="id + '-' + index"
          [attr.aria-selected]="value === option.value"
          [class.active]="active() === index"
          (pointerdown)="$event.preventDefault()"
          (click)="choose(index)"
        >
          <span>{{ option.label }}</span
          ><span class="option-check" aria-hidden="true">{{
            value === option.value ? "✓" : ""
          }}</span>
        </div>
      }
    </div>`,
  styleUrl: "./tech-select.css",
})
export class TechSelect {
  @Input({ required: true }) label = "";
  @Input() caption = "";
  @Input() displayValue = "";
  @Input() compact = false;
  @Input() options: readonly SelectOption[] = [];
  @Input() value = "";
  @Output() valueChange = new EventEmitter<string>();
  @ViewChild("trigger", { static: true })
  trigger!: ElementRef<HTMLButtonElement>;
  @ViewChild("panel", { static: true }) panel!: ElementRef<HTMLElement>;
  readonly id = "portfolio-select-" + ++nextSelectId;
  readonly opened = signal(false);
  readonly active = signal(0);
  readonly fallback = signal(false);
  readonly top = signal(0);
  readonly left = signal(0);
  readonly width = signal(220);
  readonly height = signal(280);
  readonly direction = signal("ltr");
  private search = "";
  private searchAt = 0;
  selectedLabel() {
    return (
      this.options.find((option) => option.value === this.value)?.label ?? ""
    );
  }
  toggle() {
    this.opened() ? this.close() : this.open();
  }
  open() {
    if (!this.options.length) return;
    const box = this.trigger.nativeElement.getBoundingClientRect();
    const rtl =
      getComputedStyle(this.trigger.nativeElement).direction === "rtl";
    const width = Math.min(Math.max(box.width, 220), window.innerWidth - 24);
    const below = window.innerHeight - box.bottom - 20;
    const above = box.top - 20;
    const wanted = Math.min(320, this.options.length * 49 + 16);
    const upwards = below < wanted && above > below;
    const height = Math.max(48, Math.min(wanted, upwards ? above : below));
    this.width.set(width);
    this.height.set(height);
    this.direction.set(rtl ? "rtl" : "ltr");
    this.left.set(
      Math.max(
        12,
        Math.min(
          rtl ? box.right - width : box.left,
          window.innerWidth - width - 12,
        ),
      ),
    );
    this.top.set(upwards ? Math.max(12, box.top - height - 8) : box.bottom + 8);
    this.active.set(
      Math.max(
        0,
        this.options.findIndex((option) => option.value === this.value),
      ),
    );
    this.opened.set(true);
    this.search = "";
    const panel = this.panel.nativeElement;
    if (typeof panel.showPopover === "function") panel.showPopover();
    else this.fallback.set(true);
    requestAnimationFrame(() => this.revealActive());
  }
  close() {
    if (!this.opened()) return;
    this.opened.set(false);
    const panel = this.panel.nativeElement;
    if (typeof panel.hidePopover === "function") panel.hidePopover();
  }
  choose(index: number) {
    const option = this.options[index];
    if (!option) return;
    this.valueChange.emit(option.value);
    this.close();
    this.trigger.nativeElement.focus();
  }
  private revealActive() {
    this.panel.nativeElement
      .querySelector("#" + this.id + "-" + this.active())
      ?.scrollIntoView({ block: "nearest" });
  }
  onKey(event: KeyboardEvent) {
    if (event.key === "Tab") {
      this.close();
      return;
    }
    if (event.key === "Escape" && this.opened()) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      return;
    }
    if (
      ["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)
    ) {
      event.preventDefault();
      event.stopPropagation();
      if (!this.opened()) {
        this.open();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        this.choose(this.active());
        return;
      }
      this.active.set(
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? this.options.length - 1
            : (this.active() +
                (event.key === "ArrowDown" ? 1 : -1) +
                this.options.length) %
              this.options.length,
      );
      this.revealActive();
      return;
    }
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      if (!this.opened()) this.open();
      const now = Date.now();
      this.search =
        (now - this.searchAt < 700 ? this.search : "") +
        event.key.toLocaleLowerCase();
      this.searchAt = now;
      const index = this.options.findIndex((option) =>
        option.label.toLocaleLowerCase().startsWith(this.search),
      );
      if (index >= 0) {
        this.active.set(index);
        this.revealActive();
      }
    }
  }
  @HostListener("document:pointerdown", ["$event"]) outside(
    event: PointerEvent,
  ) {
    if (
      this.opened() &&
      !this.trigger.nativeElement.contains(event.target as Node) &&
      !this.panel.nativeElement.contains(event.target as Node)
    )
      this.close();
  }
  @HostListener("window:resize") resize() {
    this.close();
  }
  @HostListener("window:scroll") scroll() {
    this.close();
  }
}
