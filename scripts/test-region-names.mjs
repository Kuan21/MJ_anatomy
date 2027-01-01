// One name per region on every page (docs/region-choice-inconsistencies.md): the main screen has 頭頸 and 臀區; the Quiz, mock exam and learn choosers keep head and neck as two lists
// but name them under 頭頸, and the hip part of the lower limb is called 臀區 too.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {QUIZ_REGIONS, regionGroups} = await quizModule('app/quiz/catalogue.ts');
const {REGION_BAR} = await quizModule('app/mj-region-bar.ts');
assert.ok(REGION_BAR.some(r => r.label === '頭頸') && REGION_BAR.some(r => r.label === '臀區'), 'the main screen: 頭頸 and 臀區');
assert.equal(QUIZ_REGIONS.head.label, '頭頸・頭'); assert.equal(QUIZ_REGIONS.head.english, 'Head');
assert.equal(QUIZ_REGIONS.neck.label, '頭頸・頸'); assert.equal(QUIZ_REGIONS.neck.english, 'Neck');
assert.ok(QUIZ_REGIONS['head-neck'].hidden, 'the bank stays hidden');
const region = regionGroups().find(g => g.id === 'region').regions.map(r => r.label);
assert.deepEqual(region.slice(0, 2), ['頭頸・頭', '頭頸・頸'], '頭頸 comes first, head then neck');
const hip = QUIZ_REGIONS['lower-limb'].sections.find(s => s.id === 'hip');
assert.ok(hip && hip.label === '臀區・髖' && /Gluteal region/.test(hip.english), 'the hip section uses the name 臀區');
// no chooser label uses the older wording 「臀部」 for the region
for (const r of Object.values(QUIZ_REGIONS)) for (const s of r.sections) assert.ok(!/^臀部/.test(s.label), `${r.label}/${s.label}: 臀區, not 臀部`);
console.log('Region names passed: 頭頸 (head, neck) and 臀區 are named the same on every page.');
