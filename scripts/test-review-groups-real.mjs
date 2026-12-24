// 我要溫 with the real 頭 and 頸 catalogues: every structure of a review list lands in a group named like a lesson of the 按類型 map (no group is made up), and the old 頭頸 list is found.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const R = await quizModule('app/quiz/review-hub.ts'), C = await quizModule('app/quiz/catalogue.ts'), U = await quizModule('app/quiz/use-catalogue.ts');
const file = fs.readdirSync('public/models').find(f => /^quiz-head-neck\.json(\.gz)?$/.test(f));
assert.ok(file, 'head-neck quiz bank exists');
const raw = file.endsWith('.gz') ? (await import('node:zlib')).gunzipSync(fs.readFileSync(`public/models/${file}`)) : fs.readFileSync(`public/models/${file}`);
for (const region of ['head', 'neck']) {
  const catalogue = U.parseCatalogue(raw, region);
  const lessons = R.reviewLessons(region, catalogue);
  assert.ok(lessons?.length, `${region}: lessons from the table of groups`);
  const ids = catalogue.structures.filter((_, i) => i % 5 === 0).map(s => s.id);
  const groups = R.groupReview(catalogue.structures, C.QUIZ_REGIONS[region].sections, ids, lessons);
  assert.ok(groups.length > 1, `${region}: the list is cut into several groups`);
  const names = new Set(lessons.map(l => l.zh));
  for (const g of groups) assert.ok(g.id === 'other' || names.has(g.label), `${region}: group ${g.label} is a lesson name`);
  assert.equal(groups.flatMap(g => g.structures).length, catalogue.structures.filter(s => ids.includes(s.id) && !s.viewOnly).length, `${region}: no asked structure lost`);
}
console.log('review groups (real catalogues) passed: 頭 and 頸 lists are cut by the lessons of the 按類型 map');
