// Embed only allowlisted public sources in the deferred viewer.
import { readFileSync, writeFileSync } from "node:fs";
const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8").replaceAll(
    "\r\n",
    "\n",
  );
const data = JSON.parse(read("api/professional-experience.json"));
const native = {
  sql: "reconcile.sql",
  warehouse: "history.sql",
  triggers: "audit.sql",
  teradata: "rank.sql",
  hadoop: "stream.py",
};
const files = {};
const imports = [],
  runs = [];
for (const [id, name] of Object.entries(native)) {
  files[id] = {
    SQLite: read("api/Studio/" + id + ".sql"),
    "C# · MVC": read("api/Studio/StudioController.cs"),
    [name]: read("examples/" + id + "/" + name),
  };
}
for (const { id } of [...data.cases, ...data.technologies]) {
  if (id in native) continue;
  if (!/^[a-z]+$/.test(id)) throw Error("Unexpected case id");
  imports.push(
    "import * as " + id + ' from "../../../examples/' + id + '/case";',
  );
  runs.push(
    id +
      ": (last:boolean)=>{const rows=" +
      id +
      ".rows.slice(0,last? -1:undefined);return {rows,results:" +
      id +
      ".processBatch(rows)}}",
  );
  files[id] = { TypeScript: read("examples/" + id + "/case.ts") };
}
for (const [label, ext] of [
  ["Angular", "ts"],
  ["HTML", "html"],
  ["CSS", "css"],
]) {
  files.commerce[label] = read("src/app/studio/orders.component." + ext);
}
writeFileSync(
  new URL("../src/app/studio/generated.ts", import.meta.url),
  imports.join("\n") +
    "\nexport const scenarios={" +
    runs.join(",\n") +
    "};\nexport const files:Record<string,Record<string,string>>=" +
    JSON.stringify(files) +
    ";\n",
);
