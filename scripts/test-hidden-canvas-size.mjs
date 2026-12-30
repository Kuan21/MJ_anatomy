// The picture is hidden (0 x 0) when the Quiz page covers it. A camera aspect of 0/0 is NaN: the camera matrix turns NaN, the clipping plane of the neck nerves turns NaN and three.js
// throws "toArray is not a function" on every frame until the page is left. Every viewer that sizes itself from its container keeps the size at 1 or more.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const scene = fs.readFileSync('app/scene.tsx', 'utf8');
assert.ok(/const resize=\(\)=>\{const cw=Math\.max\(1,el\.clientWidth\),ch=Math\.max\(1,el\.clientHeight\);/.test(scene), 'the main picture resizes with sizes of at least 1');
assert.ok(!/camera\.aspect=el\.clientWidth\/el\.clientHeight/.test(scene), 'the main picture never divides the raw container size');
assert.ok(scene.includes('if(el.clientWidth<1||el.clientHeight<1)return;'), 'a hidden picture is not refitted');
const bad = [];
for (const f of ['app/organ/eye-viewer.ts', 'app/micro-atlas.tsx', 'app/organ/csf-scene.ts', 'app/organ/organ-viewer.ts', 'app/organ/heart-viewer.ts', 'app/organ/brain-viewer.ts', 'app/quiz/viewer.ts', 'app/willis/willis-scene.ts', 'app/swallow/swallow-scene.ts', 'app/cranial-nerves/cn-scene.ts', 'app/ear-hearing/hearing-ear-scene.ts', 'app/mj-ear-viewer.ts']) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\.aspect\s*=\s*([^;]*);/g)) {
    const expr = m[1];
    if (/clientWidth\s*\/\s*[\w.]*clientHeight|\bw\s*\/\s*h\b|rect\.width\s*\/\s*rect\.height/.test(expr) && !/Math\.max\(/.test(expr) && !/\|\|/.test(expr)) bad.push(`${f}: ${expr}`);
  }
}
// csf-scene already falls back to 300 x 600 (w/h from `|| 300`); eye-viewer and micro-atlas take the size from a Math.max(…, 1) line
for (const [f, re] of [['app/organ/eye-viewer.ts', /const w = Math\.max\(host\.clientWidth, 1\)/], ['app/micro-atlas.tsx', /const w=Math\.max\(el\.clientWidth,1\)/]]) assert.ok(re.test(fs.readFileSync(f, 'utf8')), `${f} keeps its width at 1 or more`);
assert.deepEqual(bad.filter(x => !/w \/ h|w\/h/.test(x)), [], 'no viewer divides a raw container size');
console.log('Hidden canvas size passed: no viewer can get a NaN camera aspect from a 0 x 0 container.');
