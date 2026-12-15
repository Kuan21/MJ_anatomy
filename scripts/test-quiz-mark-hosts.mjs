// A surface mark (groove, notch, tubercle, foramen, a coloured area of a bone or an organ) lies on a bone or an organ: no scene of the level quizzes, the guided lessons or the mock exam
// may draw (or let the learner pick) a mark without the structure it lies on. Every catalogue and every question scene is scanned; the count of floating marks must be 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const cat = await quizModule('app/quiz/catalogue.ts');
const files = fs.readdirSync(new URL('../public/models/', import.meta.url)).filter(f => /^quiz-.*\.json$/.test(f)).sort();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const isMark = c => c && (c.kind === 'landmark' || c.kind === 'region') && c.parent;

// 1. the function itself
{
  const bone = {id: 'b', name: 'Bone', system: 'skeletal', side: 'midline', sections: ['a'], meshIds: [], bounds: [[0, 0, 0], [1, 1, 1]]};
  const mark = {...bone, id: 'm', name: 'Mark', host: 'b'}, other = {...bone, id: 'o', name: 'Other'};
  const catalogue = {structures: [bone, mark, other]};
  assert.deepEqual(cat.withMarkHosts([mark, other], catalogue, other).map(s => s.id), ['o'], 'a mark without its host is left out');
  assert.deepEqual(cat.withMarkHosts([mark, other], catalogue, mark).map(s => s.id), ['m', 'o', 'b'], 'the mark as the question brings its host');
  assert.deepEqual(cat.withMarkHosts([bone, mark], catalogue, other).map(s => s.id), ['b', 'm'], 'a mark with its host stays');
}

// 2. the catalogues: every mark names its host, the host exists, and every scene (all sections, both reduced scenes) holds a mark only with its host
let marks = 0, scenes = 0, floating = [];
for (const f of files) {
  const catalogue = JSON.parse(fs.readFileSync(new URL(`../public/models/${f}`, import.meta.url), 'utf8'));
  const byId = new Map(catalogue.structures.map(s => [s.id, s]));
  for (const s of catalogue.structures) {
    const card = s.meshIds.map(i => cards[i]).find(isMark);
    if (!card) {assert.ok(!s.host || byId.has(s.host), `${f}: ${s.name} host exists`); continue;}
    marks++;
    assert.ok(s.host, `${f}: ${s.name} (on ${card.parent}) has no host structure`);
    assert.ok(byId.has(s.host), `${f}: the host of ${s.name} is in the catalogue`);
  }
  for (const target of catalogue.structures) {
    if (target.viewOnly) continue;
    for (const section of [...new Set([...target.sections, 'all'])]) for (const side of ['both']) {
      const sec = section === 'all' ? target.sections[0] : section;
      if (!sec) continue;
      const full = cat.sceneStructures(catalogue, target, sec, side);
      for (const focus of [undefined, {count: cat.FOCUS_COUNT_LEARN}, {count: cat.FOCUS_COUNT_EXAM}]) {
        const scene = cat.withMarkHosts(focus ? cat.focusStructures(full, target, focus) : full, catalogue, target), ids = new Set(scene.map(s => s.id));
        scenes++;
        for (const s of scene) if (s.host && !ids.has(s.host)) floating.push(`${f}: ${s.name} drawn without ${byId.get(s.host)?.name ?? s.host} (question ${target.name}, section ${sec}${focus ? `, ${focus.count} nearest` : ''})`);
      }
    }
  }
}
assert.equal(floating.length, 0, `marks drawn without the structure they lie on: ${floating.length}\n${floating.slice(0, 12).join('\n')}`);

// 3. the viewer builds its scene through the function (loading, drawing and picking all follow it)
const viewer = fs.readFileSync(new URL('../app/quiz/viewer.ts', import.meta.url), 'utf8');
assert.match(viewer, /return withMarkHosts\(/, 'questionScene applies the host rule');
assert.match(viewer, /allowed = new Set\(questionScene\(/, 'what is drawn and pickable comes from questionScene');
console.log(`PASS: quiz mark hosts: ${marks} marks in ${files.length} catalogues each name a host in the catalogue; ${scenes} scenes scanned, 0 marks without their host`);
