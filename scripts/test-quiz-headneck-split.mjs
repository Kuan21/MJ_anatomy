// 頭 and 頸 as two ranges over the head-and-neck question bank: every structure is asked in the head, the neck or both; the other part stays in the scene as context; a saved head-and-neck choice carries over.
//   node scripts/test-quiz-headneck-split.mjs   (needs public/models/quiz-head-neck.json: node scripts/prepare-quiz.mjs)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {QUIZ_REGIONS, QUIZ_CATEGORIES, orderedRegions, regionGroups, regionOfHash, questionPool, sceneStructures, askedAtLevel, inLessons} = await quizModule('app/quiz/catalogue.ts');
const {viewOfPart, partOf, inPart, splitHeadNeckChoice} = await quizModule('app/quiz/headneck-part.ts');
const {buildLessons} = await quizModule('app/quiz/lessons.ts');

const bank = JSON.parse(fs.readFileSync('public/models/quiz-head-neck.json', 'utf8'));
assert.ok(QUIZ_REGIONS.head && QUIZ_REGIONS.neck && QUIZ_REGIONS['head-neck'].hidden, 'head and neck are two regions over the bank');
assert.equal(regionOfHash('#/quiz/head'), 'head'); assert.equal(regionOfHash('#/quiz/neck'), 'neck');
const ids = orderedRegions().map(r => r.id);
assert.ok(ids.includes('head') && ids.includes('neck') && !ids.includes('head-neck'), 'the choosers list 頭 and 頸, not the bank');
assert.deepEqual(regionGroups().find(g => g.id === 'region').regions.slice(0, 2).map(r => r.id), ['head', 'neck'], '頭 and 頸 come first in the region group');
assert.deepEqual(QUIZ_REGIONS.head.sections.map(s => s.id), ['all', 'skull', 'face', 'orbit', 'oral', 'nerves', 'vessels']);
assert.deepEqual(QUIZ_REGIONS.neck.sections.map(s => s.id), ['all', 'cervical', 'neck', 'oral', 'nerves', 'vessels']);

const head = viewOfPart(bank, 'head'), neck = viewOfPart(bank, 'neck');
assert.equal(head.region, 'head-neck'); assert.equal(head.structures.length, bank.structures.length, 'a view keeps every structure in the scene');
const settings = {section: 'all', side: 'both', systems: [], categories: QUIZ_CATEGORIES.map(c => c.id), scope: 'all', count: 9999};
const asked = c => new Set(questionPool(c, settings).map(s => s.id)), h = asked(head), n = asked(neck), all = asked(bank);
for (const id of all) assert.ok(h.has(id) || n.has(id), `${id} is asked in the head or the neck`);
const both = [...h].filter(id => n.has(id));
assert.ok(both.length > 20 && both.length < h.size && both.length < n.size, `structures of both parts are asked in both (${both.length})`);
const find = (c, re) => c.structures.find(s => re.test(s.name));
for (const [re, inHead, inNeck] of [[/^Left sternocleidomastoid$/, false, true], [/^Left frontalis|^Right frontalis/i, true, false], [/masseter/i, true, false], [/^Hyoid bone$/i, false, true]]) {
  const s = find(bank, re); if (!s) continue;
  assert.equal(h.has(s.id), inHead, `${s.name} in the head`); assert.equal(n.has(s.id), inNeck, `${s.name} in the neck`);
}
// the other part stays in the scene as context but is never a question, a lesson or an exam station
const target = questionPool(head, settings).find(s => s.system === 'muscular' && s.side === 'right');
const outside = head.structures.find(s => s.viewOnly && s.system === 'muscular' && (s.side === 'right' || s.side === 'midline'));
assert.ok(outside && target && !askedAtLevel(outside, 1) && !askedAtLevel(outside, 3) && !inLessons(outside), 'a structure of the other part is not asked');
assert.ok(sceneStructures(head, target, 'all', 'both').some(s => s.id === outside.id), 'and it is drawn as context');
for (const [id, c] of [['head', head], ['neck', neck]]) assert.ok(buildLessons(c, {...settings, side: 'both'}).length > 3, `${id} has lessons`);
// every structure has a part
const kinds = {h: 0, n: 0, b: 0}; for (const s of bank.structures) kinds[partOf(s.name, s.sections[0])]++;
assert.ok(kinds.h > 100 && kinds.n > 40 && kinds.b > 10, JSON.stringify(kinds));
assert.ok(bank.structures.every(s => inPart(s, 'head') || inPart(s, 'neck')));
// a setup remembered before the split
assert.deepEqual(splitHeadNeckChoice({'head-neck': ['all'], thorax: ['wall']}), [['head', ['all']], ['neck', ['all']], ['thorax', ['wall']]]);
console.log(`Head / neck split: ${h.size} asked in the head, ${n.size} in the neck, ${both.length} in both (of ${all.size}).`);
// the head-and-neck rules: the arteries of the head and neck are asked (only the brain's arteries stay in the brain quiz), the fasciae of the neck are in the neck, a nerve plexus is not an artery
const {headNeckSystem, headNeckSection} = await quizModule('app/quiz/headneck.ts');
const {displaySystem} = await quizModule('app/mj-system-classifier.ts');
for (const name of ['facial artery', 'lingual artery', 'superior thyroid artery', 'occipital artery', 'maxillary artery', 'superficial temporal artery', 'angular artery', 'central retinal artery']) assert.deepEqual(headNeckSystem(name, 'arterial'), {system: 'arterial'}, `${name} is asked`);
for (const name of ['anterior communicating artery', 'lateral occipital artery', 'anterior temporal artery', 'middle cerebral artery', 'basilar artery', 'artery of central sulcus']) assert.ok('exclusion' in headNeckSystem(name, 'arterial'), `${name} is the brain's`);
assert.equal(headNeckSection('pretracheal fascia', 'headorgan'), 'neck'); assert.equal(headNeckSection('thyrohyoid membrane', 'headorgan'), 'oral');
assert.equal(displaySystem({name: 'Periarterial plexus', system: 'arterial'}), 'nervous'); assert.equal(displaySystem({name: 'Pterygoid venous plexus', system: 'venous'}), 'venous'); assert.equal(displaySystem({name: 'Facial artery', system: 'arterial'}), 'arterial');
for (const s of bank.structures.filter(s => s.system === 'arterial')) assert.ok(!/cerebr|cerebell|basilar|communicating/i.test(s.name), `${s.name} is not an artery of the brain`);
console.log('Head and neck rules: arteries, neck fasciae and nerve plexuses classified.');
