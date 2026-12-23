import { limitedMotionBudget } from "./shared/motion-budget";
import { PortfolioIcon } from "./shared/icon.component";
import resumes from "./cv/resumes.json";
import { AssistantViewport } from "./assistant/assistant-viewport";
import { Waveform } from "./assistant/waveform";
import { ContactSection } from "./contact/contact.component";
import { ValuesSection } from "./portfolio/values.component";
import { SkillsSection } from "./portfolio/skills.component";
import { Studio } from "./studio/studio.component";
import { githubExample } from "./portfolio/github";
import { ExperienceSection } from "./portfolio/experience.component";
import { SpecialtiesSection } from "./portfolio/specialties.component";
import { Atmosphere } from "./shared/atmosphere.component";
import {
  ExperienceReference,
  Topic,
  MediaAsset,
  mediaAssets,
} from "./portfolio/catalog";
import { SpeechCache } from "./assistant/speech-cache";
import {
  Component,
  HostListener,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { PdfViewer } from "./cv/pdf-viewer";
import { DraggableFab } from "./assistant/draggable-fab";
import { PortfolioI18n } from "./shared/i18n";
import experienceData from "../../api/professional-experience.json";
import { technologyLinks } from "./portfolio/technology-links";
import { TechSelect } from "./shared/tech-select";
import { VoiceInput } from "./assistant/voice-input";

const ASSISTANT_GREETING =
  "Hola, soy el asistente de IA del portafolio de Donato Aquino Barrios. Puedo contarte sobre su experiencia, habilidades y servicios, mostrarte su CV y ayudarte a contactarlo. También puedo responder preguntas de programación. ¿En qué puedo ayudarte?";

@Component({
  selector: "app-root",
  host: {
    "[class.economy]": "economy",
    "[class.dialog-active]": "!!(demo() || media() || reference())",
  },
  standalone: true,
  imports: [
    PortfolioIcon,
    AssistantViewport,
    ContactSection,
    ValuesSection,
    SkillsSection,
    ExperienceSection,
    Studio,

    SpecialtiesSection,
    Atmosphere,
    CommonModule,
    FormsModule,
    PdfViewer,
    DraggableFab,
    TechSelect,
    VoiceInput,
  ],
  templateUrl: "./app.component.html",
})
export class AppComponent {
  readonly economy = limitedMotionBudget();
  readonly i18n = inject(PortfolioI18n);
  t(text: string) {
    return this.i18n.t(text);
  }
  readonly media = signal<MediaAsset | null>(null);
  readonly cvLanguageOptions = [
    { value: "es", label: "Español" },
    { value: "en", label: "English" },
  ];
  languageOptions() {
    return [
      { value: "auto", label: this.t("Automático · dispositivo") },
      ...this.i18n.options.map((option) => ({
        value: option.code,
        label: option.name,
      })),
    ];
  }
  voiceOptions() {
    return [
      { value: "cedar", label: this.t("Cedar · Predeterminada") },
      { value: "coral", label: this.t("Coral") },
    ];
  }
  rateOptions() {
    return [
      { value: "0.75", label: this.t("Pausada · 0.75×") },
      { value: "1", label: this.t("Normal · 1×") },
      { value: "1.25", label: this.t("Ágil · 1.25×") },
    ];
  }
  currentLanguageName() {
    return (
      this.i18n.options.find((option) => option.code === this.i18n.language())
        ?.name ?? "Español"
    );
  }
  readonly menuOpen = signal(false);
  toggleMenu() {
    this.menuOpen.update((value) => !value);
    if (this.menuOpen())
      setTimeout(() =>
        document
          .querySelector<HTMLElement>(".site-navigation.is-open a")
          ?.focus({ preventScroll: true }),
      );
  }
  menuKey(event: KeyboardEvent) {
    if (!this.menuOpen()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeMenu(true);
      return;
    }
    if (event.key !== "Tab") return;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".site-navigation a, .menu-toggle",
      ),
    );
    const current = items.indexOf(document.activeElement as HTMLElement);
    event.preventDefault();
    items[
      (current + (event.shiftKey ? -1 : 1) + items.length) % items.length
    ]?.focus();
  }
  closeMenu(restoreFocus = false) {
    this.menuOpen.set(false);
    if (restoreFocus)
      setTimeout(() =>
        document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus(),
      );
  }
  readonly technologies: ExperienceReference[] = experienceData.technologies;
  readonly caseStudies: ExperienceReference[] = experienceData.cases;
  readonly reference = signal<ExperienceReference | null>(null);
  readonly githubExample = githubExample;
  readonly studioId = signal("");
  private previousOverflow = "";
  private studioTrigger?: HTMLElement;
  openStudio(id: string, dialog: HTMLDialogElement) {
    this.studioTrigger = document.activeElement as HTMLElement;
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    this.studioId.set(id);
    dialog.showModal();
  }
  closeStudio() {
    this.studioId.set("");
    document.body.style.overflow = this.previousOverflow;
    this.studioTrigger?.focus({ preventScroll: true });
  }
  officialLink(tag: string) {
    return technologyLinks[tag] ?? null;
  }
  readonly cvText = signal(false);
  readonly cvFailed = signal(false);
  readonly cvLocale = computed(() =>
    this.media()?.url === this.cvSpanishUrl ? "es" : "en",
  );
  readonly cvBlocks = computed(() => resumes[this.cvLocale()].blocks);
  setCvText(enabled: boolean, failed = false) {
    this.cvFailed.set(failed);
    this.cvText.set(enabled);
    this.mediaNotice.set("");
    if (enabled)
      setTimeout(() =>
        document
          .querySelector<HTMLElement>(".cv-reading")
          ?.focus({ preventScroll: true }),
      );
  }
  readonly mediaNotice = signal("");
  readonly year = new Date().getFullYear();
  readonly topic = signal<Topic>("Todos");
  readonly demo = signal<string | null>(null);
  readonly voiceEnabled = signal(true);
  readonly assistantPanel = signal<"settings" | "terms" | null>(null);
  readonly locale = computed(() => this.i18n.locale());
  readonly cvSpanishUrl = mediaAssets["cvEs"].url;
  readonly primaryCvLanguage = computed(() => {
    const preference = this.i18n.preference();
    const language = preference === "auto" ? navigator.language : preference;
    return language.toLowerCase().split(/[-_]/)[0] === "es" ? "es" : "en";
  });
  readonly primaryCv = computed(
    () => mediaAssets[this.primaryCvLanguage() === "es" ? "cvEs" : "cvEn"],
  );
  readonly voice = signal("cedar");
  readonly speechRate = signal(1);
  readonly speechBusy = signal(false);
  readonly audioUrl = signal("");
  readonly audioNotice = signal("");
  readonly audioPlaying = signal(false);
  readonly audioCurrent = signal(0);
  readonly audioDuration = signal(0);
  readonly audioMuted = signal(false);
  private readonly waveform = new Waveform(
    this.demo,
    this.audioPlaying,
    this.audioNotice,
    (key) => this.t(key),
  );
  private speechRequest?: AbortController;
  private chatRequest?: AbortController;
  readonly pendingQuestion = signal("");
  readonly chatError = signal("");
  private greeted = false;
  private readonly audioCache = new SpeechCache();
  readonly busy = signal(false);
  readonly voiceInputActive = signal(false);
  readonly voiceInput = viewChild(VoiceInput);
  readonly questionHints = signal(false);
  question = "";
  readonly conversation = signal<
    {
      role: string;
      text: string;
      mode?: string;
      whatsapp?: string;
      mail?: string;
      source?: string;
      answerId?: string;
      parts?: { text: string; url?: string }[];
    }[]
  >([
    {
      role: "assistant",
      text: ASSISTANT_GREETING,
      answerId: "portfolio-greeting",
    },
  ]);
  private lastTrigger: HTMLElement | null = null;
  constructor() {
    const example = new URLSearchParams(location.search).get("ejemplo");
    if (example) setTimeout(() => this.openReference(example));
    else if (location.hash === "#cv")
      setTimeout(() =>
        document.getElementById("cv")?.scrollIntoView({ behavior: "instant" }),
      );
    try {
      const prefs = JSON.parse(
        localStorage.getItem("donato-assistant-preferences") || "{}",
      );
      if (["cedar", "coral"].includes(prefs.voice)) this.voice.set(prefs.voice);
      if ([0.75, 1, 1.25].includes(prefs.rate)) this.speechRate.set(prefs.rate);
      if (typeof prefs.voiceEnabled === "boolean")
        this.voiceEnabled.set(prefs.voiceEnabled);
      this.updateGreeting();
    } catch {
      /* A disabled store never prevents the conversation. */
    }
    if (this.voiceEnabled())
      void this.speech("portfolio-greeting").catch(() => {}); // Retry on user request.
    let previousLocale = this.locale();
    effect(() => {
      const locale = this.locale();
      this.i18n.dictionary();
      untracked(() => {
        this.updateGreeting();
        if (locale !== previousLocale) {
          this.stopAudio();
          this.audioUrl.set("");
          this.chatRequest?.abort();
          previousLocale = locale;
        }
      });
    });
  }
  private savePreferences() {
    try {
      localStorage.setItem(
        "donato-assistant-preferences",
        JSON.stringify({
          locale: this.locale(),
          voice: this.voice(),
          rate: this.speechRate(),
          voiceEnabled: this.voiceEnabled(),
        }),
      );
    } catch {
      /* Preferences remain usable for this visit. */
    }
  }
  private updateGreeting() {
    const greeting = this.t(ASSISTANT_GREETING);
    this.conversation.update((rows) =>
      rows.map((row) =>
        row.answerId === "portfolio-greeting"
          ? { ...row, text: greeting }
          : row,
      ),
    );
  }
  private resetPlayerForPreference() {
    this.stopAudio();
    this.waveform.releaseAudioGraph();
    this.audioUrl.set("");
    this.savePreferences();
  }
  setLanguage(value: string) {
    this.i18n.set(value);
  }
  setVoice(value: string) {
    if (["cedar", "coral"].includes(value)) {
      this.voice.set(value);
      this.resetPlayerForPreference();
    }
  }
  setSpeechRate(value: number) {
    if ([0.75, 1, 1.25].includes(value)) {
      this.speechRate.set(value);
      this.resetPlayerForPreference();
    }
  }
  resetPreferences() {
    this.i18n.set("auto");
    this.voice.set("cedar");
    this.speechRate.set(1);
    this.voiceEnabled.set(true);
    this.audioMuted.set(false);
    this.updateGreeting();
    this.resetPlayerForPreference();
  }
  togglePanel(panel: "settings" | "terms") {
    this.assistantPanel.update((current) => (current === panel ? null : panel));
  }
  private readonly injector = inject(Injector);
  private scrollConversation() {
    afterNextRender(
      () => {
        const scroll = document.querySelector(".assistant-scroll");
        const message = scroll?.querySelector(".chat-history > :last-child");
        if (!scroll || !message) return;
        // Short messages stay beside the question. Long answers start on their first line.
        const bounds = message.getBoundingClientRect();
        const offset = bounds.top - scroll.getBoundingClientRect().top;
        scroll.scrollTop +=
          offset + Math.min(0, bounds.height - scroll.clientHeight + 16) - 8;
      },
      { injector: this.injector },
    );
  }
  ngOnDestroy() {
    this.stopAudio();
    this.waveform.releaseAudioGraph();
    this.waveform.close();
    this.chatRequest?.abort();
  }
  // Guarda el disparador del modal para devolver el foco y mantiene las demostraciones separadas de los datos personales.
  openMedia(id: string, event?: Event) {
    if (!Object.hasOwn(mediaAssets, id)) return;
    event?.preventDefault();
    this.lastTrigger = (event?.currentTarget ??
      document.activeElement) as HTMLElement;
    this.mediaNotice.set("");
    this.setCvText(false);
    this.media.set(mediaAssets[id]);
    document.body.style.overflow = "hidden";
    setTimeout(() =>
      document
        .querySelector<HTMLButtonElement>(".media-dialog .close")
        ?.focus(),
    );
  }
  isTechnology(id: string) {
    return this.technologies.some((item) => item.id === id);
  }
  openReference(id: string) {
    const entry = [...this.technologies, ...this.caseStudies].find(
      (item) => item.id === id,
    );
    if (!entry) return;
    this.lastTrigger = document.activeElement as HTMLElement;

    this.reference.set(entry);
    document.body.style.overflow = "hidden";
    setTimeout(() =>
      document
        .querySelector<HTMLButtonElement>(".reference-dialog .close")
        ?.focus(),
    );
  }
  closeReference() {
    this.reference.set(null);
    const url = new URL(location.href);
    if (url.searchParams.has("ejemplo")) {
      url.searchParams.delete("ejemplo");
      history.replaceState(history.state, "", url);
    }
    document.body.style.overflow = "";
    setTimeout(() => {
      if (this.lastTrigger?.isConnected)
        this.lastTrigger.focus({ preventScroll: true });
    });
  }
  changeCvLanguage(language: string) {
    if (this.media()?.kind !== "pdf" || !["es", "en"].includes(language))
      return;
    this.mediaNotice.set("");
    this.cvFailed.set(false);
    this.media.set(mediaAssets[language === "es" ? "cvEs" : "cvEn"]);
  }
  closeMedia() {
    this.media.set(null);
    document.body.style.overflow = "";
    if (document.fullscreenElement?.classList.contains("media-dialog"))
      void document.exitFullscreen().catch(() => {});
    setTimeout(() => {
      if (this.lastTrigger?.isConnected)
        this.lastTrigger.focus({ preventScroll: true });
      else document.querySelector<HTMLButtonElement>(".assistant-fab")?.focus();
    });
  }
  async toggleMediaFullscreen() {
    const dialog = document.querySelector<HTMLElement>(".media-dialog");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (dialog?.requestFullscreen) await dialog.requestFullscreen();
      else
        this.mediaNotice.set(
          "Tu navegador no ofrece pantalla completa aquí. Puedes usar Abrir aparte.",
        );
    } catch {
      this.mediaNotice.set(
        "No se pudo ampliar a pantalla completa. El visor sigue disponible aquí o en Abrir aparte.",
      );
    }
  }
  private assistantContext = "";
  private visibleTopic() {
    const center = window.innerHeight * 0.45;
    const section = Array.from(
      document.querySelectorAll("main > section[id]"),
    ).find((element) => {
      const box = element.getBoundingClientRect();
      return box.top <= center && box.bottom >= center;
    });
    if (section?.id === "proyectos" && this.topic() !== "Todos")
      return this.topic();
    return section?.id ?? "";
  }
  openDemo(name: string) {
    this.assistantContext = (document.activeElement as HTMLElement)?.closest(
      ".project-card",
    )
      ? "IA"
      : this.visibleTopic();
    this.lastTrigger = document.activeElement as HTMLElement;
    this.assistantPanel.set(null);
    this.demo.set(name);
    this.waveform.primeAudioContext();
    if (name === "assistant" && this.voiceEnabled() && !this.greeted) {
      this.greeted = true;
      void this.playSpeech("portfolio-greeting");
    }
    if (this.conversation().length > 1 || this.pendingQuestion())
      this.scrollConversation();
    document.body.style.overflow = "hidden";
    setTimeout(() =>
      document
        .querySelector<HTMLButtonElement>(".demo-dialog .close")
        ?.focus({ preventScroll: true }),
    );
  }
  followAnswer(destination: "cv" | "contacto" | "experiencia") {
    this.closeDemo(false);
    if (destination === "cv") {
      this.openMedia(this.primaryCvLanguage() === "es" ? "cvEs" : "cvEn");
      return;
    }
    requestAnimationFrame(() => {
      const section = document.getElementById(destination);
      const target = section?.querySelector<HTMLElement>(
        destination === "contacto" ? ".contact-form" : "h2",
      );
      if (!target) return;
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  closeDemo(restoreFocus = true) {
    this.questionHints.set(false);
    this.stopAudio();
    this.assistantPanel.set(null);
    this.chatRequest?.abort();
    this.waveform.releaseAudioGraph();
    this.waveform.suspend();
    this.demo.set(null);
    document.body.style.overflow = "";
    if (!restoreFocus) return;
    setTimeout(() => {
      if (this.lastTrigger?.isConnected)
        this.lastTrigger.focus({ preventScroll: true });
      else document.querySelector<HTMLButtonElement>(".assistant-fab")?.focus();
    });
  }
  // Mantiene la navegación de teclado dentro del diálogo y permite cerrarlo sin desplazar el foco al fondo.
  dialogKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (this.assistantPanel()) {
        this.assistantPanel.set(null);
        return;
      }
      if (this.media()) this.closeMedia();
      else if (this.reference()) this.closeReference();
      else this.closeDemo();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = Array.from(
      (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
        "button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),audio[controls],[tabindex='0']",
      ),
    );
    const visible = controls.filter(
      (el) =>
        el.tabIndex >= 0 &&
        el.getClientRects().length &&
        getComputedStyle(el).visibility === "visible",
    );
    const first = visible[0],
      last = visible.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  updateAudioState(event: Event) {
    const audio = event.target as HTMLAudioElement;
    this.audioPlaying.set(!audio.paused && !audio.ended);
    this.audioCurrent.set(audio.currentTime || 0);
    this.audioDuration.set(
      Number.isFinite(audio.duration) ? audio.duration : 0,
    );
    if (!audio.paused && !audio.ended) this.waveform.startSoundWave();
    else this.waveform.stopSoundWave();
  }
  audioTime(value: number) {
    const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    return (
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
    );
  }
  togglePlayback() {
    this.waveform.primeAudioContext();
    const audio = document.querySelector<HTMLAudioElement>("#assistant-audio");
    if (!audio) return;
    if (audio.paused)
      void audio
        .play()
        .catch(() =>
          this.audioNotice.set(
            "No se pudo reproducir el audio. Prueba Escuchar respuesta.",
          ),
        );
    else {
      audio.pause();
      this.audioPlaying.set(false);
    }
  }
  toggleMute() {
    const audio = document.querySelector<HTMLAudioElement>("#assistant-audio");
    if (audio) {
      audio.muted = !audio.muted;
      this.audioMuted.set(audio.muted);
    }
  }
  toggleVoice() {
    this.voiceEnabled.update((value) => !value);
    this.savePreferences();
    if (!this.voiceEnabled()) this.stopAudio();
  }
  stopAudio() {
    this.audioPlaying.set(false);
    this.waveform.stopSoundWave();
    this.speechRequest?.abort();
    document.querySelector<HTMLAudioElement>("#assistant-audio")?.pause();
    this.speechBusy.set(false);
  }
  private speech(answerId: string) {
    return this.audioCache.get({
      answerId,
      locale: this.locale(),
      voice: this.voice(),
      rate: this.speechRate(),
    });
  }
  async playSpeech(answerId: string) {
    this.stopAudio();
    this.audioNotice.set("");
    this.audioCurrent.set(0);
    this.audioDuration.set(0);
    const controller = new AbortController();
    this.speechRequest = controller;
    this.speechBusy.set(true);
    try {
      const url = await this.speech(answerId);
      if (controller.signal.aborted || !this.demo()) return;
      this.audioUrl.set(url);
      setTimeout(() => {
        if (controller.signal.aborted || !this.demo()) return;
        const audio =
          document.querySelector<HTMLAudioElement>("#assistant-audio");
        if (audio) {
          this.waveform.prepareAudioGraph(audio);
          audio.currentTime = 0;
          void audio
            .play()
            .catch(() =>
              this.audioNotice.set(
                "Pulsa reproducir en el audio para escuchar.",
              ),
            );
        }
      });
    } catch {
      if (!controller.signal.aborted)
        this.audioNotice.set(
          "La voz no está disponible. La respuesta escrita sigue aquí.",
        );
    } finally {
      if (this.speechRequest === controller) this.speechBusy.set(false);
    }
  }
  questionSuggestions() {
    const normalize = (text: string) =>
      text
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
    const query = normalize(this.question);
    return [
      "¿Cómo contactar a Donato?",
      "¿Qué experiencia tienes con…?",
      "¿Cuál es tu experiencia profesional?",
      "¿Qué has desarrollado con Angular?",
      "¿Cómo has trabajado con .NET y MVC?",
      "¿Qué experiencia tienes con SQL y Teradata?",
      "¿Cómo has utilizado Azure?",
      "¿Cómo integras inteligencia artificial?",
      "¿Dónde puedo consultar tu CV?",
    ].filter((text) => !query || normalize(this.t(text)).includes(query));
  }
  onQuestionFocusOut(event: FocusEvent) {
    if (
      !(event.currentTarget as HTMLElement).contains(
        event.relatedTarget as Node | null,
      )
    )
      this.questionHints.set(false);
  }
  @HostListener("document:pointerdown", ["$event"])
  closeQuestionHintsOutside(event: Event) {
    if (
      !(event.target instanceof Element) ||
      !event.target.closest(".question-input-wrap")
    )
      this.questionHints.set(false);
  }
  onQuestionKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && this.questionHints()) {
      event.stopPropagation();
      this.questionHints.set(false);
    }
    if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      this.questionSuggestions().length
    ) {
      event.preventDefault();
      this.questionHints.set(true);
      setTimeout(() => {
        const options =
          document.querySelectorAll<HTMLButtonElement>(".question-option");
        options[event.key === "ArrowUp" ? options.length - 1 : 0]?.focus();
      });
    }
  }
  onSuggestionKeydown(event: KeyboardEvent, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const options =
      document.querySelectorAll<HTMLButtonElement>(".question-option");
    options[
      (index + (event.key === "ArrowDown" ? 1 : options.length - 1)) %
        options.length
    ]?.focus();
  }
  suggestQuestion(text: string) {
    this.question = this.t(text);
    this.questionHints.set(false);
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>("#question");
      input?.focus({ preventScroll: true });
      const index = this.question.indexOf("…");
      if (index >= 0) input?.setSelectionRange(index, index + 1);
      this.questionHints.set(false);
    });
  }
  receiveTranscript(text: string) {
    this.question = [this.question.trim(), text].filter(Boolean).join(" ");
    setTimeout(() =>
      document
        .querySelector<HTMLInputElement>("#question")
        ?.focus({ preventScroll: true }),
    );
  }
  async askAssistant(retry = false) {
    if (this.voiceInput()?.state() === "listening") {
      this.voiceInput()?.finish();
      return;
    }
    const text = retry ? this.pendingQuestion() : this.question.trim();
    if (!text || text.length > 500 || this.busy() || this.voiceInputActive())
      return;
    const field = document.querySelector<HTMLInputElement>("#question");
    if (
      document.activeElement === field &&
      (navigator.maxTouchPoints > 0 || field?.closest(".keyboard-open"))
    )
      field?.blur();
    const history = this.conversation()
      .filter((row) => row.answerId !== "portfolio-greeting")
      .slice(-6)
      .map(({ role, text }) => ({ role, text }));
    if (!retry) this.question = "";
    this.pendingQuestion.set(text);
    this.chatError.set("");
    this.busy.set(true);
    this.stopAudio();
    this.questionHints.set(false);
    const controller = new AbortController();
    this.chatRequest = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 45000);
    this.scrollConversation();
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          section: this.assistantContext,
          history,
          locale: this.locale(),
        }),
        signal: controller.signal,
      });
      const answer = await response.json().catch(() => null);
      if (
        !response.ok ||
        typeof answer?.answer !== "string" ||
        !answer.answer.trim()
      ) {
        this.chatError.set(
          response.status === 429
            ? "Se alcanzó el límite de consultas. Puedes seguir revisando el CV."
            : "No recibí una respuesta. Puedes volver a intentarlo.",
        );
        return;
      }
      if (controller.signal.aborted) return;
      this.pendingQuestion.set("");
      // Commit complete exchanges only. A failed attempt must not enter the next prompt.
      this.conversation.update((rows) => [
        ...rows.slice(-10),
        { role: "user", text },
        {
          role: "assistant",
          text: answer.answer,
          mode: answer.mode,
          whatsapp: answer.whatsapp,
          mail: answer.mail,
          source: answer.source,
          parts: answer.parts,
          answerId: answer.answerId,
        },
      ]);
      if (this.voiceEnabled() && this.demo() && answer.answerId)
        void this.playSpeech(answer.answerId);
    } catch {
      this.chatError.set(
        timedOut
          ? "La respuesta tardó demasiado. Puedes volver a intentarlo."
          : controller.signal.aborted
            ? "Consulta interrumpida. Puedes retomarla."
            : "No se pudo conectar. Revisa tu conexión y vuelve a intentarlo.",
      );
    } finally {
      window.clearTimeout(timeout);
      if (this.chatRequest === controller) {
        this.chatRequest = undefined;
        this.busy.set(false);
        if (this.demo()) this.scrollConversation();
      }
    }
  }
}
