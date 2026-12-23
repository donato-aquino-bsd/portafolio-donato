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
const files = { etl: { SQLite: read("api/Studio/etl.sql") } };
const imports = [],
  runs = [];
for (const [id, name] of Object.entries(native)) {
  files[id] = {
    [{
      sql: "SQL Server",
      triggers: "T-SQL",
      teradata: "Teradata",
      warehouse: "SCD 2",
      hadoop: "Python",
    }[id]]: read("examples/" + id + "/" + name),
    SQLite: read("api/Studio/" + id + ".sql"),
    "C# · MVC": read("api/Studio/StudioController.cs"),
  };
}
for (const { id } of [...data.cases, ...data.technologies]) {
  if (id in files) continue;
  if (!/^[a-z]+$/.test(id)) throw Error("Unexpected case id");
  imports.push(
    "import * as " + id + ' from "../../../examples/' + id + '/case";',
  );
  runs.push(
    id +
      ": (limit?:number)=>{const all=" +
      id +
      ".rows;const rows=all.slice(0,limit);return {total:all.length,rows,results:" +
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
files.warehouse["MERGE · T-SQL"] = read("examples/warehouse/merge.sql");
files.angular["RxJS"] = read("examples/angular/search.ts");
files.dotnet["C#"] = read("examples/dotnet/Stock.cs");
files.mvc["ASP.NET MVC"] = read("examples/mvc/ReportsController.cs");
files.mvc["Razor"] = read("examples/mvc/Details.cshtml");
writeFileSync(
  new URL("../src/app/studio/generated.ts", import.meta.url),
  imports.join("\n") +
    "\nexport const scenarios={" +
    runs.join(",\n") +
    "};\nexport const files:Record<string,Record<string,string>>=" +
    JSON.stringify(files) +
    ";\n",
);
