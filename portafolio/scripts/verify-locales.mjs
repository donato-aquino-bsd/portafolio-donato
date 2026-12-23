import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs
  .readFileSync(path.join(root, "src/app/shared/i18n.ts"), "utf8")
  .split("@Injectable")[0]
  .replace(/^import .*$/gm, "");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ES2022,
  },
}).outputText;
const policy = await import(
  "data:text/javascript;base64," + Buffer.from(compiled).toString("base64")
);
assert.deepEqual(
  policy.languages.map((x) => x.code),
  ["es", "en", "pt", "ar", "uk", "ru"],
);
for (const [input, expected] of [
  [["es-ES"], "es"],
  [["en-GB"], "en"],
  [["pt_PT"], "pt"],
  [["ar-EG"], "ar"],
  [["uk-UA"], "uk"],
  [["ru-RU"], "ru"],
  [["fr-FR", "en-US"], "en"],
  [["de-DE"], "es"],
  [[], "es"],
])
  assert.equal(policy.detectLanguage(input), expected);
const master = JSON.parse(
  fs.readFileSync(path.join(root, "public/i18n/es.json"), "utf8"),
);
const keys = Object.keys(master).sort();
for (const { code } of policy.languages) {
  const dictionary = JSON.parse(
    fs.readFileSync(path.join(root, "public/i18n", code + ".json"), "utf8"),
  );
  assert.deepEqual(Object.keys(dictionary).sort(), keys);
  for (const key of keys)
    assert.ok(
      typeof dictionary[key] === "string" && dictionary[key].trim(),
      code + ": " + key,
    );
}
const appDir = path.join(root, "src/app");
const guides = JSON.parse(
  fs.readFileSync(path.join(appDir, "portfolio/guide-content.json"), "utf8"),
);
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, "api/professional-experience.json"), "utf8"),
);
const expectedGuides = [...catalog.cases, ...catalog.technologies]
  .map((item) => item.id)
  .concat(["frontend", "backend", "warehouse", "triggers", "hadoop"]);
assert.deepEqual(Object.keys(guides).sort(), expectedGuides.sort());
const diagrams = JSON.parse(
  fs.readFileSync(path.join(appDir, "portfolio/flow-specs.json"), "utf8"),
);
assert.deepEqual(Object.keys(diagrams).sort(), expectedGuides.sort());
for (const nodes of Object.values(diagrams)) {
  assert.equal(nodes.length, 3);
  for (const pair of nodes) assert.ok(pair.length === 2 && pair.every(Boolean));
}
for (const [id, guide] of Object.entries(guides)) {
  assert.ok(guide.steps.length && guide.alternative, id);
  for (const value of [...guide.steps, guide.alternative, guide.history].filter(
    Boolean,
  )) {
    assert.ok(Object.hasOwn(master, value), "Missing guide translation: " + id);
  }
}
for (const name of fs
  .readdirSync(appDir, { recursive: true })
  .filter((name) => /\.(ts|html)$/.test(name))) {
  const code = fs.readFileSync(path.join(appDir, name), "utf8");
  for (const match of code.matchAll(
    /\bt\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')\s*,?\s*\)/g,
  )) {
    const key = (match[1] ?? match[2]).replace(/\s+/g, " ").trim();
    assert.ok(Object.hasOwn(master, key), "Missing translation key: " + key);
  }
}
const profilePage = fs.readFileSync(
  path.join(appDir, "contact/contact.component.html"),
  "utf8",
);
const links = [...profilePage.matchAll(/href="(https:[^"]+)"/g)].map(
  (m) => m[1],
);
assert.equal(links.length, new Set(links).size, "Profile links must be unique");
for (const host of [
  "github.com",
  "www.linkedin.com",
  "torre.ai",
  "www.workana.com",
])
  assert.equal(
    links.filter((url) => new URL(url).hostname === host).length,
    1,
    host,
  );
const contactSource = fs.readFileSync(
  path.join(root, "src/app/contact/contact-form.ts"),
  "utf8",
);
for (const [, key] of contactSource.matchAll(
  /\.error\.set\(["']([^"']+)["']\)/g,
))
  assert.ok(
    Object.hasOwn(master, key),
    "Missing contact error translation: " + key,
  );
for (const key of [
  "Interés",
  "Mensaje",
  "Tus datos",
  "Enviando…",
  "Enviar consulta",
  "Consulta",
  "Propuesta de proyecto",
  "Oportunidad profesional",
  "Automatización",
  "Otro",
])
  assert.ok(Object.hasOwn(master, key), "Missing contact label: " + key);
const references = JSON.parse(
  fs.readFileSync(path.join(root, "api/professional-experience.json"), "utf8"),
);
const entries = [...references.technologies, ...references.cases];
assert.equal(
  new Set(entries.map((x) => x.id)).size,
  entries.length,
  "Duplicate reference IDs",
);
for (const item of entries) {
  for (const value of [
    item.name,
    item.concept,
    item.applied,
    ...item.examples,
    ...[...item.sources, ...item.code].map((x) => x.label),
    ...(item.versions ? [item.versions] : []),
  ])
    assert.ok(
      Object.hasOwn(master, value),
      "Missing reference translation: " + value,
    );
  for (const link of item.code) {
    const target = link.url.split("/main/portafolio")[1];
    assert.ok(
      target !== undefined && fs.existsSync(path.join(root, target)),
      link.url,
    );
    assert.ok(
      link.url.startsWith(
        "https://github.com/donato-aquino-bsd/portafolio-donato/",
      ),
      "Code link outside reviewed public portfolio",
    );
  }
}
for (const key of ["¿Qué es?", "¿Qué resuelve?"])
  assert.ok(Object.hasOwn(master, key), "Missing dynamic heading " + key);
const backend = JSON.parse(
  fs.readFileSync(path.join(root, "api/assistant-locales.json"), "utf8"),
);
const greeting = keys.find((key) =>
  key.startsWith("Hola, soy el asistente de IA del portafolio"),
);
const svg = fs.readFileSync(path.join(root, "public/arquitectura.svg"), "utf8");
for (const { code, locale } of policy.languages) {
  assert.ok(
    svg.includes('id="' + code + '" class="caption'),
    "Missing diagram translation: " + code,
  );
  for (const key of ["privacy", "scope", "unverified", "greeting"])
    assert.ok(backend[locale][key]?.trim(), locale + ": " + key);
  const dict = JSON.parse(
    fs.readFileSync(path.join(root, "public/i18n", code + ".json"), "utf8"),
  );
  assert.equal(backend[locale].greeting, dict[greeting]);
}
console.log(
  JSON.stringify({
    languages: policy.languages.map((x) => x.code),
    dictionaryKeys: keys.length,
    detectionCases: 9,
    uiKeysComplete: true,
    backendGreetingsMatch: true,
    experienceReferences: entries.length,
    publicCodeScopeVerified: true,
  }),
);
const { createHash } = await import("node:crypto");
const resumes = JSON.parse(
  fs.readFileSync(path.join(appDir, "cv/resumes.json"), "utf8"),
);
for (const [lang, suffix] of [
  ["es", ""],
  ["en", "_EN"],
]) {
  const bytes = fs.readFileSync(
    path.join(
      root,
      "public/cv/CV_2027_Donato_Aquino_Barrios" + suffix + ".pdf",
    ),
  );
  assert.equal(
    resumes[lang].sha256,
    createHash("sha256").update(bytes).digest("hex"),
    "Regenerate the text CV using scripts/extract-cv.py",
  );
}
