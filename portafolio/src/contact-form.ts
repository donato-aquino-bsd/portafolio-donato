import { ChangeDetectorRef, Component, ElementRef, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PortfolioI18n } from "./i18n";

@Component({
  selector: "portfolio-contact",
  standalone: true,
  imports: [FormsModule],
  template: `
    <form
      class="contact-form"
      (ngSubmit)="$event.preventDefault()"
      (input)="whatsappLink.set('')"
      novalidate
      aria-labelledby="contact-form-title"
    >
      <div class="contact-form-heading">
        <span class="contact-form-symbol" aria-hidden="true">⌘</span>
        <div>
          <p class="contact-kicker">{{ t("CONTACTO PROFESIONAL") }}</p>
          <h3 id="contact-form-title">
            {{ t("Cuéntame qué tienes en mente") }}
          </h3>
          <p>
            {{
              t("Elige lo que te interese y comparte los detalles a tu ritmo.")
            }}
          </p>
        </div>
        <span class="contact-step-count">{{ step() + 1 }} / 3</span>
      </div>
      <nav class="contact-steps" [attr.aria-label]="t('Pasos del contacto')">
        @for (label of steps; track label; let index = $index) {
          <button
            type="button"
            [attr.aria-current]="step() === index ? 'step' : null"
            [class.selected]="step() === index"
            [class.complete]="completed(index)"
            (click)="go(index)"
          >
            <span aria-hidden="true">{{
              completed(index) ? "✓" : index + 1
            }}</span
            >{{ t(label) }}
          </button>
        }
      </nav>
      @if (step() === 0) {
        <fieldset>
          <legend>{{ t("¿Sobre qué te gustaría conversar?") }}</legend>
          <div class="contact-topics">
            @for (option of topics; track option.id) {
              <button
                type="button"
                [attr.aria-pressed]="topic === option.id"
                [class.selected]="topic === option.id"
                (click)="topic = option.id"
              >
                <span class="topic-symbol" aria-hidden="true">{{
                  option.icon
                }}</span
                ><span
                  ><strong>{{ t(option.label) }}</strong
                  ><small>{{ t(option.detail) }}</small></span
                ><span class="topic-check" aria-hidden="true">{{
                  topic === option.id ? "✓" : "↗"
                }}</span>
              </button>
            }
          </div>
        </fieldset>
        <fieldset>
          <legend>
            {{ t("Tecnologías o servicios de interés") }}
            <small>{{ t("Opcional") }}</small>
          </legend>
          <div class="contact-options">
            @for (tool of tools; track tool.id) {
              <button
                type="button"
                [attr.aria-pressed]="selected.includes(tool.id)"
                [class.selected]="selected.includes(tool.id)"
                (click)="toggle(tool.id)"
              >
                <span aria-hidden="true">{{
                  selected.includes(tool.id) ? "✓" : "＋"
                }}</span
                >{{ t(tool.label) }}
              </button>
            }
          </div>
        </fieldset>
        <div class="contact-brief">
          <label for="project-scope"
            ><span>{{ t("Alcance o plazo aproximado") }}</span
            ><small>{{ t("Opcional") }}</small></label
          >
          <p id="scope-help">
            {{
              t(
                "Si ya lo sabes, indica qué necesitas y para cuándo. También puedes dejarlo abierto."
              )
            }}
          </p>
          <div class="scope-input">
            <span aria-hidden="true">⌁</span
            ><input
              id="project-scope"
              name="scope"
              [(ngModel)]="scope"
              maxlength="200"
              aria-describedby="scope-help"
              [placeholder]="
                t('Tu idea, el alcance o la fecha que tienes en mente')
              "
            />
          </div>
        </div>
        <div class="contact-footer">
          <button class="contact-primary" type="button" (click)="go(1)">
            {{ t("Continuar") }} →</button
          ><span>{{ t("Puedes continuar sin seleccionar tecnologías.") }}</span>
        </div>
      }
      @if (step() === 1) {
        <div class="message-tools">
          <label for="contact-message">{{ t("Tu mensaje") }} <span class="required-mark" aria-hidden="true">*</span></label>
          <button type="button" aria-controls="writing-help" [attr.aria-expanded]="helpOpen()"
            (click)="helpOpen.set(!helpOpen())">{{ t("Ayuda para redactar") }} {{ helpOpen() ? "−" : "+" }}</button>
        </div>
        <div id="writing-help" [hidden]="!helpOpen()">
          {{ t("Explica qué necesitas, para cuándo y qué resultado esperas. Antes de continuar, revisa los detalles y evita incluir contraseñas.") }}
        </div>
        <textarea id="contact-message" aria-describedby="message-hint"
            name="message"
            (input)="clearLengthError()"
            [(ngModel)]="message"
            minlength="20"
            maxlength="6000"
            rows="7"
            required
            [attr.aria-invalid]="needsMessage() && !!error()"
          ></textarea>
        <p class="contact-hint" id="message-hint">
          {{
            t(
              "Describe lo que necesitas, el objetivo y cualquier detalle útil."
            )
          }}
          {{ message.length }} / 6000
        </p>
        @if (error() && message.trim().length < 20) {
          <p class="contact-error" role="alert">{{ t(error()) }}</p>
        }
        <label class="contact-upload"
          >{{ t("Adjuntar documentos o imágenes") }}
          <small>{{ t("Opcional") }}</small
          ><span class="upload-hint"
            ><span aria-hidden="true">⇧</span
            >{{ t("Comparte un documento o una imagen de referencia.") }}</span
          ><input
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
            (change)="chooseFiles($event)"
        /></label>
        <p class="contact-hint">
          {{
            t(
              "Hasta 2 archivos, de 1 MB cada uno. PDF, Word (.docx), TXT, PNG o JPG."
            )
          }}
        </p>
        <ul class="contact-files">
          @for (file of files(); track $index; let index = $index) {
            <li>
              <span>{{ file.name }}</span
              ><button type="button" (click)="removeFile(index)">
                {{ t("Quitar archivo") }}
              </button>
            </li>
          }
        </ul>
        <div class="contact-footer">
          <button type="button" (click)="go(0)">← {{ t("Volver") }}</button
          ><button type="button" class="contact-primary" (click)="go(2)">
            {{ t("Continuar") }} →
          </button>
        </div>
      }
      @if (step() === 2) {
        @if (needsMessage()) {
          <div class="message-reminder">
            <p id="pending-message" role="status">{{ t("Puedes completar tus datos ahora. Antes de enviar la consulta, escribe un mensaje de al menos 20 caracteres.") }}</p>
            <button type="button" aria-describedby="pending-message" (click)="go(1)">{{ t("Ir al mensaje") }}</button>
          </div>
        }
        <p class="required-note">
          {{ t("Los campos con * son obligatorios. La empresa es opcional.") }}
        </p>
        <div class="contact-fields">
          <label
            >{{ t("Tu nombre") }}
            <span class="required-mark" aria-hidden="true">*</span
            ><input
              name="name"
              [(ngModel)]="name"
              autocomplete="name"
              minlength="2"
              maxlength="100"
              required
              [attr.aria-invalid]="attempted() && !validName()"
              aria-describedby="name-error"
            />
            @if (attempted() && !validName()) {
              <small id="name-error" class="field-error">{{
                t("Escribe tu nombre, con al menos 2 caracteres.")
              }}</small>
            }</label
          ><label
            >{{ t("Tu correo para responderte") }}
            <span class="required-mark" aria-hidden="true">*</span
            ><input
              name="email"
              [(ngModel)]="email"
              type="email"
              autocomplete="email"
              maxlength="254"
              required
              [attr.aria-invalid]="attempted() && !validEmail()"
              aria-describedby="email-error"
            />
            @if (attempted() && !validEmail()) {
              <small id="email-error" class="field-error">{{
                t("Escribe un correo válido para poder responderte.")
              }}</small>
            }
          </label>
        </div>
        <label
          >{{ t("Organización o empresa") }} <small>{{ t("Opcional") }}</small
          ><input
            name="company"
            [(ngModel)]="company"
            autocomplete="organization"
            maxlength="150"
        /></label>
        <div class="contact-summary">
          <strong>{{ t("Resumen de tu consulta") }}</strong>
          <p>{{ t(topicLabel()) }}</p>
          <p>{{ selectedLabels() || t("Sin tecnologías seleccionadas") }}</p>
          <p>{{ files().length }} {{ t("archivos adjuntos") }}</p>
          <button type="button" (click)="go(0)">
            {{ t("Editar selección") }}
          </button>
        </div>
        <label class="contact-consent"
          ><input
            name="consent"
            type="checkbox"
            [(ngModel)]="consent"
            required
          /><span>{{
            t(
              "Autorizo usar estos datos y adjuntos para responder a mi consulta."
            )
          }}</span></label
        >
        <details>
          <summary>{{ t("Privacidad de esta consulta") }}</summary>
          <p>
            {{
              t(
                "Elige correo o WhatsApp para compartir tu consulta con Donato. No se publicará en el portafolio ni se utilizará para campañas. En WhatsApp revisarás el mensaje antes de enviarlo; los adjuntos sólo se envían por correo."
              )
            }}
          </p>
        </details>
        @if (!ready()) {
          <p class="contact-unavailable" role="status">
            {{
              t(
                "El envío del formulario no está disponible en este momento. Puedes pedirle al asistente otra vía de contacto."
              )
            }}
          </p>
        }
        <div class="contact-channels">
          <p>{{ t("¿Cómo prefieres continuar?") }}</p>
          <span>{{
            t("Correo con adjuntos o un mensaje preparado para WhatsApp.")
          }}</span>
          <div class="channel-actions">
            <button
              type="button"
              (click)="submit()"
              class="contact-primary"
              [disabled]="sending() || !ready() || sent() || uncertain()"
            >
              <span aria-hidden="true">✉</span>
              {{ t(sending() ? "Enviando…" : "Enviar por correo") }}</button
            ><button
              type="button"
              class="contact-whatsapp"
              (click)="prepareWhatsApp()"
              [disabled]="sending() || !whatsAppReady()"
            >
              <span aria-hidden="true">↗</span>
              {{ t("Continuar por WhatsApp") }}
            </button>
          </div>
          <small>{{
            t("WhatsApp se abrirá con tu mensaje. Tú decides cuándo enviarlo.")
          }}</small>
          @if (files().length) {
            <small class="attachment-note">{{
              t(
                "Los archivos no se adjuntan a WhatsApp. Puedes compartirlos después dentro del chat."
              )
            }}</small>
          }
        </div>
        @if (whatsappLink()) {
          <a
            class="whatsapp-launch"
            [href]="whatsappLink()"
            target="_blank"
            rel="noopener noreferrer"
            >{{ t("Abrir WhatsApp con mi mensaje") }} ↗</a
          >
        }
        <div class="contact-footer">
          <button type="button" (click)="go(1)" [disabled]="sending()">
            ← {{ t("Volver") }}
          </button>
        </div>
      }
      <label class="contact-trap" aria-hidden="true"
        >Website<input
          name="website"
          [(ngModel)]="website"
          tabindex="-1"
          autocomplete="off"
      /></label>
      @if (error() && (step() !== 1 || message.trim().length >= 20)) {
        <p class="contact-error" role="alert">{{ t(error()) }}</p>
      }
      @if (sent()) {
        <div class="contact-success" role="status">
          <strong>{{ t("Tu mensaje fue aceptado para entrega.") }}</strong>
          <p>
            {{
              t(
                "Gracias por escribir. Donato podrá responder al correo que indicaste."
              )
            }}
          </p>
          <code>{{ receipt() }}</code>
        </div>
      }
    </form>
  `,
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
      icon: "↗",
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
    if (this.error() === "Escribe un mensaje de al menos 20 caracteres.") this.error.set("");
  }
  private showStep(step: number) {
    this.step.set(step);
    // Render inside the user gesture so mobile keyboards can focus the new control.
    this.changeDetector.detectChanges();
    const root: HTMLElement = this.host.nativeElement;
    const nav = root.querySelector<HTMLElement>(".contact-steps")!;
    const target = root.querySelector<HTMLElement>(".message-reminder button") ?? root.querySelector<HTMLElement>([
      ".contact-topics button.selected", "textarea[name=message]", "input[name=name]",
    ][step])!;
    target.focus({ preventScroll: true });
    const align = () => {
      if (!target.isConnected || document.activeElement !== target) return;
      const top = (document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0) + 10;
      const viewport = window.visualViewport;
      const available = (viewport?.height ?? innerHeight) - top;
      const field = target.getBoundingClientRect();
      const start = nav.getBoundingClientRect().top;
      // Prefer the full step. In a short viewport keep the field and its label in view.
      const anchor = field.top - start + Math.min(field.height, 126) > available
        ? Math.max(start, field.top - Math.max(0, Math.min(62, available - Math.min(field.height, 126))))
        : start;
      window.scrollBy({top: anchor - top - (viewport?.offsetTop ?? 0), behavior: "instant"});
    };
    align();
    requestAnimationFrame(align);
    const viewport = window.visualViewport;
    if (viewport) {
      const cleanup = () => viewport.removeEventListener("resize", align);
      viewport.addEventListener("resize", align);
      target.addEventListener("blur", cleanup, {once:true});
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
