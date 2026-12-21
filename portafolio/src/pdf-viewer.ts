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
import { PortfolioI18n } from "./i18n";
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from "pdfjs-dist";

@Component({
  selector: "portfolio-pdf",
  standalone: true,
  template: `
    <nav class="pdf-controls" [attr.aria-label]="t('Páginas y zoom del PDF')">
      <button
        type="button"
        (click)="turn(-1)"
        [disabled]="busy() || page() <= 1"
        [attr.aria-label]="t('Página anterior')"
      >
        ←
      </button>
      <span aria-live="polite"
        >{{ t("Página") }} {{ number(page()) }} {{ t("de") }}
        {{ total() ? number(total()) : "…" }}</span
      >
      <button
        type="button"
        (click)="turn(1)"
        [disabled]="busy() || page() >= total()"
        [attr.aria-label]="t('Página siguiente')"
      >
        →
      </button>
      <span class="separator"></span>
      <button
        type="button"
        (click)="resize(-25)"
        [disabled]="busy() || zoom() <= 50"
        [attr.aria-label]="t('Reducir PDF')"
      >
        −
      </button>
      <output [attr.aria-label]="t('Zoom')">{{ percent(zoom()) }}</output>
      <button
        type="button"
        (click)="resize(25)"
        [disabled]="busy() || zoom() >= 250"
        [attr.aria-label]="t('Ampliar PDF')"
      >
        +
      </button>
      <button type="button" (click)="fit()" [disabled]="busy()">
        {{ t("Ajustar") }}
      </button>
    </nav>
    @if (busy()) {
      <div class="pdf-status" role="status"><div class="startup__core" aria-hidden="true">
          <span class="startup__orbit startup__orbit--outer"></span>
          <span class="startup__orbit startup__orbit--inner"></span>
          <svg class="startup__chip" viewBox="0 0 80 80" fill="none">
            <path d="M28 10v12m12-12v12m12-12v12M28 58v12m12-12v12m12-12v12M10 28h12M10 40h12M10 52h12m36-24h12M58 40h12M58 52h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <rect x="22" y="22" width="36" height="36" rx="10" stroke="currentColor" stroke-width="2"/>
            <path d="m35 32-8 8 8 8m10-16 8 8-8 8m-3-20-5 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="startup__signal startup__signal--one"></span>
          <span class="startup__signal startup__signal--two"></span>
        </div>
        {{ total() ? t("Preparando página…") : t("Cargando CV…") }}</div>
    }
    @if (error()) {
      <p class="pdf-status" role="alert">
        {{ t(error()) }} {{ t("Puedes usar Abrir aparte o Descargar.") }}
      </p>
    }
    <div
      #container
      class="pdf-scroll" [style.visibility]="busy() || error() ? 'hidden' : 'visible'"
      tabindex="0"
      [attr.aria-label]="t('Documento PDF; desplázate para recorrer la página')"
    >
      <canvas
        #canvas
        role="img"
        [attr.aria-label]="t('Página') + ' ' + page() + ' · CV'"
      ></canvas>
    </div>
    <div class="pdf-readable" aria-live="polite">{{ pageText() }}</div>
  `,
  styles: [
    `
      :host {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .pdf-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        padding: 10px;
        flex-shrink: 0;
        background: #10243b;
        color: #e7eefc;
        border-bottom: 1px solid #35536c;
        font: 13px/1.5 system-ui;
      }
      .pdf-controls button {
        min-width: 44px;
        min-height: 44px;
        padding: 9px 12px;
        border: 1px solid #5de4dd66;
        border-radius: 10px;
        background: linear-gradient(135deg, #175069, #173348);
        color: #eff6ff;
        cursor: pointer;
        box-shadow: inset 0 1px #b5ffff14;
      }
      .pdf-controls button:hover:not(:disabled) {
        border-color: #76f2e6;
        box-shadow: 0 0 14px #5de4dd22;
      }
      .pdf-controls button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .pdf-controls button:focus-visible,
      .pdf-scroll:focus-visible {
        outline: 2px solid #9badff;
        outline-offset: -2px;
      }
      .pdf-controls output {
        min-width: 40px;
        text-align: center;
      }
      .separator {
        width: 8px;
      }
      .pdf-scroll {
        flex: 1;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        touch-action: pan-x pan-y pinch-zoom;
        -webkit-overflow-scrolling: touch;
        padding: 16px;
        background: #08131f;
      }
      canvas {
        display: block;
        background: #fff;
        margin: 0 auto;
        box-shadow: 0 6px 24px #0006;
      }
      .pdf-status {
        margin: 0;
        padding: 8px;
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        text-align: center;
        overflow: auto;
        z-index: 2;
        font: 600 16px/1.6 system-ui;
        color: #c2d3ec;
        background: radial-gradient(ellipse at center, #15364e, #081321 76%);
      }
      .startup__core {
        flex-shrink: 0;
        zoom: .68;
      }
      .pdf-readable {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: pre-wrap;
      }
      @media (max-width: 420px) {
        .pdf-controls {
          gap: 5px;
          padding: 8px;
          font-size: 12px;
        }
        .pdf-controls button {
          padding: 5px 8px;
        }
        .separator {
          display: none;
        }
        .pdf-scroll {
          padding: 8px;
        }
      }
    `,
  ],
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
      this.error.set("El visor tardó demasiado o no es compatible con este navegador.");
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
