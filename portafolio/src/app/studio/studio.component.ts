import {
  Component,
  computed,
  inject,
  input,
  signal,
  OnInit,
  OnDestroy,
} from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import { githubExample } from "../portfolio/github";
import catalog from "../../../api/professional-experience.json";
import { files, scenarios } from "./generated";
import { EtlFlow } from "./etl-flow.component";
import descriptions from "./demo-descriptions.json";
import { Orders } from "./orders.component";

import { reports } from "./reports";
type Row = Record<string, unknown>;
@Component({
  selector: "portfolio-studio",
  imports: [Orders, EtlFlow],
  templateUrl: "./studio.component.html",
  styleUrl: "./studio.component.css",
})
export class Studio implements OnInit, OnDestroy {
  readonly i18n = inject(PortfolioI18n);
  readonly id = input.required<string>();
  readonly descriptions: Record<string, string> = descriptions;
  readonly github = githubExample;
  readonly screen = signal<"preview" | "split" | "code">("split");
  readonly tab = signal(0);
  readonly report = computed(() => reports[this.id()]);
  readonly entry = computed(() =>
    [...catalog.cases, ...catalog.technologies].find((e) => e.id === this.id()),
  );
  readonly sources = computed(() => Object.keys(files[this.id()]));
  readonly code = computed(() => files[this.id()][this.sources()[this.tab()]]);
  readonly highlighted = computed(() =>
    this.code()
      .split("\n")
      .map((line) => {
        const pattern =
          /(\/\/.*|--.*|"(?:[^"\\]|\\.)*"|'[^']*'|\b(?:SELECT|WHERE|FROM|GROUP|BY|WITH|AS|JOIN|LEFT|ORDER|AND|ON|VALUES|OVER|PARTITION|CREATE|TABLE|INSERT|UPDATE|WHEN|END|BEGIN|class|const|let|if|else|return|export|import|function|public|private|readonly|using|var|def|for|in)\b|\b\d+\b)/gi;
        return line.split(pattern).map((value, index) => ({
          value,
          kind:
            index % 2 === 0
              ? "plain"
              : /^(--|\/\/)/.test(value)
                ? "comment"
                : /^["']/.test(value)
                  ? "literal"
                  : /^\d/.test(value)
                    ? "number"
                    : "keyword",
        }));
      }),
  );
  readonly pending = signal(false);
  readonly failed = signal(false);
  readonly alternate = signal(false);
  readonly output = signal<Row[]>([]);
  readonly elapsed = signal(0);
  readonly limit = signal<number | undefined>(undefined);
  readonly batch = computed(() =>
    scenarios[this.id() as keyof typeof scenarios]?.(this.limit()),
  );
  readonly sla = computed(() => scenarios.enterprise(this.limit()).results);
  readonly tables = computed<Row[][]>(() =>
    this.report() ? [this.output()] : [this.batch().rows, this.batch().results],
  );
  readonly balance = computed(() =>
    this.output().reduce<{ due: number; excess: number }>(
      (totals, row) => {
        const value = Number(row["balance"]);
        return {
          due: totals.due + Math.max(0, value),
          excess: totals.excess + Math.max(0, -value),
        };
      },
      { due: 0, excess: 0 },
    ),
  );
  readonly peak = computed(() =>
    Math.max(1, ...this.output().map((r) => Number(r[this.report().metric]))),
  );
  private request?: AbortController;
  t(key: string) {
    return this.i18n.t(key);
  }
  keys(rows: Row[]) {
    return Object.keys(rows[0] ?? {});
  }
  width(row: Row) {
    return (100 * Number(row[this.report().metric])) / this.peak();
  }
  ngOnInit() {
    if (this.report() || this.id() === "etl") void this.run(false);
  }
  ngOnDestroy() {
    this.request?.abort();
  }
  async run(alternate: boolean) {
    this.alternate.set(alternate);
    if (!this.report() && this.id() !== "etl") return;
    this.request?.abort();
    const request = (this.request = new AbortController());
    this.pending.set(true);
    this.failed.set(false);
    this.output.set([]);
    const start = performance.now();
    const timer = setTimeout(() => request.abort(), 10000);
    try {
      const response = await fetch(
        "/api/studio/" + this.id() + "?alternate=" + alternate,
        { signal: request.signal },
      );
      if (!response.ok) throw Error();
      const data = await response.json();
      if (
        data.id !== this.id() ||
        data.alternate !== alternate ||
        !Array.isArray(data.rows)
      )
        throw Error();
      if (request === this.request) {
        this.output.set(data.rows);
        this.elapsed.set(Math.round(performance.now() - start));
      }
    } catch {
      if (request === this.request) this.failed.set(true);
    } finally {
      clearTimeout(timer);
      if (request === this.request) this.pending.set(false);
    }
  }
}
