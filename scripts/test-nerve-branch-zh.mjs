// A nerve whose English name says "branch" must also say 支 in Chinese on its card (oculomotor superior/inferior branch, nasociliary communicating branch).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
// a nerve whose English name says "branch" must also say 支 in Chinese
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
console.log('nerve branch names passed: every atlas nerve branch has 支 in its Chinese name');
