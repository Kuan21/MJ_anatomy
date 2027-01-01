// 學習 entrance: the organ cards are grouped by body system, each card has a small picture and (once the map was opened) a progress bar.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {orderedRegions} = await quizModule('app/quiz/catalogue.ts'), {organGroups, ORGAN_SYSTEMS} = await quizModule('app/quiz/organ-systems.ts'), {loadSavedCounts, saveBadgeSummary} = await quizModule('app/quiz/badges.ts');
const organs = orderedRegions().filter(r => r.group === 'organ'), groups = organGroups(organs);
assert.ok(organs.length >= 20, 'the organ regions of the data');
const placed = groups.flatMap(g => g.regions.map(r => r.id));
assert.deepEqual([...placed].sort(), organs.map(r => r.id).sort(), 'every organ region is in exactly one group');
assert.equal(new Set(placed).size, placed.length, 'no region twice');
assert.ok(groups.length >= 5 && groups.length <= 7, `groups: ${groups.map(g => g.system.zh).join('、')}`);
assert.ok(groups.every(g => g.regions.length >= 1), 'no empty group');
const names = ORGAN_SYSTEMS.map(s => s.zh); assert.equal(new Set(names).size, names.length, 'group names are distinct');
// a region nobody listed comes last, in 「其他器官」
const extra = organGroups([...organs, {id: 'future-organ', label: '新器官', english: 'Future organ'}]);
assert.equal(extra.at(-1).system.zh, '其他器官'); assert.deepEqual(extra.at(-1).regions.map(r => r.id), ['future-organ']);
// progress bar data
const mem = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v))};};
const store = mem(); assert.equal(loadSavedCounts('heart', store), null, 'never opened: no bar');
saveBadgeSummary('heart', 3, 9, store); assert.deepEqual(loadSavedCounts('heart', store), {passed: 3, total: 9});
saveBadgeSummary('heart', 20, 9, store); assert.deepEqual(loadSavedCounts('heart', store), {passed: 9, total: 9}, 'never more than the total');
assert.equal(loadSavedCounts('heart', {getItem: () => '{x'}), null);
const hub = fs.readFileSync('app/quiz/learn-hub.tsx', 'utf8'), parts = fs.readFileSync('app/quiz/setup-parts.tsx', 'utf8');
assert.ok(hub.includes('organSystems') && hub.includes('quiz-hub-pic') && hub.includes('role="progressbar"'), 'grouped organs, a small picture, a progress bar');
assert.ok(parts.includes('organSystems && g.id ===') , 'the Quiz and exam choosers keep the flat list (only the learn entrance asks for systems)');
console.log(`Learn organ groups passed: ${organs.length} organs in ${groups.length} systems; progress bar from the saved counts.`);
