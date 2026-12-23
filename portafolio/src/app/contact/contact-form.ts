import { PortfolioIcon } from "../shared/icon.component";
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PortfolioI18n } from "../shared/i18n";

@Component({
  selector: "portfolio-contact",
  standalone: true,
  imports: [PortfolioIcon, FormsModule],
  templateUrl: "./contact-form.html",
  styleUrl: "./contact-form.css",
})
export class ContactForm {
  private readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly steps = ["Interés", "Mensaje", "Tus datos"];
  readonly topics = [
    {
      id: "question",
      label: "Consulta",
      icon: "?",
      detail: "Aclara una duda o una necesidad técnica.",
    },
    {
      id: "proposal",
      label: "Propuesta de proyecto",
      icon: "⌘",
      detail: "Una idea para construir o mejorar.",
    },
    {
      id: "opportunity",
      label: "Oportunidad profesional",
      icon: "up",
      detail: "Conversemos sobre un puesto o un equipo.",
    },
    {
      id: "collaboration",
      label: "Colaboración",
      icon: "◇",
      detail: "Sumemos experiencia a una iniciativa.",
    },
  ];
  readonly tools = [
    { id: "angular", label: "Angular / Frontend" },
    { id: "dotnet", label: ".NET / MVC" },
    { id: "sql", label: "SQL Server" },
    { id: "teradata", label: "Teradata / DWH" },
    { id: "azure", label: "Azure / Cloud" },
    { id: "ai", label: "IA / AI" },
    { id: "automation", label: "Automatización" },
    { id: "other", label: "Otro" },
  ];
  readonly step = signal(0);
  readonly files = signal<File[]>([]);
  readonly error = signal("");
  readonly ready = signal(false);
  readonly whatsAppReady = signal(false);
  readonly whatsappLink = signal("");
  readonly sending = signal(false);
  readonly sent = signal(false);
  readonly uncertain = signal(false);
  readonly attempted = signal(false);
  readonly receipt = signal("");
  name = "";
  email = "";
  company = "";
  scope = "";
  message = "";
  topic = "question";
  selected: string[] = [];
  consent = false;
  website = "";
  private requestId = crypto.randomUUID();
  constructor() {
    void fetch("/api/contact/options")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        this.ready.set(data?.ready === true);
        this.whatsAppReady.set(data?.whatsAppReady === true);
      })
      .catch(() => {});
  }
  topicLabel() {
    return this.topics.find((x) => x.id === this.topic)!.label;
  }
  selectedLabels() {
    return this.tools
      .filter((x) => this.selected.includes(x.id))
      .map((x) => this.t(x.label))
      .join(" · ");
  }
  toggle(id: string) {
    this.selected = this.selected.includes(id)
      ? this.selected.filter((x) => x !== id)
      : [...this.selected, id];
  }
  readonly helpOpen = signal(false);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly changeDetector = inject(ChangeDetectorRef);
  clearLengthError() {
    if (this.error() === "Escribe un mensaje de al menos 20 caracteres.")
      this.error.set("");
  }
  private showStep(step: number) {
    this.step.set(step);
    // Render inside the user gesture so mobile keyboards can focus the new control.
    this.changeDetector.detectChanges();
    const root: HTMLElement = this.host.nativeElement;
    const nav = root.querySelector<HTMLElement>(".contact-steps")!;
    const target =
      root.querySelector<HTMLElement>(".message-reminder button") ??
      root.querySelector<HTMLElement>(
        [
          ".contact-topics button.selected",
          "textarea[name=message]",
          "input[name=name]",
        ][step],
      )!;
    target.focus({ preventScroll: true });
    const align = () => {
      if (!target.isConnected || document.activeElement !== target) return;
      const top =
        (document.querySelector(".site-header")?.getBoundingClientRect()
          .bottom ?? 0) + 10;
      const viewport = window.visualViewport;
      const available = (viewport?.height ?? innerHeight) - top;
      const field = target.getBoundingClientRect();
      const start = nav.getBoundingClientRect().top;
      // Prefer the full step. In a short viewport keep the field and its label in view.
      const anchor =
        field.top - start + Math.min(field.height, 126) > available
          ? Math.max(
              start,
              field.top -
                Math.max(
                  0,
                  Math.min(62, available - Math.min(field.height, 126)),
                ),
            )
          : start;
      window.scrollBy({
        top: anchor - top - (viewport?.offsetTop ?? 0),
        behavior: "instant",
      });
    };
    align();
    requestAnimationFrame(align);
    const viewport = window.visualViewport;
    if (viewport) {
      const cleanup = () => viewport.removeEventListener("resize", align);
      viewport.addEventListener("resize", align);
      target.addEventListener("blur", cleanup, { once: true });
      window.setTimeout(cleanup, 850);
    }
  }
  needsMessage() {
    return this.message.trim().length < 20;
  }
  completed(index: number) {
    return this.step() > index && (index !== 1 || !this.needsMessage());
  }
  go(step: number) {
    if (this.sending()) return;
    this.error.set("");
    this.whatsappLink.set("");
    this.showStep(step);
  }
  chooseFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files ?? []);
    input.value = "";
    if (
      picked.length + this.files().length > 2 ||
      picked.some((x) => x.size > 1_048_576 || !x.size)
    ) {
      this.error.set("Revisa el límite: 2 archivos de hasta 1 MB cada uno.");
      return;
    }
    if (picked.some((x) => !/\.(pdf|docx|txt|png|jpe?g)$/i.test(x.name))) {
      this.error.set("Ese tipo de archivo no está permitido.");
      return;
    }
    this.error.set("");
    this.files.update((current) => [...current, ...picked]);
  }
  removeFile(index: number) {
    this.files.update((current) => current.filter((_, i) => i !== index));
  }
  validName() {
    return this.name.trim().length >= 2;
  }
  validEmail() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim());
  }
  validate() {
    this.error.set("");
    if (this.message.trim().length < 20) {
      this.error.set("Escribe un mensaje de al menos 20 caracteres.");
      this.showStep(1);
      return false;
    }
    this.attempted.set(true);
    if (!this.validName() || !this.validEmail() || !this.consent) {
      this.error.set(
        "Revisa tu nombre, correo, mensaje y autorización de contacto.",
      );
      return false;
    }
    return true;
  }
  async prepareWhatsApp() {
    if (this.sending() || !this.validate()) return;
    this.whatsappLink.set("");
    this.sending.set(true);
    // La respuesta sólo prepara el enlace; abrirlo no confirma un mensaje enviado.
    const data = new FormData();
    for (const [key, value] of Object.entries({
      name: this.name.trim(),
      email: this.email.trim(),
      message: this.message.trim(),
      company: this.company.trim(),
      scope: this.scope.trim(),
      topic: this.topic,
      consent: String(this.consent),
      website: this.website,
    }))
      data.append(key, value);
    for (const id of this.selected) data.append("tools", id);
    try {
      const response = await fetch("/api/contact/whatsapp", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (
        !response.ok ||
        typeof result.url !== "string" ||
        !result.url.startsWith("https://wa.me/")
      )
        throw Error();
      this.whatsappLink.set(result.url);
      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch {
      this.error.set(
        "No se pudo preparar WhatsApp. Conservamos tus datos para intentarlo de nuevo.",
      );
    } finally {
      this.sending.set(false);
    }
  }
  async submit() {
    if (this.step() !== 2) return;
    if (this.sending() || this.sent() || this.uncertain()) return;
    if (!this.validate()) return;
    if (!this.ready()) {
      this.error.set(
        "El envío del formulario no está disponible en este momento. Puedes pedirle al asistente otra vía de contacto.",
      );
      return;
    }
    const data = new FormData();
    for (const [key, value] of Object.entries({
      requestId: this.requestId,
      name: this.name.trim(),
      email: this.email.trim(),
      message: this.message.trim(),
      company: this.company.trim(),
      scope: this.scope.trim(),
      topic: this.topic,
      consent: String(this.consent),
      website: this.website,
    }))
      data.append(key, value);
    for (const id of this.selected) data.append("tools", id);
    for (const file of this.files()) data.append("files", file, file.name);
    this.sending.set(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(70_000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.state === "accepted") {
        this.sent.set(true);
        this.receipt.set(result.reference);
        this.files.set([]);
        return;
      }
      const code = result.error;
      if (code === "send_uncertain" || code === "processing") {
        this.uncertain.set(true);
        this.error.set(
          "No se pudo confirmar el envío. Evita reenviar la consulta; pide al asistente otra vía de contacto.",
        );
      } else if (code === "file_size")
        this.error.set("Revisa el límite: 2 archivos de hasta 1 MB cada uno.");
      else if (code === "file_type")
        this.error.set("Ese tipo de archivo no está permitido.");
      else if (code === "invalid_fields")
        this.error.set(
          "Revisa tu nombre, correo, mensaje y autorización de contacto.",
        );
      else if (response.status === 429)
        this.error.set(
          "Hay demasiados intentos. Espera unos minutos antes de volver a enviar.",
        );
      else
        this.error.set(
          "No se pudo enviar la consulta. Conservamos tu texto en esta pantalla para que puedas revisarlo.",
        );
    } catch {
      this.uncertain.set(true);
      this.error.set(
        "No se pudo confirmar el envío. Evita reenviar la consulta; pide al asistente otra vía de contacto.",
      );
    } finally {
      this.sending.set(false);
    }
  }
}
