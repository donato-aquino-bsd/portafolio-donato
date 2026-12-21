import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from "pdfjs-dist";

@Component({
  selector: "portfolio-pdf",
  standalone: true,
  templateUrl: "./pdf-viewer.html",
  styleUrl: "./pdf-viewer.css",
})
export class PdfViewer implements AfterViewInit, OnDestroy {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  number(value: number) {
    return new Intl.NumberFormat(this.i18n.locale()).format(value);
  }
  percent(value: number) {
    return new Intl.NumberFormat(this.i18n.locale(), {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(value / 100);
  }
  @Input({ required: true }) url = "";
  @ViewChild("canvas", { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild("container", { static: true })
  container!: ElementRef<HTMLDivElement>;
  readonly page = signal(1);
  readonly total = signal(0);
  readonly zoom = signal(100);
  readonly busy = signal(true);
  readonly error = signal("");
  readonly pageText = signal("");
  private closed = false;
  private document?: PDFDocumentProxy;
  private loading?: PDFDocumentLoadingTask;
  private rendering?: RenderTask;
  private observer?: ResizeObserver;
  private previousWidth = 0;
  private deadline?: number;
  private startDeadline() {
    clearTimeout(this.deadline);
    this.deadline = window.setTimeout(() => {
      this.error.set(
        "El visor tardó demasiado o no es compatible con este navegador.",
      );
      this.busy.set(false);
      this.dispose();
    }, 20000);
  }
  async ngAfterViewInit() {
    this.startDeadline();
    try {
      const pdf = await import("pdfjs-dist");
      if (this.closed) return;
      pdf.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      this.loading = pdf.getDocument({
        url: this.url,
        enableXfa: false,
        cMapUrl: "/pdfjs/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "/pdfjs/standard_fonts/",
        wasmUrl: "/pdfjs/wasm/",
      });
      this.document = await this.loading.promise;
      if (this.closed) return;
      this.total.set(this.document.numPages);
      await this.render();
      if (this.closed) return;
      this.previousWidth = this.container.nativeElement.clientWidth;
      this.observer = new ResizeObserver(() => {
        const width = this.container.nativeElement.clientWidth;
        if (this.busy() || Math.abs(width - this.previousWidth) < 3) return;
        this.previousWidth = width;
        void this.render();
      });
      this.observer.observe(this.container.nativeElement);
    } catch {
      if (!this.closed) {
        clearTimeout(this.deadline);
        this.error.set("No se pudo cargar el documento.");
        this.busy.set(false);
      }
    }
  }
  private async render() {
    if (!this.document || this.closed) return;
    if (!this.busy()) this.startDeadline();
    this.busy.set(true);
    this.error.set("");
    try {
      const page = await this.document.getPage(this.page());
      if (this.closed) return;
      const base = page.getViewport({ scale: 1 });
      const width = Math.max(
        180,
        this.container.nativeElement.clientWidth -
          (innerWidth <= 420 ? 16 : 32),
      );
      const viewport = page.getViewport({
        scale: ((width / base.width) * this.zoom()) / 100,
      });
      const canvas = this.canvas.nativeElement;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(viewport.width * ratio);
      canvas.height = Math.ceil(viewport.height * ratio);
      canvas.style.width = viewport.width + "px";
      canvas.style.height = viewport.height + "px";
      this.rendering = page.render({
        canvas,
        viewport,
        transform: [ratio, 0, 0, ratio, 0, 0],
      });
      await this.rendering.promise;
      const content = await page.getTextContent();
      if (!this.closed)
        this.pageText.set(
          content.items
            .map((item) =>
              "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
            )
            .join(""),
        );
      this.container.nativeElement.scrollTop = 0;
    } catch {
      if (!this.closed) this.error.set("No se pudo dibujar la página.");
    } finally {
      clearTimeout(this.deadline);
      if (!this.closed) this.busy.set(false);
    }
  }
  turn(delta: number) {
    const next = this.page() + delta;
    if (this.busy() || next < 1 || next > this.total()) return;
    this.page.set(next);
    void this.render();
  }
  resize(delta: number) {
    if (!this.busy()) {
      this.zoom.update((value) => Math.max(50, Math.min(250, value + delta)));
      void this.render();
    }
  }
  fit() {
    if (!this.busy()) {
      this.zoom.set(100);
      void this.render();
    }
  }
  ngOnDestroy() {
    this.dispose();
  }
  private dispose() {
    clearTimeout(this.deadline);
    if (this.closed) return;
    this.closed = true;
    this.observer?.disconnect();
    this.rendering?.cancel();
    void this.loading?.destroy().catch(() => {});
  }
}
