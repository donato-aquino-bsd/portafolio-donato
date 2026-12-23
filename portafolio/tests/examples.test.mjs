import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const catalog = JSON.parse(
  readFileSync(new URL("../api/professional-experience.json", import.meta.url)),
);
const expected = {
  commerce: [
    { discount: 0, totalMXN: 120 },
    { discount: 36, totalMXN: 324 },
    { discount: 60, totalMXN: 540 },
  ],
  learning: [
    { percent: 0, complete: false },
    { percent: 50, complete: false },
    { percent: 100, complete: true },
  ],
  automation: [
    { waitSeconds: [], success: true },
    { waitSeconds: [1, 2], success: true },
    { waitSeconds: [1, 2, 4], success: false },
  ],
  enterprise: [
    { orders: 2, totalUSD: 60 },
    { orders: 1, totalUSD: 30 },
    { orders: 0, totalUSD: 0 },
  ],
  portfolio: [{ link: "#cv" }, { link: "?ejemplo=sql" }, { link: null }],
  hybrid: [
    { sync: [], pending: [7, 8, 9] },
    { sync: [7], pending: [8, 9] },
    { sync: [7, 8, 9], pending: [] },
  ],
  documents: [{ items: ["A", "B"] }, { items: ["C"] }, { items: [] }],
  recovery: [{ restore: [] }, { restore: ["b"] }, { restore: ["a", "b"] }],
  contact: [{ missing: 10 }, { missing: 6 }, { missing: 0 }],
  angular: [
    { visible: ["SQL", "MySQL"] },
    { visible: ["RxJS"] },
    { visible: [] },
  ],
  dotnet: [{ status: 200 }, { status: 404 }, { status: 400 }],
  mvc: [{ view: "Edit" }, { view: "Details" }, { view: "Login" }],
  sql: [{ selected: true }, { selected: true }, { selected: false }],
  teradata: [
    { denseRank: [1, 1, 2] },
    { denseRank: [2, 1, 2] },
    { denseRank: [1, 1, 1] },
  ],
  etl: [{ load: ["A", "B"] }, { load: [] }, { load: ["X", "Y"] }],
  azure: [{ instances: 1 }, { instances: 2 }, { instances: 4 }],
  ai: [{ context: "SQL ETL" }, { context: "Angular" }, { context: null }],
  email: [
    { accepted: true, retry: false },
    { accepted: false, retry: true },
    { accepted: false, retry: false },
  ],
};
const ids = [...catalog.cases, ...catalog.technologies].map((item) => item.id);
test("Cobertura del catálogo", () =>
  assert.deepEqual(Object.keys(expected).sort(), ids.sort()));
for (const id of ids) {
  const { samples, run } = await import(
    "../src/app/lab/scenarios/" + id + ".ts"
  );
  assert.equal(samples.length, expected[id].length);
  samples.forEach((input, i) =>
    test(id + " #" + (i + 1), () =>
      assert.deepEqual(run(input), expected[id][i]),
    ),
  );
}
