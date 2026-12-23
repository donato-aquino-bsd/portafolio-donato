import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import { githubExample } from "../portfolio/github";

type Row = Record<string, unknown>;
const stages = [
  {
    id: "source",
    name: "Origen",
    tool: "Excel Source",
    columns: ["seq", "sale", "rev", "product", "qty", "price_cents"],
    path: "M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  },
  {
    id: "transform",
    name: "Transformación",
    tool: "Derived Column · Lookup",
    columns: ["sale", "product", "sku", "product_key", "cents"],
    path: "M3 7h17l-4-4m5 14H4l4 4M3 7l4 4m14 6-4-4",
  },
  {
    id: "classify",
    name: "Clasificación",
    tool: "Conditional Split",
    columns: ["seq", "sale", "rev", "priority", "status"],
    path: "M12 3v6m0 0H5v10m7-10h7v10M2 16l3 4 3-4m8 0 3 4 3-4",
  },
  {
    id: "load",
    name: "Destino",
    tool: "FactSales",
    columns: ["sale", "rev", "product_key", "loaded_cents"],
    path: "M4 5h16v14H4zM4 10h16M10 10v9",
  },
  {
    id: "audit",
    name: "Excepciones",
    tool: "Error Output",
    columns: ["seq", "sale", "sku", "qty", "status"],
    path: "M12 3 2 20h20L12 3ZM12 9v5m0 2v1",
  },
] as const;
type Stage = (typeof stages)[number];
@Component({
  selector: "etl-flow",
  templateUrl: "./etl-flow.component.html",
  styleUrl: "./etl-flow.component.css",
})
export class EtlFlow {
  private readonly i18n = inject(PortfolioI18n);
  readonly rows = input.required<Row[]>();
  readonly source = input.required<string>();
  readonly busy = input.required<boolean>();
  readonly failed = input.required<boolean>();
  readonly retry = input.required<boolean>();
  readonly execute = output<boolean>();
  readonly status: Record<string, string> = {
    READY: "Válida",
    SUPERSEDED: "Revisión anterior o repetida",
    UNKNOWN_SKU: "Producto desconocido",
    INVALID_AMOUNT: "Cantidad o precio inválido",
  };
  readonly stages = stages;
  readonly selected = signal<Stage>(stages[2]);
  readonly link = githubExample("etl");
  readonly pythonLink =
    this.link.replace("/tree/", "/blob/") + "/excel_to_sql.py";
  readonly accepted = computed(() =>
    this.rows().filter((r) => r["destination"] != null),
  );
  readonly exceptions = computed(() =>
    this.rows().filter((r) => r["status"] !== "READY"),
  );
  readonly total = computed(() =>
    this.accepted().reduce((v, r) => v + Number(r["loaded_cents"]), 0),
  );
  readonly stageSql = computed(() =>
    this.selected().id === "audit"
      ? "SELECT seq, sale, sku, qty, status FROM decisions WHERE status <> 'READY' ORDER BY seq;"
      : this.source()
          .split("-- [" + this.selected().id + "]")[1]
          ?.split("-- [")[0]
          .trim(),
  );
  readonly full = signal(false);
  inspect(stage: Stage, details: HTMLElement) {
    this.selected.set(stage);
    this.full.set(false);
    requestAnimationFrame(() => {
      if (!details.isConnected) return;
      details.querySelectorAll(".grid,pre").forEach((e) => e.scrollTo(0, 0));
      if (details.querySelector<HTMLElement>(".back")?.offsetWidth) {
        details.focus({ preventScroll: true });
        details.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }
  back(flow: HTMLElement) {
    flow
      .querySelector<HTMLElement>("[aria-pressed=true]")
      ?.focus({ preventScroll: true });
    flow.scrollIntoView({ block: "center", behavior: "instant" });
  }
  data(stage: Stage) {
    if (stage.id === "load") return this.accepted();
    if (stage.id === "audit") return this.exceptions();
    return this.rows();
  }
  t(key: string) {
    return this.i18n.t(key);
  }
}
