// The first view of an organ detail mode (app/organ/organ-viewer.ts, frameModel): an organ may list `frameParts`, neighbours its opening view frames
// together with the organ itself (the core groups). Every such part is a model of that organ and reaches beyond the organ, so the opening view
// shows more than a close-up of the organ (RG-05: the stomach and the inguinal canal opened as close-ups).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const checked = [];
for (const f of fs.readdirSync('app/organ/organs').filter(f => f.endsWith('.ts'))) {
  const mod = await quizModule(`app/organ/organs/${f}`);
  for (const def of Object.values(mod).filter(v => v && typeof v === 'object' && v.manifest && v.coreGroups && v.frameParts)) {
    const manifest = JSON.parse(fs.readFileSync(`public/${def.manifest}`, 'utf8')), bounds = new Map(manifest.parts.map(p => [p.id, p.bounds]));
    const keys = new Map(def.parts.map(p => [p.key, p]));
    const box = ids => ids.reduce((b, id) => { const [lo, hi] = bounds.get(id); return [b[0].map((v, k) => Math.min(v, lo[k])), b[1].map((v, k) => Math.max(v, hi[k]))]; }, [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]);
    for (const k of def.frameParts) {
      assert.ok(keys.has(k) && !keys.get(k).mark, `${def.id}: frame part ${k} is a part of the organ`);
      assert.ok(bounds.has(k), `${def.id}: frame part ${k} has a model`);
    }
    const core = def.parts.filter(p => def.coreGroups.includes(p.group) && !p.mark && bounds.has(p.key)).map(p => p.key);
    assert.ok(core.length > 0, `${def.id}: core models`);
    const [clo, chi] = box(core);
    for (const k of def.frameParts) { const [lo, hi] = box([k]); assert.ok([0, 1, 2].some(a => lo[a] < clo[a] - .002 || hi[a] > chi[a] + .002), `${def.id}: frame part ${k} reaches beyond the organ`); }
    checked.push(`${def.id} ${def.frameParts.length}`);
  }
}
for (const id of ['stomach', 'inguinal']) assert.ok(checked.some(c => c.startsWith(id + ' ')), `${id} frames its neighbours in the opening view`);
console.log(`Organ opening view OK: ${checked.join(', ')} frame parts, framed with the organ.`);
