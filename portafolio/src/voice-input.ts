import {
  Component,
  inject,
  input,
  output,
  signal,
  OnDestroy,
} from "@angular/core";
import { PortfolioI18n } from "./i18n";

/** Captura breve y cancelable. La transcripción siempre se revisa antes de enviarse. */
@Component({
  selector: "portfolio-voice-input",
  standalone: true,
  template: ` <div
    class="voice-input"
    [class.listening]="state() === 'listening'"
    (keydown.escape)="dismiss($event)"
    (mouseenter)="helpVisible.set(true)"
    (mouseleave)="helpVisible.set(false)"
    (focusout)="onFocusOut($event)"
  >
    <button
      type="button"
      class="voice-trigger"
      (click)="helpVisible.set(false); toggle()"
      (focus)="helpVisible.set(true)"
      [disabled]="
        disabled() || state() === 'transcribing' || state() === 'requesting'
      "
      [attr.aria-pressed]="state() === 'listening'"
      [attr.aria-describedby]="
        helpVisible() && state() === 'idle' && !notice()
          ? 'voice-input-help'
          : null
      "
      [attr.title]="
        t(
          state() === 'listening'
            ? 'Terminar y transcribir'
            : 'Hablar mi consulta'
        )
      "
      [attr.aria-label]="
        t(
          state() === 'listening'
            ? 'Terminar y transcribir'
            : 'Hablar mi consulta'
        )
      "
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="2" width="6" height="13" rx="3" />
        <path d="M6 10v2a6 6 0 0 0 12 0v-2M12 18v4M8 22h8" />
      </svg>
    </button>
    @if (state() !== "idle" || notice()) {
      <div class="voice-bubble voice-feedback">
        <span role="status" aria-live="polite">
          @if (state() === "listening") {
            <span class="mic-waves" aria-hidden="true">▂ ▆ ▃ █ ▃ ▆ ▂</span>
          }
          {{ t(status()) }}
          @if (state() === "listening") {
            {{ seconds() }} s / 60 s
          }
        </span>
        <button
          type="button"
          (click)="cancel()"
          [attr.title]="t('Cerrar aviso y cancelar grabación')"
          [attr.aria-label]="t('Cerrar aviso y cancelar grabación')"
        >
          ×
        </button>
      </div>
    }
    @if (helpVisible() && state() === "idle" && !notice()) {
      <div class="voice-bubble">
        <span id="voice-input-help" role="tooltip">{{
          t("Pulsa el micrófono, habla y revisa el texto antes de enviarlo.")
        }}</span>
        <button
          type="button"
          (click)="helpVisible.set(false)"
          [attr.aria-label]="t('Cerrar')"
        >
          ×
        </button>
      </div>
    }
  </div>`,
  styleUrl: "./voice-input.css",
})
export class VoiceInput implements OnDestroy {
  readonly disabled = input(false);
  readonly transcript = output<string>();
  readonly active = output<boolean>();
  private readonly i18n = inject(PortfolioI18n);
  readonly state = signal<"idle" | "requesting" | "listening" | "transcribing">(
    "idle",
  );
  readonly notice = signal("");
  readonly seconds = signal(0);
  readonly helpVisible = signal(false);
  private stream?: MediaStream;
  private recorder?: MediaRecorder;
  private timer?: ReturnType<typeof setInterval>;
  private controller?: AbortController;
  private generation = 0;
  t(text: string) {
    return this.i18n.t(text);
  }
  onFocusOut(event: FocusEvent) {
    if (
      !(event.currentTarget as HTMLElement).contains(
        event.relatedTarget as Node | null,
      )
    )
      this.helpVisible.set(false);
  }
  dismiss(event: Event) {
    if (this.helpVisible() || this.state() !== "idle" || this.notice()) {
      event.stopPropagation();
      this.helpVisible.set(false);
      this.cancel();
    }
  }
  status() {
    return this.state() === "requesting"
      ? "Esperando permiso del micrófono…"
      : this.state() === "listening"
        ? "Escuchando…"
        : this.state() === "transcribing"
          ? "Transcribiendo…"
          : this.notice();
  }
  async toggle() {
    if (this.state() === "listening") {
      this.recorder?.stop();
      this.release();
      return;
    }
    if (this.state() !== "idle" || this.disabled()) return;
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      this.notice.set(
        "Este navegador no permite grabar. Puedes escribir tu consulta.",
      );
      return;
    }
    const generation = ++this.generation;
    this.notice.set("");
    this.state.set("requesting");
    this.active.emit(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation !== this.generation) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      this.recorder = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        this.cancel();
        this.notice.set(
          "No se pudo grabar. Revisa el micrófono o escribe tu consulta.",
        );
      };
      recorder.onstop = () => {
        this.release();
        if (generation === this.generation)
          void this.transcribe(
            new Blob(chunks, { type: recorder.mimeType }),
            generation,
          );
      };
      recorder.start(1000);
      this.seconds.set(0);
      this.state.set("listening");
      this.timer = setInterval(() => {
        this.seconds.update((value) => value + 1);
        if (this.seconds() >= 60 && recorder.state === "recording")
          recorder.stop();
      }, 1000);
    } catch {
      if (generation !== this.generation) return;
      this.release();
      this.state.set("idle");
      this.active.emit(false);
      this.notice.set(
        "No se pudo grabar. Revisa el micrófono o escribe tu consulta.",
      );
    }
  }
  private async transcribe(blob: Blob, generation: number) {
    this.state.set("transcribing");
    const controller = new AbortController();
    this.controller = controller;
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      if (blob.size < 100 || blob.size > 4 * 1024 * 1024) throw new Error();
      const form = new FormData();
      const extension = blob.type.includes("mp4")
        ? "mp4"
        : blob.type.includes("ogg")
          ? "ogg"
          : "webm";
      form.append("audio", blob, "consulta." + extension);
      const response = await fetch("/api/assistant/transcribe", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const result = await response.json();
      if (
        !response.ok ||
        typeof result.text !== "string" ||
        !result.text.trim()
      )
        throw new Error();
      if (generation !== this.generation) return;
      this.transcript.emit(result.text.trim());
      this.notice.set("Listo para enviar. Revisa o edita tu consulta.");
    } catch {
      if (generation === this.generation)
        this.notice.set(
          "No se pudo transcribir. Intenta de nuevo o escribe tu consulta.",
        );
    } finally {
      clearTimeout(timeout);
      if (generation === this.generation) {
        this.state.set("idle");
        this.active.emit(false);
      }
    }
  }
  private release() {
    clearInterval(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
  }
  cancel() {
    this.helpVisible.set(false);
    ++this.generation;
    this.controller?.abort();
    if (this.recorder?.state === "recording") this.recorder.stop();
    this.release();
    this.state.set("idle");
    this.notice.set("");
    this.active.emit(false);
  }
  ngOnDestroy() {
    this.cancel();
  }
}
