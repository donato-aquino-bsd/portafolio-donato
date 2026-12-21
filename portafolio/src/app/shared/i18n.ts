import { Injectable, computed, effect, signal } from "@angular/core";

export const languages = [
  { code: "es", name: "Español", locale: "es-MX" },
  { code: "en", name: "English", locale: "en-US" },
  { code: "pt", name: "Português", locale: "pt-BR" },
  { code: "ar", name: "العربية", locale: "ar-SA" },
  { code: "uk", name: "Українська", locale: "uk-UA" },
  { code: "ru", name: "Русский", locale: "ru-RU" },
] as const;
export type Language = (typeof languages)[number]["code"];
export function detectLanguage(values: readonly string[]): Language {
  for (const value of values) {
    const code = value.toLowerCase().split(/[-_]/)[0];
    if (languages.some((language) => language.code === code))
      return code as Language;
  }
  return "es";
}
@Injectable({ providedIn: "root" })
export class PortfolioI18n {
  readonly options = languages;
  readonly preference = signal<Language | "auto">("auto");
  private readonly detected = signal(
    detectLanguage(
      navigator.languages?.length ? navigator.languages : [navigator.language],
    ),
  );
  readonly language = computed(() =>
    this.preference() === "auto"
      ? this.detected()
      : (this.preference() as Language),
  );
  readonly locale = computed(
    () =>
      languages.find((language) => language.code === this.language())!.locale,
  );
  readonly dictionary = signal<Record<string, string>>({});
  readonly loading = signal(false);
  private generation = 0;
  constructor() {
    try {
      const saved = localStorage.getItem("donato-portfolio-language");
      if (
        saved === "auto" ||
        languages.some((language) => language.code === saved)
      )
        this.preference.set(saved as Language | "auto");
    } catch {}
    window.addEventListener("languagechange", () =>
      this.detected.set(
        detectLanguage(
          navigator.languages?.length
            ? navigator.languages
            : [navigator.language],
        ),
      ),
    );
    effect(() => {
      const language = this.language(),
        generation = ++this.generation;
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
      this.dictionary.set({});
      if (language === "es") {
        this.loading.set(false);
        return;
      }
      this.loading.set(true);
      void fetch("/i18n/" + language + ".json")
        .then((response) => {
          if (!response.ok) throw new Error("Dictionary unavailable");
          return response.json();
        })
        .then((dictionary) => {
          if (generation !== this.generation) return;
          if (
            dictionary &&
            typeof dictionary === "object" &&
            !Array.isArray(dictionary)
          )
            this.dictionary.set(dictionary);
        })
        .catch(() => {
          /* Spanish remains readable if a local dictionary cannot be loaded. */
        })
        .finally(() => {
          if (generation === this.generation) this.loading.set(false);
        });
    });
  }
  set(value: string) {
    if (
      value !== "auto" &&
      !languages.some((language) => language.code === value)
    )
      return;
    this.preference.set(value as Language | "auto");
    try {
      localStorage.setItem("donato-portfolio-language", value);
    } catch {}
  }
  private readonly metadata = effect(() => {
    document.title =
      "Donato Aquino Barrios · " + this.t("Desarrollo Full Stack");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        this.t(
          "Desarrollo Full Stack, Angular, SQL, .NET, Data Warehouse e integración de IA. Portafolio de Donato Aquino Barrios.",
        ),
      );
  });
  t(text: string): string {
    const key = text.replace(/\s+/g, " ").trim();
    return this.dictionary()[key] ?? text;
  }
}
