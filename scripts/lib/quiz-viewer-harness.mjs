// The real quiz viewer (geometry, raycasting, needle planner) running in Node with the GPU and the DOM stubbed out: for the checks that need the scene (needle rules, scene contents).
// Needs `node --experimental-vm-modules`. Not a visual test.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
import * as T from 'three';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const HEIGHT = 760, WIDTH = 900;
const state = {frame: undefined, scene: undefined, camera: undefined, canvas: undefined};
const element = () => {
  const listeners = new Map();
  return {style: {}, tabIndex: 0, listeners, appendChild() {}, setAttribute() {}, remove() {},
    addEventListener(name, fn) {listeners.set(name, fn);}, removeEventListener(name) {listeners.delete(name);},
    getBoundingClientRect() {return {left: 0, top: 0, width: WIDTH, height: HEIGHT};}};
};
class Renderer {
  domElement = element();
  constructor() {state.canvas = this.domElement;}
  setPixelRatio() {} setClearColor() {} setSize() {} dispose() {}
  render(s, c) {state.scene = s; state.camera = c; s.updateMatrixWorld(true); c.updateMatrixWorld(true);}
}
class Controls {
  target = new T.Vector3(); listeners = new Map();
  constructor(camera) {this.camera = camera;}
  update() {this.camera.lookAt(this.target);} addEventListener(name, fn) {this.listeners.set(name, fn);} dispose() {}
}
globalThis.window = {devicePixelRatio: 2};
globalThis.ResizeObserver = class {constructor(fn) {this.fn = fn;} observe() {this.fn();} disconnect() {}};
globalThis.requestAnimationFrame = fn => {state.frame = fn; return 1;};
globalThis.cancelAnimationFrame = () => {};
globalThis.fetch = async (url, options) => {
  if (options?.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const file = path.join(root, 'public', String(url));
  return fs.existsSync(file) ? new Response(fs.readFileSync(file)) : new Response('missing', {status: 404});
};
const cache = new Map();
async function moduleFor(key) {
  if (cache.has(key)) return cache.get(key);
  let module;
  if (key.endsWith('.json')) {
    const data = JSON.parse(fs.readFileSync(key, 'utf8'));
    module = new vm.SyntheticModule(['default'], function () {this.setExport('default', data);});
  } else if (key === 'three' || key.includes('OrbitControls')) {
    const exports = key === 'three' ? {...T, WebGLRenderer: Renderer} : {OrbitControls: Controls};
    module = new vm.SyntheticModule(Object.keys(exports), function () {for (const [name, value] of Object.entries(exports)) this.setExport(name, value);});
  } else {
    const source = ts.transpileModule(fs.readFileSync(key, 'utf8'), {compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext}}).outputText;
    module = new vm.SourceTextModule(source, {identifier: key, initializeImportMeta(meta) {meta.env = {BASE_URL: '/'};}});
  }
  cache.set(key, module); return module;
}
async function link(spec, ref) {return moduleFor(spec.startsWith('.') ? path.resolve(path.dirname(ref.identifier), spec.endsWith('.json') ? spec : spec + '.ts') : spec);}
export async function loadModule(file) {
  const module = await moduleFor(path.join(root, file));
  if (module.status === 'unlinked') await module.link(link);
  if (module.status !== 'evaluated') await module.evaluate();
  return module.namespace;
}
export const loadCatalogue = name => JSON.parse(fs.readFileSync(path.join(root, `public/models/quiz-${name}.json`), 'utf8'));
export const ctx = state;

/** A viewer on a fresh stub canvas. `settle()` runs the frames until the question is loaded. */
export async function makeViewer(catalogue) {
  const {createQuizViewer} = await loadModule('app/quiz/viewer.ts');
  const events = {ready: [], errors: [], needle: []};
  const callbacks = {ready: (key, value) => events.ready.push({key, value}), shown() {}, progress() {}, error: e => {if (e) events.errors.push(e);}, pick() {}, miss() {}, keyboard() {}, direction() {}, needle: (key, ok, reasons) => events.needle.push({key, ok, reasons})};
  const host = element();
  const viewer = createQuizViewer(host, catalogue, callbacks);
  const settle = async (timeout = 20000) => {
    const end = Date.now() + timeout; events.errors.length = 0;
    const before = events.ready.length;
    while (events.ready.length === before && !events.errors.length) {
      if (Date.now() > end) throw new Error('timeout');
      await new Promise(r => setTimeout(r, 1)); state.frame?.();
    }
    state.frame?.();
    if (events.errors.length) throw new Error(events.errors[0]);
  };
  return {viewer, events, settle, renderOnce: () => state.frame?.(), meshes: () => state.scene.children.filter(o => o.isMesh)};
}
