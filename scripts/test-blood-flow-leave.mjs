// Leaving the blood flow on every way out: the real hook of the panel is run with a small stand-in for React (state, refs and effects in the order React uses),
// so that the order of the effects is tested too. The rule: after the flow the page must be exactly what it would have been without it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {build} from 'esbuild';
const root = fileURLToPath(new URL('../', import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-leave-'));
const REACT = `let cells=[],at=0,again=false,late=[];const same=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
export const useState=init=>{const i=at++;cells[i]??={v:typeof init==='function'?init():init,q:[]};const c=cells[i];for(const f of c.q.splice(0))c.v=typeof f==='function'?f(c.v):f;return [c.v,c.set??=f=>{c.q.push(f);again=true;}];};
export const useRef=v=>{const i=at++;return cells[i]??={current:v};};
export const useMemo=(f,d)=>{const i=at++,c=cells[i];if(c&&same(c.d,d))return c.v;cells[i]={v:f(),d};return cells[i].v;};
export const useEffect=(f,d)=>{const i=at++,c=cells[i]??={};if(!same(c.d,d)){c.d=d;late.push(()=>{c.stop?.();c.stop=f();});}};
export const run=body=>{let n=0,out;do{assertLoop(++n);again=false;at=0;late=[];out=body();for(const e of late)e();}while(again);return out;};
const assertLoop=n=>{if(n>50)throw new Error('the state never settles');};
export const start=()=>{cells=[];};`;
const out = path.join(tmp, 'flow.mjs');
await build({
  stdin: {contents: `export {useBloodFlow} from './app/blood-flow/panel';export {run,start,useState} from 'react';`, resolveDir: root, loader: 'ts'}, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', jsx: 'automatic', define: {'import.meta.env.BASE_URL': '"/"'},
  plugins: [{name: 'stand-in', setup(b) {
    b.onResolve({filter: /^(react|react\/jsx-runtime|lucide-react)$/}, a => ({path: a.path, namespace: 'x'}));
    b.onLoad({filter: /.*/, namespace: 'x'}, a => ({contents: a.path === 'react' ? REACT : a.path === 'lucide-react' ? 'export const ChevronDown=0,ChevronUp=0,Pause=0,Play=0,RotateCcw=0,X=0;' : 'export const jsx=()=>null,jsxs=jsx,Fragment=0;'}));
  }}],
});
const {useBloodFlow, run, start, useState} = await import(pathToFileURL(out).href);
fs.rmSync(tmp, {recursive: true});

const net = region => ({region, vessels: [{name: `${region} artery`, kind: 'artery', parts: [`${region}-a`]}, {name: `${region} vein`, kind: 'vein', parts: [`${region}-v`]}], open: []});
const FILES = {'index.json': {regions: ['head', 'abdomen'].map(id => ({id, url: `${id}.json`, label: {zh: id, en: id}}))}, 'head.json': net('head'), 'abdomen.json': net('abdomen'), 'nerves.json': {region: 'nerves', vessels: [{name: 'n', parts: ['head-n']}]}};
globalThis.fetch = async url => ({ok: true, json: async () => FILES[url.split('/').pop()]});
const parts = ['head', 'abdomen', 'upper'].flatMap(r => [['b', 'skeletal'], ['m', 'muscular'], ['a', 'arterial'], ['v', 'venous'], ['n', 'nervous'], ['o', 'digestive']].map(([k, system]) => ({id: `${r}-${k}`, name: `${r} ${k}`, system, bounds: [[0, 0, 0], [1, 1, 1]]})));
const of = r => parts.filter(p => p.id.startsWith(r)).map(p => p.id), ALL = ['skeletal', 'muscular', 'arterial', 'venous', 'nervous', 'digestive', 'tendon', 'ligament'];
const PER = Object.fromEntries(['head', 'abdomen', 'upper', 'whole'].map(r => [r, {organs: [`${r}-o`], nerves: {ids: [`${r}-n`], filter: () => true}}]));
// what the page does when a region is chosen: head, limbs and the whole body leave the switches alone, the body cavities set their own
const abdomenFilter = () => true;
const GO = {
  head: s => ({...s, focusParts: of('head'), fadedParts: undefined, nerveFilter: undefined}), upper: s => ({...s, focusParts: of('upper'), fadedParts: undefined, nerveFilter: undefined}), whole: s => ({...s, focusParts: undefined, fadedParts: undefined, nerveFilter: undefined}),
  abdomen: s => ({...s, focusParts: of('abdomen'), fadedParts: ['abdomen-b'], nerveFilter: abdomenFilter, visible: ALL.filter(x => x !== 'tendon')}), abdomenDeep: s => ({...s, focusParts: [...of('abdomen')], fadedParts: undefined, nerveFilter: abdomenFilter}),
};
/** a page with the hook in it; `steps` are run one after another, the flow steps only when `withFlow` */
async function page(steps, withFlow) {
  start(); let set, setRegion, setTeach, flow, state, region;
  const settle = async () => { for (let i = 0; i < 4; i++) { run(() => { [state, set] = useState({visible: ALL, selected: [], explode: 0, isolate: false}); [region, setRegion] = useState('whole'); let teach; [teach, setTeach] = useState(false); flow = useBloodFlow(parts, state, set, {region: teach ? undefined : region, ...PER[region], settled: true}); }); await new Promise(r => setTimeout(r)); } };
  const api = {go: to => { set(GO[to]); setRegion(to.replace('Deep', '')); }, on: k => withFlow && flow.turnOn(k), off: () => withFlow && flow.turnOff(), teach: on => setTeach(on), set: f => set(f), snapshot: () => flow.without(state), playing: () => { if (withFlow) { assert.ok(flow.ui && flow.network, 'the flow plays'); assert.notDeepEqual(state.visible, ALL); assert.ok(state.flowVessels.length); } }};
  await settle(); for (const step of steps) { await step(api); await settle(); }
  return {state: {visible: state.visible, focusParts: state.focusParts, fadedParts: state.fadedParts, nerveFilter: state.nerveFilter, flowVessels: state.flowVessels, flowOrgans: state.flowOrgans}, playing: !!flow.ui};
}
let snap = {};
const go = to => a => a.go(to), on = k => a => a.on(k), playing = a => a.playing();
const WAYS = {
  '1 head overview, then the abdomen': [go('head'), on('both'), playing, go('abdomen')],
  '2 head with nerves, then the abdomen': [go('head'), on('nerves'), playing, go('abdomen')],
  '3 then the upper limb and the whole body': [go('head'), on('nerves'), playing, go('abdomen'), go('upper'), go('whole')],
  'head straight to the upper limb': [go('head'), on('artery'), playing, go('upper')], 'head straight to the whole body': [go('head'), on('both'), playing, go('whole')],
  'abdomen to the head': [go('abdomen'), on('nerves'), playing, go('head')], 'another depth of the abdomen': [go('abdomen'), on('both'), playing, go('abdomenDeep')],
  'the same choice again': [go('head'), on('both'), playing, a => a.off()], 'nerves, veins, then off': [go('head'), on('nerves'), on('vein'), playing, a => a.off()],
  'left before the vessels have arrived': [go('head'), a => { a.on('both'); a.go('abdomen'); }],
  'a view that sets nothing (detail page, teaching)': [go('head'), on('nerves'), playing, a => a.teach(true), a => a.teach(false)],
  'the state a teaching mode comes back to': [go('head'), on('nerves'), playing, a => { const s = a.snapshot(); snap = {visible: s.visible, focusParts: s.focusParts, fadedParts: s.fadedParts}; a.set(v => ({...v, visible: ['muscular'], focusParts: ['head-m']})); a.teach(true); }, a => { a.set(v => ({...v, ...snap})); a.teach(false); }],
};
for (const [name, steps] of Object.entries(WAYS)) {
  const want = await page(steps, false), got = await page(steps, true);
  assert.equal(got.playing, false, `${name}: the flow has ended`);
  assert.deepEqual({...got.state, nerveFilter: got.state.nerveFilter?.name}, {...want.state, nerveFilter: want.state.nerveFilter?.name}, `${name}: the page is what it would be without the flow`);
}
// a switch turned while it plays belongs to the flow and is not carried into the next region
const muscles = [go('head'), on('both'), playing, a => a.set(s => ({...s, visible: [...s.visible, 'muscular']})), go('upper')];
assert.deepEqual((await page(muscles, true)).state.visible, ALL, 'a switch turned while it plays');
console.log(`Leaving the blood flow OK: ${Object.keys(WAYS).length + 1} ways out leave the page as it would be without the flow.`);
