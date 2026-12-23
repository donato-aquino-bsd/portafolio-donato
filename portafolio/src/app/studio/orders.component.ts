import { Component, computed, inject, signal } from "@angular/core";
import { PortfolioI18n } from "../shared/i18n";
import { processBatch, rows } from "../../../examples/commerce/case";

@Component({
  selector: "studio-orders",
  templateUrl: "./orders.component.html",
  styleUrl: "./orders.component.css",
})
export class Orders {
  readonly i18n = inject(PortfolioI18n);
  readonly orders = signal(rows);
  readonly filter = signal("");
  readonly active = signal(1);
  readonly current = computed(
    () => this.orders().find((item) => item.priority === this.active())!,
  );
  readonly lines = computed(() => {
    const batch = [...this.orders()].sort((a, b) => a.priority - b.priority);
    return processBatch(batch).map((line, i) => ({
      ...batch[i],
      ...line,
      number: "MX-104" + batch[i].priority,
    }));
  });
  readonly visible = computed(() =>
    this.lines().filter((line) =>
      (line.number + " " + line.sku)
        .toLowerCase()
        .includes(this.filter().trim().toLowerCase()),
    ),
  );
  readonly demand = computed(() =>
    this.lines().reduce((sum, item) => sum + item.demand, 0),
  );
  readonly reserved = computed(() =>
    this.lines().reduce((sum, item) => sum + item.reserved, 0),
  );
  searchOrders(value: string) {
    this.filter.set(value);
    if (
      !this.visible().some((line) => line.priority === this.active()) &&
      this.visible().length
    )
      this.active.set(this.visible()[0].priority);
  }
  change(delta: number) {
    this.orders.update((batch) =>
      batch.map((item) =>
        item.priority === this.active()
          ? { ...item, demand: Math.max(1, Math.min(20, item.demand + delta)) }
          : item,
      ),
    );
  }
  reset() {
    this.orders.set(rows);
    this.active.set(1);
    this.filter.set("");
  }
  t(key: string) {
    return this.i18n.t(key);
  }
}
