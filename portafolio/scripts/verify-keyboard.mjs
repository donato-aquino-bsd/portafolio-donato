import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import ts from "typescript";

// Simula tanto un teclado que reduce el documento como uno que desplaza la vista.
const source = readFileSync(
  new URL("../src/app/assistant/assistant-viewport.ts", import.meta.url),
  "utf8",
).replace(/^import[\s\S]*?from "@angular\/core";/, "");
const prelude = `
class ElementRef {}
class NgZone {}
const Directive = () => target => target;
export const window = Object.assign(new EventTarget(),{innerWidth:360,innerHeight:800,visualViewport:Object.assign(new EventTarget(),{height:800,offsetTop:0})});
export const document = {activeElement:null};
export const styles = new Map(), classes = new Set(), frames = new Map();
const host = Object.assign(new EventTarget(),{
 style:{setProperty:(key,value)=>styles.set(key,value)},
 classList:{toggle:(key,active)=>active?classes.add(key):classes.delete(key)}
});
const inject = token => token===NgZone?{runOutsideAngular:fn=>fn()}:{nativeElement:host};
let id=0;
const requestAnimationFrame = fn => {frames.set(++id,fn);return id};
const cancelAnimationFrame = id => frames.delete(id);
`;
const js = ts.transpileModule(prelude + source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    experimentalDecorators: true,
  },
}).outputText;
const { window, document, styles, classes, frames, AssistantViewport } =
  await import(
    "data:text/javascript;base64," + Buffer.from(js).toString("base64")
  );
const view = window.visualViewport;
function update(height, offsetTop) {
  Object.assign(view, { height, offsetTop });
  for (let i = 0; i < 10; i++) view.dispatchEvent(new Event("scroll"));
  window.dispatchEvent(new Event("resize"));
  assert.equal(frames.size, 1);
  const [measure] = frames.values();
  frames.clear();
  measure();
  assert.equal(styles.get("--assistant-vh"), height + "px");
  assert.equal(styles.get("--assistant-top"), offsetTop + "px");
}
for (const resizeLayout of [true, false]) {
  const dialog = new AssistantViewport();
  document.activeElement = { id: "question" };
  if (resizeLayout) window.innerHeight = 380;
  update(380, resizeLayout ? 0 : 92);
  assert(classes.has("keyboard-open"));
  document.activeElement = null;
  update(385, 0);
  assert(classes.has("keyboard-open"));
  window.innerHeight = 800;
  update(800, 0);
  assert(!classes.has("keyboard-open"));
  view.dispatchEvent(new Event("resize"));
  dialog.ngOnDestroy();
  view.dispatchEvent(new Event("scroll"));
  assert.equal(frames.size, 0);
}
console.log(
  "Teclado, desplazamiento, agrupación por fotograma y limpieza verificados.",
);
