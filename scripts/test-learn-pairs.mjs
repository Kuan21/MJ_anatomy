// 學習: a left–right pair is ONE item of a lesson, a round asks one side (drawn from a seed), progress saved before the change is carried over by name,
// and the review / weak marks are shared by the two sides.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const L = await quizModule('app/quiz/lessons.ts'), P = await quizModule('app/quiz/learn-progress.ts'), C = await quizModule('app/quiz/catalogue.ts');
const FILES = {abdomen: 'abdomen', pelvis: 'pelvis', back: 'back', heart: 'heart', eye: 'eye', 'lower-limb': 'lower', 'upper-limb': 'upper', 'head-neck': 'head-neck'};
let pairsSeen = 0;
for (const [region, file] of Object.entries(FILES)) {
  const catalogue = JSON.parse(fs.readFileSync(`public/models/quiz-${file}.json`, 'utf8')); catalogue.region = region;
  const settings = {section: 'all', side: C.QUIZ_REGIONS[region].defaultSide ?? 'right', systems: [], categories: C.QUIZ_CATEGORIES.map(c => c.id), scope: 'all', count: 9999};
  const lessons = L.buildLessons(catalogue, settings), legacy = L.buildLessons(catalogue, settings, undefined, {merge: false});
  const byId = new Map(catalogue.structures.map(s => [s.id, s]));
  const seen = new Map();
  for (const l of lessons) {
    assert.equal(l.ids.length, l.items.length, `${region} ${l.key}: one representative per item`);
    for (const item of l.items) {
      assert.ok(item.ids.includes(item.id));
      for (const id of item.ids) {assert.ok(!seen.has(id), `${region}: ${byId.get(id).name} is in two items`); seen.set(id, l.key);}
      if (item.ids.length > 1) {
        pairsSeen++;
        const sides = item.ids.map(id => byId.get(id).side).sort();
        assert.deepEqual(sides, ['left', 'right'], `${region}: ${byId.get(item.id).name} pairs a left with a right`);
        assert.equal(new Set(item.ids.map(id => L.pairKeyOf(byId.get(id)))).size, 1);
      }
    }
  }
  // the legacy cut asks every side as its own item; the merged cut never has more items
  const count = ls => ls.reduce((n, l) => n + l.ids.length, 0);
  assert.ok(count(lessons) <= count(legacy) + 60, `${region}: merged ${count(lessons)} vs legacy ${count(legacy)}`);
  if (['abdomen', 'pelvis', 'back'].includes(region)) assert.ok(count(lessons) < count(legacy), `${region}: the pairs are merged`);
  // every pair of the pool (both sides present) sits in one item
  for (const s of catalogue.structures) if ((s.side === 'left' || s.side === 'right') && seen.has(s.id)) {
    const mate = catalogue.structures.find(o => o !== s && L.pairKeyOf(o) === L.pairKeyOf(s) && o.side !== s.side && seen.has(o.id));
    if (mate) assert.equal(seen.get(mate.id), seen.get(s.id), `${region}: both sides of ${s.name} are in the same lesson`);
  }
}
assert.ok(pairsSeen > 50, 'the regions have pairs to merge');

// pickSides: one side per pair, reproducible from the seed, another seed can give another side
const items = [{key: 'a', id: 'a-r', ids: ['a-r', 'a-l']}, {key: 'b', id: 'b', ids: ['b']}];
for (const seed of ['x', 'y', 'z']) assert.deepEqual(L.pickSides(items, seed), L.pickSides(items, seed));
const picks = new Set(Array.from({length: 40}, (_, i) => L.pickSides(items, `round${i}`)[0]));
assert.deepEqual([...picks].sort(), ['a-l', 'a-r'], 'both sides come up over rounds');
assert.ok(Array.from({length: 40}, (_, i) => L.pickSides(items, `round${i}`)[1]).every(id => id === 'b'), 'an unpaired structure is always asked');

// progress saved before the change is carried over by name
const keyOf = l => `both|all|all/${l.key}`;
const oldLessons = [{key: 'artery-1', itemKeys: ['a', 'b', 'c', 'd']}, {key: 'artery-2', itemKeys: ['e', 'f', 'g', 'h']}, {key: 'artery-3', itemKeys: ['i', 'j']}];
const newLessons = [{key: 'artery-1', itemKeys: ['a', 'b', 'c', 'd', 'e']}, {key: 'artery-2', itemKeys: ['f', 'g', 'h', 'i', 'j']}];
const before = {[keyOf(oldLessons[0])]: {passed: true, best: 90, tries: 2, at: '2026-12-01', started: '2026-11-30'}, [keyOf(oldLessons[1])]: {passed: false, best: 60, tries: 1, at: '2026-12-02', started: '2026-12-02'}, 'other|all|all/artery-1': {passed: true, best: 100, tries: 1, at: ''}};
const after = P.migrateProgress(before, keyOf, oldLessons, newLessons);
assert.equal(after[keyOf(newLessons[0])].passed, true, 'items 4/5 were passed: 80 % → passed');
assert.equal(after[keyOf(newLessons[0])].best, 90);
assert.equal(after[keyOf(newLessons[1])].passed, false, 'items of a lesson that was not passed do not count');
assert.equal(after[keyOf(newLessons[1])].started, '2026-12-02', 'started carries over');
assert.deepEqual(after['other|all|all/artery-1'], before['other|all|all/artery-1'], 'another scope is not touched');
// identical cut → identical progress
const same = P.migrateProgress(before, keyOf, oldLessons, oldLessons);
assert.equal(same[keyOf(oldLessons[0])].passed, true); assert.equal(same[keyOf(oldLessons[1])].passed, false); assert.equal(same[keyOf(oldLessons[0])].best, 90);
// once per region
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k)};
let runs = 0;
const first = P.migrateOnce('abdomen', before, () => {runs++; return after;}, store), second = P.migrateOnce('abdomen', before, () => {runs++; return after;}, store);
assert.equal(first, after); assert.equal(second, before); assert.equal(runs, 1, 'the migration runs once');
assert.deepEqual(JSON.parse(store.getItem('mj-learn:abdomen')), after, 'the migrated progress is saved');

// the page: sides are drawn per round, the two sides share the review and the weak marks, the scene follows the side asked
const src = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
for (const needle of ['pickSides(lesson.items, roundSeed(lesson))', 'applyReview(next, x, ok, today)', 'addMistakes(mistakeScope, ok ? [] : ids, ok ? ids : [])', 'migrateOnce(regionId', "side: target.side === 'left' || target.side === 'right' ? target.side : settings.side"]) assert.ok(src.includes(needle), `learn.tsx: ${needle}`);
assert.ok(src.includes(":again${runs.current + 1}"), 'a retest draws the sides again');
console.log('learn pairs: merged items, side draw, progress migration and shared review OK');
