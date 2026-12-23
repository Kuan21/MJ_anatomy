// Other wordings of the head-and-neck structures of the default range are accepted answers (app/mj-head-neck-names-summary.json); the shown names do not change.
//   node scripts/test-quiz-headneck-aliases.mjs   (needs public/models/quiz-head-neck.json: node scripts/prepare-quiz.mjs)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {acceptedNames, judgeName} = await quizModule('app/quiz/naming.ts');
const rows = JSON.parse(fs.readFileSync('app/mj-head-neck-names-summary.json', 'utf8')).rows;
const bank = JSON.parse(fs.readFileSync('public/models/quiz-head-neck.json', 'utf8'));
const norm = s => s.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const byName = new Map(); for (const s of bank.structures) if (!byName.has(norm(s.name))) byName.set(norm(s.name), s);
let n = 0;
for (const r of rows) for (const e of r.entries) {
  const s = [...byName.values()].find(x => norm(x.name) === norm(e.en)); assert.ok(s, `${e.en}: in the head-and-neck bank`);
  assert.equal(norm(s.name), norm(e.en)); assert.equal(s.chinese.replace(/^[左右]/, ''), e.zh, `${e.en}: the shown Chinese name is unchanged`);
  const accepted = acceptedNames(s);
  for (const a of e.enAliases) assert.ok(accepted.en.some(x => norm(x) === norm(a) || norm(x).replace(/\b(left|right)\b/g, '') === norm(a)) || judgeName(a, s, {language: 'en', needSide: false}).result === 'correct', `${e.en}: accepts ${a}`);
  for (const a of e.zhAliases) assert.ok(judgeName(a, s, {language: 'zh', needSide: false}).result === 'correct', `${e.en}: accepts ${a}`);
  n++;
}
assert.ok(n >= 40, `rows: ${n}`);
console.log(`Head / neck aliases: ${n} structures accept the other wordings of the default range.`);
