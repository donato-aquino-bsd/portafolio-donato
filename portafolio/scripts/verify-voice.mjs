import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';

// Prueba el ciclo de captura sin activar un dispositivo ni llamar a un proveedor.
const source = fs.readFileSync(new URL('../src/voice-input.ts', import.meta.url), 'utf8')
  .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\r?\n/gm, '');
const prelude = `
class PortfolioI18n {}
const Component = () => target => target;
const inject = () => ({ t: value => value });
const signal = value => { const getter = () => value; getter.set = next => value = next; getter.update = change => value = change(value); return getter; };
const input = signal;
const output = () => ({values: [], emit(value) { this.values.push(value); }});
`;
const compiled = ts.transpileModule(prelude + source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022, experimentalDecorators: true,
}}).outputText;
const { VoiceInput } = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
let stopped = 0, requests = 0, latest;
const stream = () => ({getTracks: () => [{stop: () => stopped++}]});
Object.defineProperty(globalThis, 'navigator', {configurable:true, value:{mediaDevices:{getUserMedia:async () => stream()}}});
globalThis.MediaRecorder = class {
  static isTypeSupported(type) { return type.startsWith('audio/webm'); }
  constructor() { latest = this; this.mimeType = 'audio/webm'; this.state = 'inactive'; }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; this.ondataavailable?.({data:new Blob(['x'.repeat(200)])}); this.onstop?.(); }
};
globalThis.fetch = async () => { requests++; return {ok:true,json:async () => ({text:'¿Qué experiencia tiene con SQL?'})}; };
const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const capture = new VoiceInput();
await capture.toggle(); assert.equal(capture.state(), 'listening');
await capture.toggle(); await settle();
assert.equal(capture.state(), 'idle'); assert.equal(capture.transcript.values[0], '¿Qué experiencia tiene con SQL?');
assert.equal(requests,1); assert.ok(stopped > 0); assert.match(capture.notice(), /Listo/);
await capture.toggle(); capture.cancel(); await settle();
assert.equal(requests,1); assert.equal(capture.state(),'idle'); assert.equal(capture.notice(),'');
let permission;
navigator.mediaDevices.getUserMedia = () => new Promise(resolve => permission=resolve);
const late = new VoiceInput(); const pending=late.toggle(); late.cancel(); permission(stream()); await pending;
assert.equal(late.state(),'idle'); assert.equal(late.transcript.values.length,0);
navigator.mediaDevices.getUserMedia = async () => {throw new Error('denied');};
const denied=new VoiceInput(); await denied.toggle(); assert.equal(denied.state(),'idle'); assert.match(denied.notice(),/No se pudo grabar/);
navigator.mediaDevices.getUserMedia = async () => stream();
globalThis.fetch = async () => ({ok:false,json:async () => ({})});
const failed=new VoiceInput(); await failed.toggle(); await failed.toggle(); await settle();
assert.match(failed.notice(),/No se pudo transcribir/); assert.equal(failed.transcript.values.length,0);
const destroyed=new VoiceInput(); await destroyed.toggle(); destroyed.ngOnDestroy(); await settle();
assert.equal(destroyed.state(),'idle'); assert.equal(latest.state,'inactive');
console.log('Voice lifecycle passed: recording, transcription, review, cancel, late permission, denied permission, provider failure, destruction.');
