// Start the portfolio API locally before running these integration tests.
import { test } from "node:test";
import assert from "node:assert/strict";
const origin = process.env.STUDIO_ORIGIN ?? "http://127.0.0.1:53733";
const reports = {
  sql: ["balance", [0, 3000, -500, 4000], [-19000, 3000, -500, 4000]],
  triggers: ["delta", [-2, -2], [-2, -2, 5]],
  warehouse: ["amount", [120, 90, 10], [40, 170, 10]],
  teradata: ["revenue", [90, 90, 70], [90, 90, 40, 70, 20]],
  hadoop: ["cents", [850, 600, 450], [1850, 600, 900, 120]],
};
for (const [id, [column, primary, secondary]] of Object.entries(reports)) {
  for (const alternate of [false, true]) {
    test(id + " alternate=" + alternate, async () => {
      const response = await fetch(
        origin + "/api/studio/" + id + "?alternate=" + alternate,
      );
      assert.equal(response.status, 200);
      const report = await response.json();
      assert.equal(report.id, id);
      assert.equal(report.alternate, alternate);
      assert.deepEqual(
        report.rows.map((row) => row[column]),
        alternate ? secondary : primary,
      );
    });
  }
}
test("Unknown report", async () =>
  assert.equal((await fetch(origin + "/api/studio/unknown")).status, 404));

test("Latest payments and collections by region", async () => {
  const { rows } = await (await fetch(origin + "/api/studio/sql")).json();
  assert.deepEqual(
    rows.map((r) => [r.region_due, r.action]),
    [
      [3000, "CLOSED"],
      [3000, "COLLECT"],
      [4000, "REVIEW"],
      [4000, "COLLECT"],
    ],
  );
});
test("Rank ties preserve regional denominators", async () => {
  const { rows } = await (await fetch(origin + "/api/studio/teradata")).json();
  assert.deepEqual(
    rows.map((r) => [r.position, r.share_pct]),
    [
      [1, 40.91],
      [1, 40.91],
      [1, 77.78],
    ],
  );
});
test("Audit excludes rolled-back changes", async () => {
  const { rows } = await (
    await fetch(origin + "/api/studio/triggers?alternate=true")
  ).json();
  assert.deepEqual(
    rows.map((r) => r.change_pct),
    [-25, -50, 250],
  );
});

for (const alternate of [false, true]) {
  test("ETL classification and replay " + alternate, async () => {
    const response = await fetch(
      origin + "/api/studio/etl?alternate=" + alternate,
    );
    assert.equal(response.status, 200);
    const { rows } = await response.json();
    assert.deepEqual(
      rows.map((r) => r.status),
      [
        "SUPERSEDED",
        "SUPERSEDED",
        "READY",
        "UNKNOWN_SKU",
        "INVALID_AMOUNT",
        "READY",
        "READY",
        "READY",
      ],
    );
    const loaded = rows.filter((row) => row.destination);
    assert.deepEqual(
      loaded.map((row) => row.sale),
      ["V101", "V105", "V106", "V102"],
    );
    assert.equal(
      loaded.reduce((sum, row) => sum + row.loaded_cents, 0),
      10300,
    );
    assert.ok(rows.every((row) => row.writes === (alternate ? 0 : 4)));
  });
}
