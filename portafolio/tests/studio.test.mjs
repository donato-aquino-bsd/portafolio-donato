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
