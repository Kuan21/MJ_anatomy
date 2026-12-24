// ZD-05: the English and the Chinese name on an information card must come from the same structure.
// A named nerve branch ("dorsal digital branches of ulnar nerve") used to show the parent nerve's English with the branch's Chinese.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
const norm = x => x.toLowerCase().replace(/^(left|right) /, '').replace(/\s+/g, ' ').trim();

// 1. the reported case, both sides, and a few siblings
for (const side of ['Left', 'Right']) {
  const branch = structureProfile(`${side} dorsal digital branches of ulnar nerve`, 'nervous');
  assert.equal(norm(branch.english), 'dorsal digital branches of ulnar nerve', branch.english);
  assert.match(branch.chinese, /背側指支/);
  const trunk = structureProfile(`${side} ulnar nerve`, 'nervous');
  assert.equal(norm(trunk.english), 'ulnar nerve');
  assert.equal(trunk.chinese, `${side === 'Left' ? '左' : '右'}尺神經`);
}

// 2. every searchable structure: the card's English is the structure that was asked for (only these listed wording variants differ)
const WORDING = new Set([
  'posterior interosseous nerve of forearm', 'anterior interosseous nerve of forearm',
  'insula (subcentral gyrus and ant. and post. sulci)',
  'inferolateral branch of right coronary artery', 'inferior vein of left ventricle',
  'trabeculae carneae of right ventricle', 'trabeculae carneae of left ventricle', 'anterolateral papillary muscle of left ventricle',
]);
const extras = JSON.parse(zlib.gunzipSync(fs.readFileSync('public/models/search-extras.json.gz')));
const list = extras.extras ?? extras;
const mismatched = [];
for (const x of list) {
  const card = structureProfile(x.n, x.s);
  if (norm(card.english) !== norm(x.n) && !WORDING.has(norm(x.n))) mismatched.push(`${x.n} → ${card.english} / ${card.chinese}`);
}
assert.deepEqual(mismatched, [], `card English differs from the searched structure:\n${mismatched.join('\n')}`);

// 3. the atlas side: a nerve whose English name says "branch" must also say 支 in Chinese
const atlas = JSON.parse(fs.readFileSync('public/models/atlas.json', 'utf8'));
const parts = new Map(atlas.parts.map(p => [p.id, p]));
const lost = [];
for (const c of atlas.concepts) {
  const p = c.elements.map(id => parts.get(id)).find(Boolean);
  if (!p || p.system !== 'nervous') continue;
  const card = structureProfile(c.name, p.system, p);
  if (/\b(?:branch|branches)\b/i.test(card.english) && !/支/.test(card.chinese ?? '')) lost.push(`${card.english} / ${card.chinese}`);
}
assert.deepEqual(lost, [], `a branch card lost its branch in Chinese:\n${lost.join('\n')}`);
console.log(`card names passed: ${list.length} searchable structures keep their own English name`);
