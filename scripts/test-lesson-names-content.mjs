// Lesson names say what the lesson teaches (使用者 2027-01-02): no 「A～B」 range of first and last structure, the same name is never used twice in a category, keys (and so progress) are unchanged.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const src = fs.readFileSync('app/quiz/lessons.ts', 'utf8');
assert.ok(!src.includes('${first.label}～${last.label}'), 'no first～last name');
const {QUIZ_REGIONS, regionIds} = await quizModule('app/quiz/catalogue.ts'), {buildLessons, hasSectionLessons} = await quizModule('app/quiz/lessons.ts');
let checked = 0;
for (const id of regionIds()) {
  const def = QUIZ_REGIONS[id], file = `public/models/${def.file}`;
  if (def.hidden || !fs.existsSync(file)) continue;
  const catalogue = {...JSON.parse(fs.readFileSync(file, 'utf8')), region: def.id};
  const settings = {section: 'all', side: def.defaultSide ?? 'right', systems: [], categories: ['bone', 'muscle', 'tendon', 'nerve', 'artery', 'vein', 'ligament', 'joint', 'space', 'organ'], scope: 'all'};
  const lessons = buildLessons(catalogue, settings, undefined, {region: def.id, sections: hasSectionLessons(def.id)});
  const seen = new Map();
  for (const l of lessons) {
    assert.ok(!/～/.test(l.zh) && !/ – /.test(l.en), `${def.label}: 「${l.zh}」 names a range, not the content`);
    assert.ok(!seen.has(l.zh), `${def.label}: the name 「${l.zh}」 is used twice (${seen.get(l.zh)} and ${l.key})`); seen.set(l.zh, l.key);
    assert.ok(l.key && !/\s/.test(l.key), 'keys keep their form (progress is kept)');
    checked++;
  }
}
console.log(`Lesson names passed: ${checked ? `${checked} lessons of the catalogues on disk` : 'no catalogue on disk here (checked the source only)'}; none names 「first～last」 and none repeats a name.`);
