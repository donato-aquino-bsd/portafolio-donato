import {
  AfterViewInit,
  Directive,
  ElementRef,
  HostListener,
  OnDestroy,
} from "@angular/core";

@Directive({ selector: "[draggableFab]", standalone: true })
export class DraggableFab implements AfterViewInit, OnDestroy {
  private pointer?: {
    id: number;
    x: number;
    y: number;
    left: number;
    top: number;
  };
  private moved = false;
  private positioned = false;
  private closed = false;
  private readonly key = "donato-assistant-position";
  private readonly preventDraggedClick = (event: MouseEvent) => {
    if (this.moved) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.moved = false;
    }
  };
  constructor(private readonly element: ElementRef<HTMLButtonElement>) {
    element.nativeElement.addEventListener(
      "click",
      this.preventDraggedClick,
      true,
    );
  }
  ngAfterViewInit() {
    setTimeout(() => {
      if (this.closed) return;
      try {
        const saved = JSON.parse(localStorage.getItem(this.key) || "null");
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
          const rect = this.element.nativeElement.getBoundingClientRect();
          this.place(
            saved.x * (innerWidth - rect.width),
            saved.y * (innerHeight - rect.height),
          );
        }
      } catch {
        /* Position storage is optional. */
      }
    });
  }
  @HostListener("pointerdown", ["$event"]) start(event: PointerEvent) {
    if (event.button !== 0) return;
    const rect = this.element.nativeElement.getBoundingClientRect();
    this.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: rect.left,
      top: rect.top,
    };
    this.moved = false;
    this.element.nativeElement.setPointerCapture(event.pointerId);
  }
  @HostListener("pointermove", ["$event"]) move(event: PointerEvent) {
    if (this.pointer?.id !== event.pointerId) return;
    const x = event.clientX - this.pointer.x,
      y = event.clientY - this.pointer.y;
    if (!this.moved && Math.hypot(x, y) < 8) return;
    this.moved = true;
    this.place(this.pointer.left + x, this.pointer.top + y);
  }
  @HostListener("pointerup", ["$event"]) end(event: PointerEvent) {
    if (this.pointer?.id !== event.pointerId) return;
    if (this.moved) this.save();
    this.pointer = undefined;
    if (this.element.nativeElement.hasPointerCapture(event.pointerId))
      this.element.nativeElement.releasePointerCapture(event.pointerId);
  }
  @HostListener("pointercancel") cancel() {
    this.pointer = undefined;
    this.moved = false;
  }
  @HostListener("window:resize") resize() {
    if (!this.positioned) return;
    const rect = this.element.nativeElement.getBoundingClientRect();
    this.place(rect.left, rect.top);
  }
  @HostListener("keydown", ["$event"]) keyboard(event: KeyboardEvent) {
    if (event.key === "Home") {
      event.preventDefault();
      this.reset();
      return;
    }
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-12, 0],
      ArrowRight: [12, 0],
      ArrowUp: [0, -12],
      ArrowDown: [0, 12],
    };
    if (!delta[event.key]) return;
    event.preventDefault();
    const rect = this.element.nativeElement.getBoundingClientRect(),
      [x, y] = delta[event.key];
    this.place(rect.left + x, rect.top + y);
    this.save();
  }
  private place(left: number, top: number) {
    const el = this.element.nativeElement,
      rect = el.getBoundingClientRect();
    el.classList.add("user-positioned");
    el.style.left =
      Math.max(24, Math.min(left, innerWidth - rect.width - 24)) + "px";
    el.style.top =
      Math.max(24, Math.min(top, innerHeight - rect.height - 24)) + "px";
    el.style.right = "auto";
    el.style.bottom = "auto";
    this.positioned = true;
  }
  private save() {
    const rect = this.element.nativeElement.getBoundingClientRect();
    try {
      localStorage.setItem(
        this.key,
        JSON.stringify({
          x: rect.left / Math.max(1, innerWidth - rect.width),
          y: rect.top / Math.max(1, innerHeight - rect.height),
        }),
      );
    } catch {}
  }
  private reset() {
    const style = this.element.nativeElement.style;
    for (const property of ["left", "top", "right", "bottom"])
      style.removeProperty(property);
    this.element.nativeElement.classList.remove("user-positioned");
    this.positioned = false;
    try {
      localStorage.removeItem(this.key);
    } catch {}
  }
  ngOnDestroy() {
    this.closed = true;
    this.element.nativeElement.removeEventListener(
      "click",
      this.preventDraggedClick,
      true,
    );
  }
}
