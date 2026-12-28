// 資訊卡的「伴行結構」(app/quiz/companions.ts): the groups of structures that run together are well formed, and a card lists only the other members that the region's model has.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const C = await quizModule('app/quiz/companions.ts'), T = await quizModule('app/quiz/trunk-core.ts');
const ids = new Set();
for (const g of C.COMPANION_GROUPS) {
  assert.ok(!ids.has(g.id), `${g.id}: group ids are unique`); ids.add(g.id);
  assert.ok(g.where && /[㐀-鿿]/.test(g.where), `${g.id}: says in plain Chinese where they run together`);
  assert.ok(g.names.length >= 2, `${g.id}: a group has at least two structures`);
  assert.equal(new Set(g.names).size, g.names.length, `${g.id}: no name twice`);
  for (const n of g.names) assert.equal(n, T.coreKey(n), `${g.id}: "${n}" is a plain name (lower case, no left or right)`);
  assert.ok(!/共筆|筆記|跑考|課堂/.test(g.where), 'no words of the notes');
}
assert.ok(C.COMPANION_GROUPS.length >= 30, 'the common sheaths, canals and bundles');

const make = (name, chinese) => ({id: name, name, chinese, system: 'nervous', side: 'midline', sections: ['all'], meshIds: [name], bounds: [[0, 0, 0], [1, 1, 1]], source: 'x'});
const catalogue = {structures: [make('Left ulnar nerve', '左尺神經'), make('Right ulnar nerve', '右尺神經'), make('Left ulnar artery', '左尺動脈'), make('Right ulnar artery', '右尺動脈'), make('Left ulnar vein', '左尺靜脈'), make('Superior ulnar collateral artery', '上尺側副動脈'), make('Median nerve', '正中神經')]};
const rows = C.companionsOf(catalogue, catalogue.structures[0]);
assert.deepEqual(rows.map(r => r.id).sort(), ['elbow-ulnar', 'forearm-ulnar'], 'every group the structure is in');
const forearm = rows.find(r => r.id === 'forearm-ulnar');
assert.deepEqual(forearm.items.map(i => i.english), ['Ulnar artery', 'Ulnar vein'], 'the others of the group, side words taken out, once each');
assert.deepEqual(forearm.items.map(i => i.chinese), ['尺動脈', '尺靜脈'], 'the Chinese name without 左／右');
assert.ok(forearm.items.every(i => i.english !== 'Ulnar nerve'), 'never the structure itself');
assert.deepEqual(rows.find(r => r.id === 'elbow-ulnar').items.map(i => i.english), ['Superior ulnar collateral artery']);
// a member the model does not have is not shown; a structure in no group has no row; a group with nothing left has no row
assert.deepEqual(C.companionsOf(catalogue, {name: 'Median nerve'}), [], 'the brachial artery and vein are not in this catalogue: nothing to show');
assert.deepEqual(C.companionsOf(catalogue, {name: 'Right ulnar artery'}).map(r => r.id), ['forearm-ulnar'], 'the artery sees the nerve and vein of the forearm; the collateral artery belongs to the nerve at the elbow');
assert.deepEqual(C.companionsOf(catalogue, {name: 'Biceps brachii'}), []);
assert.deepEqual(C.companionsOf({structures: []}, {name: 'Ulnar nerve'}), []);

// the card shows them only when it is given the catalogue; the pages give it
const parts = fs.readFileSync('app/quiz/parts.tsx', 'utf8');
assert.match(parts, /companionsOf\(catalogue, structure\)/, 'the card asks for the companions');
assert.match(parts, /<h3>伴行結構<\/h3>/, 'and calls them what they are');
assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /<AnswerCard structure=\{target\} lesson catalogue=\{catalogue\}\/>/);
assert.match(fs.readFileSync('app/quiz/page.tsx', 'utf8'), /<AnswerCard structure=\{target\} catalogue=\{catalogue\}\/>/);
console.log('Companions passed: well-formed groups, only members the model has, never itself, card wiring.');
