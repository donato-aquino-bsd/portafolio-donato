import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const root = new URL("../examples/", import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const catalog = json("../api/professional-experience.json");
for (const { id } of [...catalog.cases, ...catalog.technologies]) {
  test(id, async () => {
    const page = readFileSync(new URL(id + "/README.md", root), "utf8");
    assert.match(page, /datos son sintéticos/);
    if (["sql", "teradata"].includes(id)) {
      assert.match(page, /THROW 5100|QUALIFY/);
      return;
    }
    const { processBatch, rows } = await import(new URL(id + "/case.ts", root));
    const snapshot = structuredClone(rows);
    const expected = json(id + "/expected.json");
    assert.deepEqual(processBatch(rows), expected);
    assert.deepEqual(processBatch(rows), expected);
    assert.deepEqual(rows, snapshot);
    assert.deepEqual(processBatch([]), []);
  });
}
