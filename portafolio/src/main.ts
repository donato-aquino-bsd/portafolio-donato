import {
  Component,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { PdfViewer } from "./pdf-viewer";
import { DraggableFab } from "./draggable-fab";
import { PortfolioI18n } from "./i18n";
import experienceData from "../api/professional-experience.json";
import { technologyLinks } from "./technology-links";
import { ContactForm } from "./contact-form";
import { TechSelect } from "./tech-select";
import { VoiceInput } from "./voice-input";

type ExperienceReference = {
  id: string;
  name: string;
  icon: string;
  concept: string;
  applied: string;
  examples: string[];
  versions?: string;
  stack: string[];
  sources: { label: string; url: string }[];
  code: { label: string; url: string }[];
};

type Topic = "Todos" | "Frontend" | "Backend y datos" | "IA";
type MediaAsset = {
  title: string;
  url: string;
  kind: "pdf" | "image" | "video";
};
// Only reviewed, same-site assets belong here; never accept a URL from chat or query parameters.
const mediaAssets: Record<string, MediaAsset> = {
  cvEs: {
    title: "CV 2027 · Español",
    url: "/cv/CV_2027_Donato_Aquino_Barrios.pdf",
    kind: "pdf",
  },
  cvEn: {
    title: "CV 2027 · English",
    url: "/cv/CV_2027_Donato_Aquino_Barrios_EN.pdf",
    kind: "pdf",
  },
  portrait: {
    title: "Donato Aquino Barrios · Foto profesional",
    url: "/images/donato-aquino.jpg",
    kind: "image",
  },
};

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PdfViewer,
    DraggableFab,
    ContactForm,
    TechSelect,
    VoiceInput,
  ],
  template: `
    <a class="skip" href="#contenido">{{ t("Saltar al contenido") }}</a>
    <div class="code-atmosphere" aria-hidden="true">
      <div class="ambient-grid"></div>
      <svg
        class="data-neural"
        viewBox="0 0 800 800"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="data-flow" x1="100" y1="100" x2="700" y2="700">
            <stop stop-color="#5de4dd" />
            <stop offset=".5" stop-color="#8e9bff" />
            <stop offset="1" stop-color="#cf98fc" />
          </linearGradient>
        </defs>
        <g class="neural-rings">
          <circle
            cx="400"
            cy="400"
            r="235"
            stroke="#7cb8e2"
            stroke-opacity=".2"
            stroke-dasharray="3 18"
          />
          <circle
            cx="400"
            cy="400"
            r="290"
            stroke="#887ed9"
            stroke-opacity=".16"
            stroke-dasharray="28 12 3 12"
          />
          <circle
            cx="400"
            cy="400"
            r="140"
            stroke="#92ede7"
            stroke-opacity=".2"
          />
        </g>
        <g
          class="neural-connections"
          stroke="url(#data-flow)"
          stroke-width="1.5"
        >
          <path d="M120 230 Q230 120 400 400 T680 570" />
          <path d="M180 570 Q170 360 400 400 T620 180" />
          <path d="M110 400 Q400 170 690 400" />
          <path d="M270 130 Q650 340 400 400 T530 670" />
          <path d="M180 230 L620 570 M180 570 L620 230" />
        </g>
        <g class="neural-pulses" stroke="url(#data-flow)" stroke-width="3">
          <path d="M120 230 Q230 120 400 400 T680 570" />
          <path d="M180 570 Q170 360 400 400 T620 180" />
          <path d="M110 400 Q400 170 690 400" />
          <path d="M270 130 Q650 340 400 400 T530 670" />
        </g>
        <g class="neural-nodes" fill="#b5f5ef" stroke="#e2fffa">
          <circle cx="120" cy="230" r="5" />
          <circle cx="180" cy="570" r="5" />
          <circle cx="620" cy="180" r="6" />
          <circle cx="680" cy="570" r="5" />
          <circle cx="270" cy="130" r="4" />
          <circle cx="530" cy="670" r="5" />
          <circle cx="110" cy="400" r="4" />
          <circle cx="690" cy="400" r="4" />
        </g>
        <circle
          class="neural-core-glow"
          cx="400"
          cy="400"
          r="57"
          fill="#4dcaca20"
          stroke="#9af1ed"
          stroke-width="1.5"
        />
        <path
          d="M400 360 L435 380 V420 L400 440 L365 420 V380 Z"
          stroke="#c9c8ff"
          stroke-width="1.5"
        />
        <text
          x="400"
          y="408"
          text-anchor="middle"
          fill="#cbfffa"
          font-family="monospace"
          font-size="24"
        >
          AI
        </text>
        <text
          x="425"
          y="157"
          fill="#b7b3ed"
          font-family="monospace"
          font-size="12"
        >
          DATA / CONTEXT
        </text>
      </svg>
      <div class="ambient-orb orb-one"></div>
      <div class="ambient-orb orb-two"></div>
      <code class="code-drift code-one"
        >const language = navigator.language;</code
      ><code class="code-drift code-two">display: grid; gap: 1rem;</code
      ><code class="code-drift code-three">await response.json();</code
      ><code class="code-drift code-four">context → response → voice</code>
    </div>
    <header class="topbar shell">
      <a
        class="wordmark"
        href="#inicio"
        [attr.aria-label]="t('Donato Aquino, inicio')"
        ><span class="monogram" aria-hidden="true">DA<span>↗</span></span
        ><strong class="brand-portfolio">{{ t("PORTAFOLIO") }}</strong></a
      >
      <nav
        id="site-navigation"
        class="site-navigation"
        [class.is-open]="menuOpen()"
        [attr.aria-label]="t('Navegación principal')"
        (keydown.escape)="closeMenu(true)"
      >
        <span class="mobile-nav-caption">{{ t("EXPLORA MI TRABAJO") }}</span>
        <a href="#proyectos" (click)="closeMenu()"
          ><span class="nav-index" aria-hidden="true">01</span
          >{{ t("Proyectos")
          }}<span class="nav-arrow" aria-hidden="true">↗</span></a
        >
        <a href="#experiencia" (click)="closeMenu()"
          ><span class="nav-index" aria-hidden="true">02</span
          >{{ t("Experiencia")
          }}<span class="nav-arrow" aria-hidden="true">↗</span></a
        >
        <a href="#herramientas" (click)="closeMenu()"
          ><span class="nav-index" aria-hidden="true">03</span
          >{{ t("Herramientas")
          }}<span class="nav-arrow" aria-hidden="true">↗</span></a
        >
        <a class="nav-contact" href="#contacto" (click)="closeMenu()"
          ><span class="nav-index" aria-hidden="true">04</span
          >{{ t("Contacto") }}
          <span class="nav-arrow" aria-hidden="true">↗</span></a
        >
      </nav>
      <portfolio-select
        class="language-control"
        label="Idioma / Language"
        caption="Idioma / Language"
        [compact]="true"
        [options]="languageOptions()"
        [value]="i18n.preference()"
        [displayValue]="currentLanguageName()"
        (valueChange)="setLanguage($event)"
      />
      <button
        class="menu-toggle"
        type="button"
        [class.is-open]="menuOpen()"
        [attr.aria-expanded]="menuOpen()"
        aria-controls="site-navigation"
        [attr.aria-label]="t(menuOpen() ? 'Cerrar menú' : 'Abrir menú')"
        (click)="toggleMenu()"
      >
        <span class="menu-glyph" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>
    </header>
    @if (menuOpen()) {
      <button
        class="site-menu-backdrop"
        type="button"
        (click)="closeMenu(true)"
        [attr.aria-label]="t('Cerrar menú')"
      ></button>
    }
    <main id="contenido">
      <section id="inicio" class="hero shell">
        <div class="hero-art" aria-hidden="true"></div>
        <div class="hero-copy">
          <div class="eyebrow">
            <span class="live-dot"></span>
            {{ t("DESARROLLADOR FULL STACK · TRABAJO REMOTO") }}
          </div>
          <h1>
            {{ t("Del dato") }}<br />{{ t("al") }}
            <span class="gradient">{{ t("producto.") }}</span>
          </h1>
          <p class="hero-lead">
            {{ t("Interfaces claras. Sistemas conectados.") }}<br />{{
              t("Datos que trabajan a tu favor.")
            }}
          </p>
          <p class="hero-intro">
            {{ t("Soy") }} <strong>{{ t("Donato Aquino Barrios") }}</strong
            >{{
              t(
                ". Desarrollo soluciones con Angular, .NET y SQL; conecto procesos, información e inteligencia artificial."
              )
            }}
          </p>
          <div class="actions">
            <a class="button primary" href="#proyectos"
              >{{ t("Explorar proyectos") }} <span>↘</span></a
            ><a
              class="text-link"
              [href]="primaryCv().url"
              (click)="
                openMedia(
                  primaryCvLanguage() === 'es' ? 'cvEs' : 'cvEn',
                  $event
                )
              "
              aria-haspopup="dialog"
              >{{
                primaryCvLanguage() === "es"
                  ? t("Ver CV · Español ↗")
                  : t("CV · English ↗")
              }}</a
            >
          </div>
          <div class="hero-meta">
            <span>{{ t("⌁ Angular & SQL · +5 años") }}</span
            ><span>{{ t("◎ Remoto / home office") }}</span>
          </div>
        </div>
        <aside class="profile-card">
          <div class="profile-top">
            <span class="tiny-label">{{ t("PERFIL / 01") }}</span
            ><span class="status-light">{{
              t("DESARROLLO E INNOVACIÓN")
            }}</span>
          </div>
          <button
            class="portrait-preview"
            type="button"
            (click)="openMedia('portrait')"
            [attr.aria-label]="t('Ampliar foto de Donato Aquino Barrios')"
            aria-haspopup="dialog"
          >
            <img
              class="portrait"
              src="/images/donato-aquino.jpg"
              [attr.alt]="t('Donato Aquino Barrios')"
              width="460"
              height="460"
            />
          </button>
          <div class="profile-bottom">
            <div>
              <strong>{{ t("Donato Aquino") }}</strong
              ><span>{{ t("Full Stack · Datos · IA aplicada") }}</span>
            </div>
            <span class="profile-arrow">↗</span>
          </div>
          <div class="profile-code">
            <span>const enfoque =</span> 'construir, comprobar, mejorar';
          </div>
        </aside>
      </section>
      <div class="stack-strip">
        <div class="shell">
          @for (technology of technologies; track technology.id) {
            <button
              type="button"
              (click)="openReference(technology.id)"
              aria-haspopup="dialog"
            >
              {{ t(technology.name) }} <span aria-hidden="true">↗</span>
            </button>
          }
        </div>
      </div>
      <section id="proyectos" class="section shell">
        <div class="section-heading">
          <div>
            <p class="eyebrow">{{ t("01 / ESPECIALIDADES") }}</p>
            <h2>
              {{ t("Experiencia que se puede") }}<br /><span class="muted">{{
                t("poner en práctica.")
              }}</span>
            </h2>
          </div>
          <p class="section-note">
            {{ t("Experiencia y herramientas documentadas en mi CV.") }}<br />{{
              t("Sin divulgar información de clientes.")
            }}
          </p>
        </div>
        <div
          class="tabs"
          role="group"
          [attr.aria-label]="t('Filtrar proyectos')"
        >
          @for (tab of topics; track tab) {
            <button
              type="button"
              [class.active]="topic() === tab"
              [attr.aria-pressed]="topic() === tab"
              (click)="topic.set(tab)"
            >
              {{ t(tab) }}
            </button>
          }
        </div>
        <div class="project-grid">
          @if (topic() === "Todos" || topic() === "Frontend") {
            <article class="project-card">
              <div class="project-visual">
                <div class="mock-toolbar">
                  <span class="mini-logo">⌘</span
                  ><span>{{ t("Desarrollo de interfaces") }}</span
                  ><span class="mock-chip">{{ t("Angular") }}</span>
                </div>
                <div class="specialty-visual">
                  {{ t("Interfaces claras.") }}<br /><strong>{{
                    t("Experiencias conectadas.")
                  }}</strong>
                </div>
                <div class="mock-caption">
                  <span>{{ t("Angular Material · PrimeNG") }}</span
                  ><span>{{ t("Tailwind CSS") }}</span>
                </div>
              </div>
              <div class="project-body">
                <span class="project-number">{{ t("01 / FRONTEND") }}</span>
                <h3>
                  {{ t("Del requerimiento") }}<br />{{ t("a la interfaz.") }}
                </h3>
                <p>
                  {{
                    t(
                      "Experiencia en sistemas empresariales, comercio electrónico y portales con roles, catálogos, capacitación y reportes."
                    )
                  }}
                </p>
                <div class="tags">
                  <span>{{ t("Angular") }}</span
                  ><span>{{ t("TypeScript") }}</span
                  ><span>{{ t("RxJS") }}</span>
                </div>
                <button
                  class="project-link"
                  (click)="openReference('commerce')"
                  aria-haspopup="dialog"
                >
                  {{ t("Consultar experiencia") }} <span>↗</span>
                </button>
              </div>
            </article>
          }
          @if (topic() === "Todos" || topic() === "Backend y datos") {
            <article class="project-card">
              <div class="project-visual code-visual">
                <div class="mock-toolbar">
                  <span class="file-dot"></span
                  ><span>{{ t("Integración y datos") }}</span
                  ><span class="mock-chip">{{ t(".NET + SQL") }}</span>
                </div>
                <div class="specialty-visual">
                  {{ t("APIs REST → ETL") }}<br /><strong>{{
                    t("SQL Server · Teradata")
                  }}</strong>
                </div>
                <div class="code-status">
                  {{ t("Data Warehouse · Optimización de consultas") }}
                </div>
              </div>
              <div class="project-body">
                <span class="project-number">{{
                  t("02 / BACKEND Y DATOS")
                }}</span>
                <h3>
                  {{ t("Información que") }}<br />{{ t("sí se conecta.") }}
                </h3>
                <p>
                  {{
                    t(
                      "Desarrollo de APIs .NET, procesos ETL con SSIS/DTSX y trabajo con SQL Server, Teradata y Data Warehouse."
                    )
                  }}
                </p>
                <div class="tags">
                  <span>{{ t("C# / .NET") }}</span
                  ><span>{{ t("T-SQL") }}</span
                  ><span>{{ t("SSIS") }}</span>
                </div>
                <button
                  class="project-link"
                  (click)="openReference('enterprise')"
                  aria-haspopup="dialog"
                >
                  {{ t("Ver trayectoria") }} <span>↗</span>
                </button>
              </div>
            </article>
          }
          @if (topic() === "Todos" || topic() === "IA") {
            <article class="project-card">
              <div class="project-visual assistant-visual">
                <div class="mock-toolbar">
                  <span class="spark">✦</span
                  ><span>{{ t("Donato · Asistente de IA") }}</span>
                </div>
                <div class="specialty-visual">
                  {{ t("Tu consulta.") }}<br /><strong>{{
                    t("Mi experiencia, explicada.")
                  }}</strong>
                </div>
                <div class="source-line">
                  {{ t("Texto y voz generados con IA · Perfil profesional") }}
                </div>
              </div>
              <div class="project-body">
                <span class="project-number">{{ t("03 / IA APLICADA") }}</span>
                <h3>
                  {{ t("Conversemos sobre") }}<br />{{
                    t("lo que puedo aportar.")
                  }}
                </h3>
                <p>
                  {{
                    t(
                      "Consulta mi experiencia, herramientas y servicios con el asistente del portafolio, basado en información profesional aprobada."
                    )
                  }}
                </p>
                <div class="tags">
                  <span>{{ t("OpenAI API") }}</span
                  ><span>{{ t("Contexto") }}</span
                  ><span>{{ t("Voz") }}</span>
                </div>
                <button class="project-link" (click)="openDemo('assistant')">
                  {{ t("Hablar con Donato") }} <span>↗</span>
                </button>
              </div>
            </article>
          }
        </div>
      </section>
      <section id="experiencia" class="section experience-section">
        <div class="shell experience-layout">
          <div>
            <p class="eyebrow">{{ t("02 / EXPERIENCIA") }}</p>
            <h2>
              {{ t("Desarrollar.") }}<br />{{ t("Conectar.") }}<br /><span
                class="gradient"
                >{{ t("Resolver.") }}</span
              >
            </h2>
            <p class="experience-intro">
              {{
                t(
                  "Más de cinco años en Angular y SQL. Aproximadamente dos años integrando IA a nivel intermedio."
                )
              }}
            </p>
            <div class="experience-cv-actions">
              <a
                class="text-link"
                href="/cv/CV_2027_Donato_Aquino_Barrios.pdf"
                (click)="openMedia('cvEs', $event)"
                aria-haspopup="dialog"
                >{{ t("CV · Español ↗") }}</a
              >
              <a
                class="text-link"
                href="/cv/CV_2027_Donato_Aquino_Barrios_EN.pdf"
                (click)="openMedia('cvEn', $event)"
                aria-haspopup="dialog"
                >{{ t("CV · English ↗") }}</a
              >
            </div>
          </div>
          <div class="timeline">
            <article>
              <span class="timeline-dot"></span>
              <p class="tiny-label">{{ t("2019 — ACTUALIDAD") }}</p>
              <h3>{{ t("Analista SQL / Full Stack Developer") }}</h3>
              <h4>{{ t("BSD Enterprise") }}</h4>
              <p>
                {{
                  t(
                    "Sistemas empresariales con Angular y .NET; ETL, Data Warehouse, Teradata, optimización SQL y participación en despliegues."
                  )
                }}
              </p>
            </article>
            <article>
              <span class="timeline-dot"></span>
              <p class="tiny-label">{{ t("ACTUALIDAD") }}</p>
              <h3>{{ t("Desarrollo independiente") }}</h3>
              <p>
                {{
                  t(
                    "Comercio electrónico, portales con roles y permisos, capacitación, reportes, servicios programados e integración de asistentes con IA."
                  )
                }}
              </p>
            </article>
            <article>
              <span class="timeline-dot"></span>
              <p class="tiny-label">2016 — 2019</p>
              <h3>{{ t("Desarrollo de software") }}</h3>
              <h4>{{ t("Xalapa Systems") }}</h4>
              <p>
                {{
                  t(
                    "Aplicaciones web y móviles híbridas, backend e integración de datos."
                  )
                }}
              </p>
            </article>
          </div>
        </div>
        <div class="shell experience-examples">
          <h3>{{ t("Experiencia aplicada por tipo de solución") }}</h3>
          <p class="section-note">
            {{
              t(
                "Ejemplos de trabajo descritos de forma general, sin divulgar información de clientes."
              )
            }}
          </p>
          <div class="case-grid">
            @for (item of caseStudies; track item.id) {
              <button
                type="button"
                class="case-button"
                (click)="openReference(item.id)"
                aria-haspopup="dialog"
              >
                <span class="profile-emblem" aria-hidden="true">{{
                  item.icon
                }}</span
                ><strong>{{ t(item.name) }}</strong
                ><span>{{ t("Explorar experiencia") }} ↗</span>
              </button>
            }
          </div>
        </div>
      </section>
      <section id="herramientas" class="section shell">
        <div class="section-heading">
          <div>
            <p class="eyebrow">{{ t("03 / HERRAMIENTAS") }}</p>
            <h2>
              {{ t("La tecnología,") }}<br /><span class="muted">{{
                t("al servicio de la solución.")
              }}</span>
            </h2>
          </div>
        </div>
        <div class="skills-grid">
          @for (group of skillGroups; track group.name) {
            <article class="skill-group">
              <span class="skill-icon">{{ group.icon }}</span>
              <h3>{{ t(group.name) }}</h3>
              <p>{{ t(group.text) }}</p>
              <div class="technology-actions">
                @for (id of group.references; track id) {
                  <button
                    type="button"
                    (click)="openReference(id)"
                    aria-haspopup="dialog"
                  >
                    {{ t(referenceName(id)) }} ↗
                  </button>
                }
              </div>
            </article>
          }
        </div>
        <div class="method-note">
          <span>✦</span>
          <p>
            <strong>{{ t("Desarrollo e integración con IA.") }}</strong>
            {{
              t(
                "Análisis, implementación, revisión y documentación con herramientas como Codex e incorporación de Claude. Mi trabajo incluye las decisiones técnicas, la validación y el seguimiento de cada entrega, además de integrar modelos mediante APIs."
              )
            }}
          </p>
        </div>
      </section>
      <section
        class="section shell values-section"
        aria-labelledby="values-title"
      >
        <p class="eyebrow">{{ t("VALORES Y FORMA DE TRABAJO") }}</p>
        <h2 id="values-title">{{ t("Compromiso que acompaña al código.") }}</h2>
        <div class="values-grid">
          <article class="skill-group">
            <span class="skill-icon" aria-hidden="true">◎</span>
            <h3>{{ t("Disciplina y constancia") }}</h3>
            <p>
              {{
                t(
                  "Avanzar con orden, dar seguimiento a los pendientes y mantener el esfuerzo hasta cerrar cada entrega."
                )
              }}
            </p>
          </article>
          <article class="skill-group">
            <span class="skill-icon" aria-hidden="true">↗</span>
            <h3>{{ t("Compromiso y mejora continua") }}</h3>
            <p>
              {{
                t(
                  "Revisar lo realizado, aprender de los errores y buscar soluciones útiles, claras y mantenibles."
                )
              }}
            </p>
          </article>
          <article class="skill-group">
            <span class="skill-icon" aria-hidden="true">◇</span>
            <h3>{{ t("Respeto y colaboración") }}</h3>
            <p>
              {{
                t(
                  "Escuchar las necesidades, comunicar avances y limitaciones con claridad y trabajar en equipo."
                )
              }}
            </p>
          </article>
        </div>
        <div class="method-note">
          <span aria-hidden="true">⌘</span>
          <p>
            <strong>{{ t("Código de conducta profesional") }}</strong>
            {{
              t(
                "Tratar a las personas con respeto, proteger la información confidencial, respetar la autoría y comunicar con honestidad lo que está verificado y lo que falta por resolver. Utilizar la IA como apoyo, revisando sus resultados y asumiendo la responsabilidad del trabajo entregado."
              )
            }}
          </p>
        </div>
      </section>
      <section id="contacto" class="section contact-section shell">
        <div class="contact-heading">
          <div>
            <p class="eyebrow">{{ t("04 / SIGUIENTE CONVERSACIÓN") }}</p>
            <h2>
              {{ t("¿Construimos") }}<br /><span class="gradient">{{
                t("algo útil?")
              }}</span>
            </h2>
            <p>
              {{
                t(
                  "Desarrollo frontend y backend, integración de APIs, datos y automatización."
                )
              }}
            </p>
          </div>
          <aside class="contact-availability">
            <span class="availability-mark" aria-hidden="true">↗</span
            ><span class="tiny-label">{{ t("PROYECTOS Y OPORTUNIDADES") }}</span
            ><strong>{{ t("Una conversación para empezar.") }}</strong>
            <p>
              {{
                t(
                  "Comparte tu idea, una necesidad técnica o una oportunidad de trabajo remoto."
                )
              }}
            </p>
            <span class="availability-detail"
              ><i aria-hidden="true"></i
              >{{ t("Trabajo remoto / home office") }}</span
            >
          </aside>
        </div>
        <p class="compensation-note">
          {{
            t(
              "Compensación a conversar según las responsabilidades y el alcance del puesto."
            )
          }}
        </p>
        <portfolio-contact />
        <div class="actions">
          <a
            class="button primary"
            href="https://www.linkedin.com/in/donato-aquino-barrios-82096a58/"
            target="_blank"
            rel="noopener noreferrer"
            >{{ t("Conectar en LinkedIn ↗") }}</a
          ><a
            class="button secondary"
            href="https://github.com/donato-aquino-bsd"
            target="_blank"
            rel="noopener noreferrer"
            >{{ t("Explorar GitHub ↗") }}</a
          >
        </div>
        <nav
          class="profile-links"
          [attr.aria-label]="t('Perfiles profesionales de Donato')"
        >
          <a
            href="https://github.com/donato-aquino-bsd"
            target="_blank"
            rel="noopener noreferrer"
            ><i class="profile-emblem" aria-hidden="true">&lt;/&gt;</i
            ><span>GitHub</span
            ><b class="profile-user">&#64;donato-aquino-bsd</b
            ><small>{{ t("Código y documentación ↗") }}</small></a
          >
          <a
            href="https://www.linkedin.com/in/donato-aquino-barrios-82096a58/"
            target="_blank"
            rel="noopener noreferrer"
            ><i class="profile-emblem" aria-hidden="true">in</i
            ><span>LinkedIn</span
            ><b class="profile-user">Donato Aquino Barrios</b
            ><small>{{ t("Trayectoria profesional ↗") }}</small></a
          >
          <a
            href="https://torre.ai/donatoaquinobarrios"
            target="_blank"
            rel="noopener noreferrer"
            ><i class="profile-emblem" aria-hidden="true">AI</i
            ><span>Torre AI</span
            ><b class="profile-user">&#64;donatoaquinobarrios</b
            ><small>{{ t("Experiencia y habilidades ↗") }}</small></a
          >
          <a
            href="https://www.workana.com/freelancer/5fcfcebb6b9312049c8748bb80bacdef"
            target="_blank"
            rel="noopener noreferrer"
            ><i class="profile-emblem" aria-hidden="true">W</i
            ><span>Workana</span
            ><b class="profile-user">Donato Aquino Barrios</b
            ><small>{{ t("Servicios profesionales ↗") }}</small></a
          >
        </nav>
        <p class="language-note">
          {{
            t(
              "Español nativo · Inglés de lectura intermedia, sin dominio conversacional."
            )
          }}
        </p>
      </section>
    </main>
    <footer class="shell">
      <span>© {{ year }} Donato Aquino Barrios</span
      ><span>{{ t("Angular + .NET · Ingeniería de software") }}</span
      ><a href="#inicio">{{ t("Volver arriba ↑") }}</a>
    </footer>

    <span id="robot-move-help" class="visually-hidden">{{
      t(
        "Arrastra el robot para moverlo. Con teclado usa las flechas; Inicio restaura su posición."
      )
    }}</span>
    @if (!demo() && !media() && !reference()) {
      <button
        class="assistant-fab"
        draggableFab
        type="button"
        (click)="openDemo('assistant')"
        [attr.aria-label]="t('Abrir Donato, asistente de IA')"
        aria-haspopup="dialog"
        aria-describedby="robot-move-help"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M24 8V4M21 4h6"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <rect
            x="8"
            y="12"
            width="32"
            height="27"
            rx="10"
            fill="#142b3b"
            stroke="currentColor"
            stroke-width="2"
          />
          <path
            d="M7 22H4v9h3M41 22h3v9h-3"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <rect x="13" y="18" width="22" height="12" rx="5" fill="#09151f" />
          <circle cx="19" cy="24" r="2.5" fill="currentColor" />
          <circle cx="29" cy="24" r="2.5" fill="currentColor" />
          <rect
            class="robot-mouth"
            x="19"
            y="33"
            width="10"
            height="2"
            rx="1"
            fill="currentColor"
          />
        </svg>
        <span
          >{{ t("Donato") }}<small>{{ t("Asistente de IA") }}</small></span
        >
      </button>
    }

    @if (reference(); as entry) {
      <div
        class="dialog-backdrop reference-backdrop"
        (click)="closeReference()"
      >
        <section
          class="media-dialog reference-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reference-title"
          (click)="$event.stopPropagation()"
          (keydown)="dialogKeydown($event)"
        >
          <header>
            <div>
              <span class="tiny-label">{{
                t("EXPERIENCIA Y REFERENCIAS")
              }}</span>
              <h2 id="reference-title">{{ t(entry.name) }}</h2>
            </div>
            <button
              type="button"
              class="close"
              (click)="closeReference()"
              [attr.aria-label]="t('Cerrar referencia')"
            >
              ×
            </button>
          </header>
          <div
            class="reference-content"
            tabindex="0"
            [attr.aria-label]="t('Contenido de la referencia')"
          >
            <section>
              <h3>
                {{ t(isTechnology(entry.id) ? "¿Qué es?" : "¿Qué resuelve?") }}
              </h3>
              <p>{{ t(entry.concept) }}</p>
            </section>
            <section>
              <h3>{{ t("Cómo lo he trabajado") }}</h3>
              <p>{{ t(entry.applied) }}</p>
              <ul>
                @for (example of entry.examples; track example) {
                  <li>{{ t(example) }}</li>
                }
              </ul>
            </section>
            @if (entry.versions) {
              <section class="reference-version">
                <h3>{{ t("Versiones verificadas") }}</h3>
                <p>{{ t(entry.versions) }}</p>
              </section>
            }
            <section class="reference-example" aria-labelledby="example-title">
              <h3 id="example-title">{{ t("Ejemplo interactivo") }}</h3>
              <p>
                {{
                  t(
                    "Explora las referencias públicas de este portafolio. El filtro se ejecuta en tu navegador."
                  )
                }}
              </p>
              <label for="example-search">{{
                t("Buscar tecnología o experiencia")
              }}</label>
              <input
                id="example-search"
                type="search"
                maxlength="100"
                [ngModel]="exampleQuery()"
                (ngModelChange)="exampleQuery.set($event)"
                autocomplete="off"
              />
              <p class="example-count" aria-live="polite">
                {{ t("Coincidencias") }}: {{ exampleResults().length }}
              </p>
              <ul>
                @for (result of exampleResults().slice(0, 4); track result.id) {
                  <li>
                    <strong>{{ t(result.name) }}</strong>
                  </li>
                }
              </ul>
              @if (!exampleResults().length) {
                <p>
                  {{ t("Prueba con Angular, SQL, datos o automatización.") }}
                </p>
              }
            </section>
            <div class="tags reference-tech-tags">
              @for (tag of entry.stack; track tag) {
                @if (officialLink(tag); as url) {
                  <a
                    [href]="url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.title]="t('Documentación oficial') + ' · ' + tag"
                    >{{ tag }} <span aria-hidden="true">↗</span></a
                  >
                } @else {
                  <span>{{ tag }}</span>
                }
              }
            </div>
            @if (entry.code.length) {
              <section>
                <h3>{{ t("Código público relacionado") }}</h3>
                <p class="reference-caption">
                  {{
                    t(
                      "Estos enlaces muestran código de este portafolio; no exponen repositorios de clientes."
                    )
                  }}
                </p>
                <div class="reference-links">
                  @for (link of entry.code; track link.url) {
                    <a
                      [href]="link.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ t(link.label) }} ↗</a
                    >
                  }
                </div>
              </section>
            }
            @if (entry.sources.length) {
              <section>
                <h3>{{ t("Referencias oficiales") }}</h3>
                <div class="reference-links">
                  @for (link of entry.sources; track link.url) {
                    <a
                      [href]="link.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ t(link.label) }} ↗</a
                    >
                  }
                </div>
              </section>
            }
          </div>
        </section>
      </div>
    }

    @if (media(); as asset) {
      <div class="dialog-backdrop media-backdrop" (click)="closeMedia()">
        <section
          class="media-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-title"
          (click)="$event.stopPropagation()"
          (keydown)="dialogKeydown($event)"
        >
          <header>
            <div>
              <span class="tiny-label">{{
                t("DOCUMENTOS Y MATERIAL PROFESIONAL")
              }}</span>
              <h2 id="media-title">{{ t(asset.title) }}</h2>
            </div>
            <button
              type="button"
              class="close"
              (click)="closeMedia()"
              [attr.aria-label]="t('Cerrar visor')"
            >
              ×
            </button>
          </header>
          <nav
            class="media-toolbar"
            [attr.aria-label]="t('Controles del visor')"
          >
            @if (asset.kind === "pdf") {
              <div class="cv-language">
                <span>{{ t("Idioma del CV") }}</span
                ><portfolio-select
                  [label]="t('Idioma del CV')"
                  [options]="cvLanguageOptions"
                  [value]="asset.url === cvSpanishUrl ? 'es' : 'en'"
                  (valueChange)="changeCvLanguage($event)"
                />
              </div>
            }
            <button type="button" (click)="toggleMediaFullscreen()">
              {{ t("Pantalla completa") }}
            </button>
            @if (asset.kind !== "image") {
              <a [href]="asset.url" target="_blank" rel="noopener noreferrer">{{
                t("Abrir aparte ↗")
              }}</a>
              <a [href]="asset.url" download>{{ t("Descargar ↓") }}</a>
            }
          </nav>
          <div class="media-stage">
            @switch (asset.kind) {
              @case ("pdf") {
                @for (pdfUrl of [asset.url]; track pdfUrl) {
                  <portfolio-pdf [url]="pdfUrl" />
                }
              }
              @case ("image") {
                <img
                  [src]="asset.url"
                  [alt]="t(asset.title)"
                  class="media-image"
                />
              }
              @case ("video") {
                <video
                  [src]="asset.url"
                  controls
                  playsinline
                  preload="metadata"
                  [attr.aria-label]="asset.title"
                ></video>
              }
            }
          </div>
          @if (asset.kind !== "image" || mediaNotice()) {
            <p class="media-help">
              {{
                mediaNotice() ||
                  t(
                    "Si tu navegador no muestra el archivo, puedes abrirlo aparte o descargarlo. En documentos PDF, utiliza las flechas y el zoom; puedes desplazar la página con el dedo."
                  )
              }}
            </p>
          }
        </section>
      </div>
    }

    @if (demo()) {
      <div class="dialog-backdrop assistant-backdrop" (click)="closeDemo()">
        <section
          class="demo-dialog assistant-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-title"
          (click)="$event.stopPropagation()"
          (keydown)="dialogKeydown($event)"
        >
          <header>
            <div class="assistant-identity">
              <span class="ai-avatar" aria-hidden="true">⌘</span>
              <div>
                <span class="tiny-label">{{ t("DONATO AQUINO BARRIOS") }}</span>
                <h2 id="demo-title">
                  {{ t("Donato") }}
                  <span class="ai-label">{{ t("Asistente de IA") }}</span>
                </h2>
              </div>
            </div>
            <button
              class="close"
              (click)="closeDemo()"
              [attr.aria-label]="t('Cerrar asistente')"
            >
              ×
            </button>
          </header>
          <div
            class="assistant-scroll"
            [attr.aria-label]="t('Conversación con Donato')"
          >
            <div class="ai-context-strip">
              <span class="context-dot" aria-hidden="true"></span
              ><span>{{ t("CONTEXTO PROFESIONAL") }}</span
              ><code aria-hidden="true">pregunta → contexto → respuesta</code>
            </div>
            <div class="chat-history" aria-live="polite">
              @for (message of conversation(); track $index) {
                <div
                  class="chat-message"
                  [class.from-user]="message.role === 'user'"
                >
                  <small>{{
                    message.role === "user"
                      ? t("TU CONSULTA")
                      : t("DONATO · ASISTENTE DE IA")
                  }}</small>
                  <p>{{ message.text }}</p>
                  @if (message.source) {
                    <span class="source-line"
                      >{{ t("Fuente:") }} {{ t(message.source) }}</span
                    >
                  }
                  @if (message.answerId) {
                    <button
                      type="button"
                      class="listen-answer"
                      (click)="playSpeech(message.answerId)"
                    >
                      {{ t("Escuchar respuesta") }}
                    </button>
                  }
                </div>
              }
            </div>
          </div>
          <div class="assistant-footer">
            @if (assistantPanel() === "settings") {
              <section
                id="assistant-settings"
                class="assistant-options"
                [attr.aria-label]="t('Preferencias del asistente')"
              >
                <div class="options-title preferences-header">
                  <strong
                    ><span class="preferences-symbol" aria-hidden="true">⚙</span
                    >{{ t("Preferencias") }}</strong
                  ><button
                    type="button"
                    (click)="assistantPanel.set(null)"
                    [attr.aria-label]="t('Cerrar preferencias')"
                  >
                    ×
                  </button>
                </div>
                <div class="preferences-body">
                  <div class="preference-field">
                    <span>{{ t("Idioma de página y asistente") }}</span
                    ><portfolio-select
                      [label]="t('Idioma de página y asistente')"
                      [options]="languageOptions()"
                      [value]="i18n.preference()"
                      (valueChange)="setLanguage($event)"
                    />
                  </div>
                  <div class="preference-field">
                    <span>{{ t("Voz") }}</span
                    ><portfolio-select
                      [label]="t('Voz')"
                      [options]="voiceOptions()"
                      [value]="voice()"
                      (valueChange)="setVoice($event)"
                    />
                  </div>
                  <div class="preference-field">
                    <span>{{ t("Velocidad") }}</span
                    ><portfolio-select
                      [label]="t('Velocidad')"
                      [options]="rateOptions()"
                      [value]="'' + speechRate()"
                      (valueChange)="setSpeechRate(+$event)"
                    />
                  </div>
                </div>
                <div class="preferences-actions">
                  <button
                    type="button"
                    class="reset-preferences"
                    (click)="resetPreferences()"
                  >
                    {{ t("Restablecer valores iniciales") }}
                  </button>
                </div>
              </section>
            }
            @if (assistantPanel() === "terms") {
              <section
                id="assistant-terms"
                class="assistant-options"
                [attr.aria-label]="t('Uso y privacidad del asistente')"
              >
                <div class="options-title">
                  <strong>{{ t("Uso y privacidad") }}</strong
                  ><button
                    type="button"
                    (click)="assistantPanel.set(null)"
                    [attr.aria-label]="t('Cerrar condiciones')"
                  >
                    ×
                  </button>
                </div>
                <p>
                  {{
                    t(
                      "Donato es un asistente de IA, no la persona. Su voz es generada por IA y responde sobre información profesional aprobada."
                    )
                  }}
                </p>
                <p>
                  {{
                    t(
                      "Las consultas y el contexto reciente se procesan mediante OpenAI. No escribas datos sensibles. Las respuestas pueden contener errores; confirma con Donato cualquier dato relevante."
                    )
                  }}
                </p>
                <p>
                  {{
                    t(
                      "La grabación se envía a OpenAI al terminar para convertirla en texto. Puedes cancelarla antes. El audio no se guarda en el portafolio."
                    )
                  }}
                </p>
                <p>
                  {{
                    t(
                      "La grabación se envía a OpenAI al terminar para convertirla en texto. Puedes cancelarla antes. El audio no se guarda en el portafolio."
                    )
                  }}
                </p>
                <p>
                  {{
                    t(
                      "No acepta contratos, envía mensajes ni realiza gestiones. Usa los perfiles profesionales para contactar a Donato."
                    )
                  }}
                </p>
                <p>
                  {{
                    t(
                      "Sólo se recuerdan en este navegador tus preferencias de idioma, voz, velocidad y lectura. La conversación no se guarda de forma persistente en el portafolio. El audio reciente y las respuestas se conservan temporalmente en memoria para reproducirlos."
                    )
                  }}
                </p>
              </section>
            }
            <div class="assistant-media-controls">
              <portfolio-voice-input
                [disabled]="busy()"
                (active)="voiceInputActive.set($event); stopAudio()"
                (transcript)="receiveTranscript($event)"
              />
              @if (audioUrl()) {
                <div class="ai-audio-card">
                  <span class="audio-emblem" aria-hidden="true">◈</span>
                  <div>
                    <span class="audio-caption">{{
                      t("VOZ GENERADA CON IA")
                    }}</span
                    ><audio
                      id="assistant-audio"
                      [src]="audioUrl()"
                      preload="metadata"
                      [muted]="audioMuted()"
                      (loadedmetadata)="updateAudioState($event)"
                      (timeupdate)="updateAudioState($event)"
                      (play)="updateAudioState($event)"
                      (pause)="updateAudioState($event)"
                      (ended)="updateAudioState($event)"
                    ></audio>
                    <div
                      class="blue-audio-player"
                      role="group"
                      [attr.aria-label]="t('Reproductor de voz de Donato')"
                    >
                      <button
                        type="button"
                        class="audio-play"
                        (click)="togglePlayback()"
                        [attr.aria-label]="
                          audioPlaying() ? t('Pausar voz') : t('Reproducir voz')
                        "
                      >
                        {{ audioPlaying() ? "Ⅱ" : "▶" }}
                      </button>
                      <span class="audio-time"
                        >{{ audioTime(audioCurrent()) }} /
                        {{ audioTime(audioDuration()) }}</span
                      >
                      <canvas
                        class="audio-sound-wave"
                        role="img"
                        [attr.aria-label]="t('Forma de onda del sonido')"
                      ></canvas>
                      <button
                        type="button"
                        class="audio-mute"
                        (click)="toggleMute()"
                        [attr.aria-pressed]="audioMuted()"
                        [attr.aria-label]="
                          audioMuted()
                            ? t('Activar sonido')
                            : t('Silenciar voz')
                        "
                      >
                        {{ audioMuted() ? "◌" : "♫" }}
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
            @if (audioNotice()) {
              <p class="source-line" role="status">{{ t(audioNotice()) }}</p>
            }
            <form class="assistant-form" (ngSubmit)="askAssistant()">
              <label for="question">{{
                t("¿Qué te gustaría conocer sobre mi experiencia?")
              }}</label>
              <div>
                <div
                  class="question-input-wrap"
                  (focusout)="onQuestionFocusOut($event)"
                >
                  <input
                    id="question"
                    role="combobox"
                    autocomplete="off"
                    aria-autocomplete="list"
                    aria-controls="question-suggestions"
                    [attr.aria-expanded]="
                      questionHints() && questionSuggestions().length > 0
                    "
                    (focus)="questionHints.set(true)"
                    (click)="questionHints.set(true)"
                    (input)="questionHints.set(true)"
                    (keydown)="onQuestionKeydown($event)"
                    name="question"
                    maxlength="500"
                    [(ngModel)]="question"
                    [disabled]="voiceInputActive()"
                    [placeholder]="
                      t('Escribe tu pregunta sobre mi experiencia…')
                    "
                    required
                  />
                  @if (questionHints() && questionSuggestions().length) {
                    <div
                      class="question-menu"
                      (keydown.escape)="
                        questionHints.set(false); $event.stopPropagation()
                      "
                    >
                      <div class="question-menu-heading">
                        <span>{{ t("Preguntas sugeridas") }}</span
                        ><button
                          type="button"
                          (click)="questionHints.set(false)"
                          [attr.aria-label]="t('Cerrar')"
                        >
                          ×
                        </button>
                      </div>
                      <div
                        id="question-suggestions"
                        role="listbox"
                        [attr.aria-label]="t('Preguntas sugeridas')"
                      >
                        @for (
                          suggestion of questionSuggestions();
                          track suggestion;
                          let index = $index
                        ) {
                          <button
                            type="button"
                            class="question-option"
                            role="option"
                            aria-selected="false"
                            tabindex="-1"
                            (click)="suggestQuestion(suggestion)"
                            (keydown)="onSuggestionKeydown($event, index)"
                          >
                            {{ t(suggestion) }}
                            <span aria-hidden="true">↗</span>
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
                <button
                  class="button primary"
                  type="submit"
                  [disabled]="
                    busy() ||
                    (voiceInputActive() &&
                      voiceInput()?.state() !== 'listening') ||
                    (!voiceInputActive() && question.trim().length > 500)
                  "
                  [attr.title]="
                    voiceInput()?.state() === 'listening'
                      ? t('Terminar y transcribir')
                      : null
                  "
                >
                  {{ busy() ? t("Consultando…") : t("Enviar ↗") }}
                </button>
              </div>
            </form>
            <nav
              class="assistant-bottom-controls"
              [attr.aria-label]="t('Herramientas del asistente')"
            >
              <button
                type="button"
                (click)="toggleVoice()"
                [attr.aria-pressed]="voiceEnabled()"
              >
                {{
                  voiceEnabled() ? t("◉ Voz activada") : t("◌ Voz desactivada")
                }}
              </button>
              <button
                type="button"
                (click)="stopAudio()"
                [attr.aria-label]="t('Detener audio')"
              >
                {{ t("■ Detener") }}
              </button>
              <button
                type="button"
                (click)="togglePanel('settings')"
                [attr.aria-expanded]="assistantPanel() === 'settings'"
                aria-controls="assistant-settings"
              >
                {{ t("⚙ Preferencias") }}
              </button>
              <button
                type="button"
                (click)="togglePanel('terms')"
                [attr.aria-expanded]="assistantPanel() === 'terms'"
                aria-controls="assistant-terms"
              >
                {{ t("Condiciones") }}
              </button>
              @if (speechBusy()) {
                <span class="speech-status" role="status">{{
                  t("Preparando voz…")
                }}</span>
              }
            </nav>
          </div>
        </section>
      </div>
    }
  `,
})
class App {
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
  readonly exampleQuery = signal("");
  // Mantengo el ejemplo sobre información pública y lo recalculo al cambiar el filtro.
  readonly exampleResults = computed(() => {
    const normalize = (text: string) =>
      text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase(this.i18n.locale());
    const query = normalize(this.exampleQuery().trim());
    return [...this.technologies, ...this.caseStudies].filter((item) =>
      normalize(this.t(item.name) + " " + this.t(item.applied)).includes(query),
    );
  });
  officialLink(tag: string) {
    return technologyLinks[tag] ?? null;
  }
  readonly mediaNotice = signal("");
  readonly year = new Date().getFullYear();
  readonly topics: Topic[] = ["Todos", "Frontend", "Backend y datos", "IA"];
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
  private readonly syncViewport = () =>
    document.documentElement.style.setProperty(
      "--assistant-vh",
      (window.visualViewport?.height ?? window.innerHeight) + "px",
    );
  readonly speechBusy = signal(false);
  readonly audioUrl = signal("");
  readonly audioNotice = signal("");
  readonly audioPlaying = signal(false);
  readonly audioCurrent = signal(0);
  readonly audioDuration = signal(0);
  readonly audioMuted = signal(false);
  private audioContext?: AudioContext;
  private analyser?: AnalyserNode;
  private audioSource?: MediaElementAudioSourceNode;
  private graphAudio?: HTMLAudioElement;
  private waveFrame = 0;
  private lastWaveFrame = 0;
  private readonly soundSamples = new Uint8Array(512);
  private speechRequest?: AbortController;
  private chatRequest?: AbortController;
  private readonly audioCache = new Map<string, string>();
  readonly busy = signal(false);
  readonly voiceInputActive = signal(false);
  readonly voiceInput = viewChild(VoiceInput);
  readonly questionHints = signal(false);
  question = "";
  readonly conversation = signal<
    { role: string; text: string; source?: string; answerId?: string }[]
  >([
    {
      role: "assistant",
      text: "Hola, soy Donato, el asistente de IA del portafolio de Donato Aquino Barrios. Mi voz es generada por inteligencia artificial. Puedo contarte sobre su experiencia, habilidades y servicios. ¿En qué puedo ayudarte?",
      source: "Perfil profesional aprobado",
      answerId: "portfolio-greeting",
    },
  ]);
  private lastTrigger: HTMLElement | null = null;
  readonly skillGroups = [
    {
      name: "Frontend",
      references: ["angular"],
      icon: "⌘",
      text: "Angular · TypeScript · RxJS · Angular Material · PrimeNG · Tailwind CSS · HTML / CSS / SCSS",
    },
    {
      name: "Backend",
      references: ["dotnet", "mvc"],
      icon: "{ }",
      text: "C# · .NET / ASP.NET MVC · Entity Framework Core · APIs REST · Node.js · PHP",
    },
    {
      name: "Datos & DWH",
      references: ["sql", "teradata", "etl"],
      icon: "▥",
      text: "SQL Server · Teradata · T-SQL · PostgreSQL · MySQL · SSIS / DTSX · SQL Server Agent",
    },
    {
      name: "Nube & entrega",
      references: ["azure"],
      icon: "↗",
      text: "Azure · máquinas virtuales · Docker · Git / GitHub · CI/CD · Windows / Linux · Postman",
    },
    {
      name: "IA & automatización",
      references: ["ai", "automation"],
      icon: "✦",
      text: "OpenAI API · Codex · incorporación de Claude · contexto · conocimiento · Python · PowerShell",
    },
    {
      name: "Colaboración",
      references: ["documents", "recovery"],
      icon: "◎",
      text: "Slack · Linear · Visual Studio / VS Code · documentación · Excel · respaldos y recuperación",
    },
    {
      name: "Correo e integraciones",
      references: ["email", "contact"],
      icon: "✉",
      text: "Correo transaccional · SMTP · Gmail · Outlook · Microsoft Graph · HTML / CSS",
    },
  ];
  constructor() {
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
    this.syncViewport();
    window.visualViewport?.addEventListener("resize", this.syncViewport);
    window.addEventListener("resize", this.syncViewport);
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
    const greeting = this.t(
      "Hola, soy Donato, el asistente de IA del portafolio de Donato Aquino Barrios. Mi voz es generada por inteligencia artificial. Puedo contarte sobre su experiencia, habilidades y servicios. ¿En qué puedo ayudarte?",
    );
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
    this.releaseAudioGraph();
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
  private scrollConversation() {
    setTimeout(() => {
      const scroll = document.querySelector(".assistant-scroll");
      if (scroll) scroll.scrollTop = scroll.scrollHeight;
    });
  }
  ngOnDestroy() {
    this.stopAudio();
    this.releaseAudioGraph();
    void this.audioContext?.close().catch(() => {});
    this.chatRequest?.abort();
    window.visualViewport?.removeEventListener("resize", this.syncViewport);
    window.removeEventListener("resize", this.syncViewport);
    for (const url of this.audioCache.values()) URL.revokeObjectURL(url);
  }
  // Guarda el disparador del modal para devolver el foco y mantiene las demostraciones separadas de los datos personales.
  openMedia(id: string, event?: Event) {
    if (!Object.hasOwn(mediaAssets, id)) return;
    event?.preventDefault();
    this.lastTrigger = (event?.currentTarget ??
      document.activeElement) as HTMLElement;
    this.mediaNotice.set("");
    this.media.set(mediaAssets[id]);
    document.body.style.overflow = "hidden";
    setTimeout(() =>
      document
        .querySelector<HTMLButtonElement>(".media-dialog .close")
        ?.focus(),
    );
  }
  referenceName(id: string) {
    return (
      [...this.technologies, ...this.caseStudies].find((item) => item.id === id)
        ?.name ?? ""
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
    this.exampleQuery.set(this.t(entry.name));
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
    document.body.style.overflow = "";
    setTimeout(() => {
      if (this.lastTrigger?.isConnected) this.lastTrigger.focus();
    });
  }
  changeCvLanguage(language: string) {
    if (this.media()?.kind !== "pdf" || !["es", "en"].includes(language))
      return;
    this.mediaNotice.set("");
    this.media.set(mediaAssets[language === "es" ? "cvEs" : "cvEn"]);
  }
  closeMedia() {
    this.media.set(null);
    document.body.style.overflow = "";
    if (document.fullscreenElement?.classList.contains("media-dialog"))
      void document.exitFullscreen().catch(() => {});
    setTimeout(() => {
      if (this.lastTrigger?.isConnected) this.lastTrigger.focus();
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
  openDemo(name: string) {
    this.lastTrigger = document.activeElement as HTMLElement;
    this.assistantPanel.set(null);
    this.demo.set(name);
    this.primeAudioContext();
    if (name === "assistant" && this.voiceEnabled())
      void this.playSpeech("portfolio-greeting");
    document.body.style.overflow = "hidden";
    setTimeout(() =>
      document.querySelector<HTMLButtonElement>(".demo-dialog .close")?.focus(),
    );
  }
  closeDemo() {
    this.questionHints.set(false);
    this.stopAudio();
    this.assistantPanel.set(null);
    this.chatRequest?.abort();
    this.releaseAudioGraph();
    void this.audioContext?.suspend().catch(() => {});
    this.demo.set(null);
    document.body.style.overflow = "";
    setTimeout(() => {
      if (this.lastTrigger?.isConnected) this.lastTrigger.focus();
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
    const first = controls[0],
      last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  private primeAudioContext() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const Constructor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Constructor) return;
    try {
      if (!this.audioContext || this.audioContext.state === "closed")
        this.audioContext = new Constructor();
      void this.audioContext
        .resume()
        .then(() => {
          const audio =
            document.querySelector<HTMLAudioElement>("#assistant-audio");
          if (audio && this.demo()) {
            this.connectAudioGraph(audio);
            if (!audio.paused) this.startSoundWave();
          }
        })
        .catch(() => {});
    } catch {
      /* Native audio playback remains available if Web Audio is unsupported. */
    }
  }
  private prepareAudioGraph(audio: HTMLAudioElement) {
    this.primeAudioContext();
    if (this.audioContext?.state === "running") this.connectAudioGraph(audio);
  }
  private connectAudioGraph(audio: HTMLAudioElement) {
    if (
      !this.audioContext ||
      this.audioContext.state !== "running" ||
      this.graphAudio === audio
    )
      return;
    try {
      this.releaseAudioGraph();
      const analyser = this.audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.75;
      const source = this.audioContext.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(this.audioContext.destination);
      this.audioSource = source;
      this.analyser = analyser;
      this.graphAudio = audio;
    } catch {
      this.audioNotice.set(
        this.t(
          "La visualización del sonido no está disponible. Puedes seguir escuchando el audio.",
        ),
      );
    }
  }
  private releaseAudioGraph() {
    this.stopSoundWave();
    this.audioSource?.disconnect();
    this.analyser?.disconnect();
    this.audioSource = undefined;
    this.analyser = undefined;
    this.graphAudio = undefined;
  }
  private startSoundWave() {
    if (this.waveFrame || !this.demo()) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.drawSoundWave(false);
      return;
    }
    const draw = (time: number) => {
      if (!this.demo() || !this.audioPlaying()) {
        this.waveFrame = 0;
        this.drawSoundWave(false);
        return;
      }
      if (time - this.lastWaveFrame >= 50) {
        this.lastWaveFrame = time;
        this.drawSoundWave(true);
      }
      this.waveFrame = requestAnimationFrame(draw);
    };
    this.waveFrame = requestAnimationFrame(draw);
  }
  private stopSoundWave() {
    if (this.waveFrame) cancelAnimationFrame(this.waveFrame);
    this.waveFrame = 0;
    this.drawSoundWave(false);
  }
  private drawSoundWave(live: boolean) {
    const canvas =
      document.querySelector<HTMLCanvasElement>(".audio-sound-wave");
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect(),
      width = Math.max(1, rect.width),
      height = Math.max(1, rect.height),
      ratio = Math.min(devicePixelRatio || 1, 2);
    if (
      canvas.width !== Math.ceil(width * ratio) ||
      canvas.height !== Math.ceil(height * ratio)
    ) {
      canvas.width = Math.ceil(width * ratio);
      canvas.height = Math.ceil(height * ratio);
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    this.soundSamples.fill(128);
    if (live && this.analyser && this.audioContext?.state === "running")
      this.analyser.getByteTimeDomainData(this.soundSamples);
    const bars = Math.max(10, Math.min(44, Math.floor(width / 4))),
      step = Math.floor(this.soundSamples.length / bars);
    const gradient = context.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "#83a7ff");
    gradient.addColorStop(0.5, "#e2fbff");
    gradient.addColorStop(1, "#73dded");
    context.strokeStyle = gradient;
    context.lineWidth = 2;
    context.lineCap = "round";
    context.globalAlpha = live ? 1 : 0.4;
    for (let index = 0; index < bars; index++) {
      let peak = 0;
      for (let sample = index * step; sample < (index + 1) * step; sample++)
        peak = Math.max(peak, Math.abs(this.soundSamples[sample] - 128));
      const amplitude = Math.max(1, Math.min(1, peak / 90) * (height / 2 - 2)),
        x = ((index + 0.5) * width) / bars;
      context.beginPath();
      context.moveTo(x, height / 2 - amplitude);
      context.lineTo(x, height / 2 + amplitude);
      context.stroke();
    }
  }
  updateAudioState(event: Event) {
    const audio = event.target as HTMLAudioElement;
    this.audioPlaying.set(!audio.paused && !audio.ended);
    this.audioCurrent.set(audio.currentTime || 0);
    this.audioDuration.set(
      Number.isFinite(audio.duration) ? audio.duration : 0,
    );
    if (!audio.paused && !audio.ended) this.startSoundWave();
    else this.stopSoundWave();
  }
  audioTime(value: number) {
    const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    return (
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
    );
  }
  togglePlayback() {
    this.primeAudioContext();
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
    this.stopSoundWave();
    this.speechRequest?.abort();
    document.querySelector<HTMLAudioElement>("#assistant-audio")?.pause();
    this.speechBusy.set(false);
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
      const cacheKey = [
        answerId,
        this.locale(),
        this.voice(),
        this.speechRate(),
      ].join("|");
      let url = this.audioCache.get(cacheKey);
      if (!url) {
        const response = await fetch("/api/assistant/speech", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answerId,
            locale: this.locale(),
            voice: this.voice(),
            rate: this.speechRate(),
          }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const error = await response.json().catch(() => null);
          throw new Error(
            error?.error ||
              "La voz no está disponible por ahora. Puedes leer la respuesta.",
          );
        }
        const blob = await response.blob();
        if (!blob.type.startsWith("audio/") || !blob.size)
          throw new Error("No se recibió un audio válido.");
        url = URL.createObjectURL(blob);
        if (this.audioCache.size >= 4) {
          const oldest = this.audioCache.keys().next().value!;
          URL.revokeObjectURL(this.audioCache.get(oldest)!);
          this.audioCache.delete(oldest);
        }
        this.audioCache.set(cacheKey, url);
      }
      if (controller.signal.aborted || !this.demo()) return;
      this.audioUrl.set(url);
      setTimeout(() => {
        if (controller.signal.aborted || !this.demo()) return;
        const audio =
          document.querySelector<HTMLAudioElement>("#assistant-audio");
        if (audio) {
          this.prepareAudioGraph(audio);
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
    } catch (error) {
      if (!controller.signal.aborted)
        this.audioNotice.set(
          error instanceof Error
            ? error.message
            : "La voz no está disponible. La respuesta escrita sigue aquí.",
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
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>("#question");
      input?.focus();
      const index = this.question.indexOf("…");
      if (index >= 0) input?.setSelectionRange(index, index + 1);
      this.questionHints.set(false);
    });
  }
  receiveTranscript(text: string) {
    this.question = [this.question.trim(), text].filter(Boolean).join(" ");
    setTimeout(() =>
      document.querySelector<HTMLInputElement>("#question")?.focus(),
    );
  }
  async askAssistant() {
    if (this.voiceInput()?.state() === "listening") {
      this.voiceInput()?.finish();
      return;
    }
    const text = this.question.trim();
    if (!text || text.length > 500 || this.busy() || this.voiceInputActive())
      return;
    const history = this.conversation()
      .filter((row) => row.answerId !== "portfolio-greeting")
      .slice(-6)
      .map(({ role, text }) => ({ role, text }));
    this.question = "";
    this.busy.set(true);
    this.questionHints.set(false);
    const controller = new AbortController();
    this.chatRequest = controller;
    this.conversation.update((rows) => [
      ...rows.slice(-11),
      { role: "user", text },
    ]);
    this.scrollConversation();
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          history,
          locale: this.locale(),
        }),
        signal: controller.signal,
      });
      const answer = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          answer?.error ||
            "Se alcanzó el límite de consultas. Puedes seguir revisando el CV.",
        );
      this.conversation.update((rows) => [
        ...rows,
        {
          role: "assistant",
          text: answer.answer,
          source: answer.source,
          answerId: answer.answerId,
        },
      ]);
      this.scrollConversation();
      if (this.voiceEnabled() && this.demo())
        void this.playSpeech(answer.answerId);
    } catch (error) {
      if (!controller.signal.aborted)
        this.conversation.update((rows) => [
          ...rows,
          {
            role: "assistant",
            text:
              error instanceof Error
                ? this.t(error.message)
                : "No se pudo completar la consulta. Puedes consultar el CV y los perfiles.",
          },
        ]);
    } finally {
      if (this.chatRequest === controller) this.busy.set(false);
    }
  }
}
bootstrapApplication(App).catch((error) => console.error(error));
